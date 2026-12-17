// ===== Core engine: state, time, economy, compensation, persistence =====
let S = null;
const DAY_START = 510, DAY_END = 1050, LATE_END = 1110; // 8:30 AM – 5:30 PM (+1h late)
const SAVE_KEY = 'svaRoad200k.slot';

const rnd = (a,b)=>a+Math.random()*(b-a);
const ri = (a,b)=>Math.floor(rnd(a,b+1));
const pick = a=>a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle = a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n=>(n<0?'-':'')+'$'+Math.round(Math.abs(n)).toLocaleString('en-US');
const kmoney = n=>Math.abs(n)>=1e6?'$'+(n/1e6).toFixed(2)+'M':Math.abs(n)>=1e4?'$'+(n/1e3).toFixed(Math.round(n)%1000?1:0)+'K':money(n);
const pct = n=>Math.round(n*100)+'%';
const nid = ()=>'x'+(S.nid++);

// ---- dates (local, never UTC) ----
const ds = d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd = s=>{ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
function addWork(s,n){ const d=pd(s); let k=0; while(k<n){ d.setDate(d.getDate()+1); if(d.getDay()%6) k++; } return ds(d); }
function nextWork(s){ return addWork(s,1); }
const fmtDate = (s,o={weekday:'short',month:'short',day:'numeric'})=>pd(s).toLocaleDateString('en-US',o);
const fmtTime = m=>{ const h=Math.floor(m/60), mm=m%60; return `${(h+11)%12+1}:${String(mm).padStart(2,'0')} ${h<12?'AM':'PM'}`; };
const monthKey = s=>s.slice(0,7);
const monthIdx = ()=>pd(S.date).getMonth();
const dow = ()=>pd(S.date).getDay();
const daysBetween = (a,b)=>Math.round((pd(b)-pd(a))/864e5);

// ---- core getters ----
const P = id=>S.prospects.find(p=>p.id===id);
const PK = id=>PKGS.find(k=>k.id===id);
const me = ()=>S.settings.name;
const co = ()=>S.settings.co;
const diff = ()=>DIFF[S.settings.diff];
const rank = ()=>RANKS[S.rank];
const lvl = k=>{ const x=S.sk[k]||0; const t=[0,100,250,450,700,1000,1400,1900,2500,3200]; let l=1; for(let i=1;i<t.length;i++) if(x>=t[i]) l=i+1; return l; };
const lvlProg = k=>{ const x=S.sk[k]||0; const t=[0,100,250,450,700,1000,1400,1900,2500,3200,99999]; const l=lvl(k); return l>=10?1:(x-t[l-1])/(t[l]-t[l-1]); };
const econ = ()=>ECON[S.econ.i];
const indMult = ind=>(S.econ.ind&&S.econ.ind.k===ind)?S.econ.ind.m:1;
const market = ind=>econ().m*SEASON[monthIdx()].m*indMult(ind);
const moraleMod = ()=>(S.morale-60)/400;
const quota = ()=>{ const mi=S.monthsWorked; const ramp=mi===0?.5:mi===1?.75:1; return Math.round(rank().quota*diff().quota*ramp/500)*500; };

function addXP(k,n){ if(!k||!n) return; const before=lvl(k); S.sk[k]=(S.sk[k]||0)+n; const after=lvl(k); if(after>before) toast(`Skill up: ${SKILLS[k].n} is now level ${after}`,'good'); }
function moraleAdd(n){ S.morale=clamp(S.morale+n,0,100); }
function stat(k,n=1){ S.stats[k]=(S.stats[k]||0)+n; S.week[k]=(S.week[k]||0)+n; }
function logP(p,txt){ p.hist.unshift({d:S.date,t:fmtTime(S.min),x:txt}); if(p.hist.length>40) p.hist.pop(); }

// ---- time ----
function timeLimit(){ return S.late?LATE_END:DAY_END; }
function useTime(min,quiet){ if(S.min+min>timeLimit()){ if(!quiet) toast(S.late?'Not enough time left today. End the day.':'Not enough time left today. Stay late or end the day.','bad'); return false; } S.min+=min; return true; }
function hasTime(min){ return S.min+min<=timeLimit(); }

// ---- prospect generation ----
let usedNames = new Set();
function genProspect(o={}){
  const indK = o.ind || pick(Object.keys(INDUSTRIES)); const ind=INDUSTRIES[indK];
  let name = pick(ind.names), tries=0;
  while(usedNames.has(name)&&tries<20){ name=pick(ind.names); tries++; }
  if(usedNames.has(name)){ const alt=['of '+pick(CITIES),'II','South','North']; name=name+' '+pick(alt); }
  usedNames.add(name);
  const size = o.size || (Math.random()<.5?'S':Math.random()<.75?'M':'L');
  const base = {S:[1000,4500],M:[3000,11000],L:[8000,30000],XL:[18000,45000]}[size];
  const bmax = Math.round(rnd(base[0]*1.2,base[1])*ind.bud/250)*250;
  const pers = o.pers || pick(Object.keys(PERS));
  const need = pick(ind.needs); let need2=pick(ind.needs); if(need2===need) need2=pick(Object.keys(NEEDS));
  const objs = [...new Set([...shuffle(ind.objs).slice(0,2), pick(PERS_OBJ[pers])])];
  const city = pick(CITIES);
  const dm = { first:pick(FIRST), last:pick(LAST), title:pick(ind.titles), pers };
  const p = {
    id:nid(), name, ind:indK, size, city, phone:`561-555-${String(ri(100,999)).padStart(4,'0')}`, direct:`561-555-${String(ri(1000,9999))}`,
    dm, gk:{ name:pick(GKN), type:o.gk||pick(Object.keys(GKT)), burned:false },
    need, need2, budget:{ min:Math.round(bmax*.35/250)*250, max:bmax }, hook:pick(ind.hooks), objs,
    agency: Math.random()<(size==='S'?.15:.45), partner: pers==='friendly'?Math.random()<.7:Math.random()<.25,
    planMonth: pick(['January','June','September','October']),
    connection: pick([`My ${pick(['daughter','son','nephew'])} plays ${pick(['football','volleyball','soccer','baseball'])} at ${pick(PUB.schools)}.`,`I graduated from ${pick(PUB.schools)}, actually.`,`Not really, no.`,`A few of our employees coach youth leagues.`]),
    stage:'new', research:0, interest:PERS[pers].int+diff().int+ri(-6,6)+(o.warm||0), trust:PERS[pers].tr+ri(-5,5)+(o.warm?10:0),
    known:{ dm:false, hook:false, pers:false, budget:false, need:false, authority:false, timeline:false, direct:false, current:false, connection:false },
    asked:[], hist:[], notes:'', next:null, lastTouch:null, emailed:0, lied:false, over:false, prop:null, prepPkg:null, gkTries:0, source:o.source||'Company lead list',
    resolved:[], lostUntil:null, dead:Math.random()<.3, fatigue:0, convos:0,
  };
  return p;
}
function nextAction(p,days,type){ p.next={ d:addWork(S.date,days), t:type }; }

// ---- email ----
function addEmail(e){ S.emails.unshift({ id:nid(), d:S.date, t:fmtTime(S.min), read:false, actions:[], ...e }); if(S.emails.length>150) S.emails.pop(); }
function queue(days,kind,data){ S.q.push({ d:addWork(S.date,days), kind, data }); }

// ---- calendar ----
function addEvent(e){ const ev={ id:nid(), done:false, ...e }; S.cal.push(ev); return ev; }
function eventsOn(d){ return S.cal.filter(e=>e.d===d).sort((a,b)=>a.time-b.time); }
function freeSlot(days, pref){ let d=addWork(S.date,days); const t=pref||pick([600,660,780,840,900]); return {d,time:t}; }

// ---- deals / contracts ----
function closeDeal(p, pkgId, price, kind='new', disc=0){
  const k=PK(pkgId); price=Math.round(price);
  const c={ id:nid(), pid:p.id, pkg:pkgId, price, d:S.date, end:addWork(S.date, k.term*21), sat: p.over?62:72, kind, renewOpen:false, done:false, over:p.over, touches:0 };
  S.contracts.push(c);
  S.cur.sales+=price; S.cur.deals++; S.ytd.sales+=price; S.life.sales+=price;
  stat('closes'); S.stats.industries[p.ind]=(S.stats.industries[p.ind]||0)+1;
  if(price>=9800) stat('bigDeals');
  if(pkgId==='c_plat'||pkgId==='s_pres') stat('platinum');
  if(!disc&&price>=k.price) stat('fullPrice');
  if(kind==='renew') stat('renewals'); if(kind==='upsell') stat('upsells');
  S.stats.maxDeal=Math.max(S.stats.maxDeal||0,price);
  S.week.rev=(S.week.rev||0)+price;
  p.stage='won'; p.prop=null; p.next={ d:addWork(S.date,15), t:'Client check-in' };
  logP(p,`Closed ${k.name} for ${money(price)} (${kind}).`);
  moraleAdd(kind==='new'?8:5);
  const comm=price*S.settings.rate;
  addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:`Signed agreement: ${k.name}`, body:`<p>Hi ${esc(me())},</p><p>Signed agreement attached for the ${esc(k.name)} at ${money(price)}. Let us know what you need for the artwork.</p><p>${esc(p.dm.first)}</p>`, tag:'client', pid:p.id });
  addEmail({ from:'Production desk', org:co(), subj:`New insertion order: ${p.name}`, body:`<p>Insertion order logged for <b>${esc(p.name)}</b>: ${esc(k.name)}, ${money(price)}.</p><p>Commission earned at your simulated ${pct(S.settings.rate)} rate: <b>${money(comm)}</b>. Commission counts toward your draw true-up at month end.</p><p class="sim">Simulated policy: in this game, commission is credited when the agreement is signed. Real companies often pay on collection or publication; ask how yours works.</p>`, tag:'company' });
  toast(`Deal closed: ${p.name}, ${money(price)} (+${money(comm)} commission)`,'win');
  confetti();
  checkAll();
  return c;
}
function pipeValue(p){ if(p.prop) return p.prop.price; const k=p.prepPkg?PK(p.prepPkg):null; return k?k.price:Math.round((p.budget.min+p.budget.max)/2*.6); }
function pipeProb(p){ const st=PIPE.find(x=>x[0]===p.stage); let pr=st?st[2]:0; if(p.stage==='proposal'||p.stage==='meeting') pr=clamp(pr+(p.interest-50)/200,0.05,.85); return pr; }

// ---- new game ----
function newState(o){
  usedNames=new Set();
  S = {
    v:1, nid:1,
    settings:{ name:o.name||'Rookie', co:o.co||CO_DEFAULT, draw:+o.draw||60000, rate:(+o.rate||20)/100, mode:o.mode||'nonrec', diff:o.diff||'normal', bonus:o.bonus!==false, hints:o.hints!==false, expenses:+o.expenses||4300, tax:.22 },
    date:'2027-01-04', min:DAY_START, late:false, view:'office', rank:0, morale:72, monthsWorked:0,
    sk:{}, prospects:[], contracts:[], emails:[], cal:[], q:[], reviews:[], lessons:{}, ach:{}, months:[],
    stats:{ industries:{} }, week:{}, cur:{ sales:0, deals:0 }, ytd:{ sales:0, draw:0, comm:0, extra:0, bonus:0, ovr:0 }, life:{ sales:0, comp:0 },
    deficit:0, savings:3000, pip:0, warn:0, over:false, overWhy:'',
    reps:REPS.map(r=>({ ...r, m:0, y:0 })), econ:{ i:1, ind:null }, asg:{ i:0, base:{} },
    year:2027, briefSeen:'', callList:[], prevMonths:[],
  };
  Object.keys(SKILLS).forEach(k=>S.sk[k]=0);
  const inds=Object.keys(INDUSTRIES);
  for(let i=0;i<22;i++) S.prospects.push(genProspect({ ind:inds[i%inds.length], size:i<12?'S':i<19?'M':'L' }));
  S.asg.base={...S.stats};
  addEmail({ from:COACH.name, org:co(), subj:'Welcome aboard, and how this works', tag:'coach', body:`
<p>${esc(me())},</p><p>Welcome to the team. You start as a <b>Trainee</b>. Your first month quota is ramped to ${money(quota())}. After that it climbs.</p>
<p>How I want you to work every day:</p><ol><li><b>Research</b> before you dial. Know the decision-maker’s name and something real about the business.</li><li><b>Call</b>: your goal is a conversation and a next step, not a sale on the first dial.</li><li><b>Log</b> everything. Every open deal gets a next action with a date.</li><li><b>Follow up</b> with value, never “just checking in.”</li></ol>
<p>I’ll listen in on your calls and give you notes. We meet every Friday afternoon. Your first assignment: <b>${ASSIGN[0].t}</b>: ${ASSIGN[0].d}</p><p>And one rule I won’t bend: <b>never lie to a customer</b>. Not about numbers, not about deadlines, not to a receptionist.</p><p>Frank</p>`,
  });
  addEmail({ from:'HR & Payroll', org:co(), subj:'Your compensation plan (simulated)', tag:'company', body:`
<p>Your plan in this simulation: <b>${money(S.settings.draw)}</b> annual draw against <b>${pct(S.settings.rate)}</b> commission on advertising revenue you sell.</p>
<p>The draw is paid monthly (${money(S.settings.draw/12)}). Commission is trued up against the draw each month: once your year-to-date commission exceeds your year-to-date draw, the difference is paid as additional earnings.</p>
<p>Draw mode: <b>${modeName()}</b>. Change it any time in Settings.</p>
<p class="sim">These are game assumptions based on your description, not an actual company policy document.</p>`,
  });
  addEmail({ from:'Production desk', org:co(), subj:'Rate card (simulated)', tag:'company', body:`<p>Current packages for the ${PUB.conf} (fictional) publications:</p><table class="mini">${PKGS.map(k=>`<tr><td>${k.name}</td><td>${money(k.price)}</td></tr>`).join('')}</table><p class="sim">Simulated catalog and pricing for the game. Platinum and Presenting packages unlock with promotion.</p>`});
  addCoach1on1(); addEvent({ d:addWork(S.date,0), time:540, type:'task', title:'Read Frank’s welcome email and research 3 prospects' });
  buildCallList();
  S.briefSeen='';
}
function modeName(){ return {nonrec:'Non-recoverable draw (annual true-up)',rec:'Recoverable draw (shortfalls carry forward)',monthly:'Non-recoverable, settled monthly'}[S.settings.mode]; }
function addCoach1on1(){ const d=pd(S.date); const diffDays=(5-d.getDay()+7)%7; const f=new Date(d); f.setDate(d.getDate()+diffDays); const fd=ds(f); if(!S.cal.some(e=>e.type==='coach'&&e.d===fd)) addEvent({ d:fd, time:930, type:'coach', title:`Weekly 1:1 with ${COACH.name}` }); }

function buildCallList(){
  const t=S.date;
  const due=S.prospects.filter(p=>p.next&&p.next.d<=t&&!['won','lost'].includes(p.stage)).sort((a,b)=>a.next.d.localeCompare(b.next.d));
  const fresh=S.prospects.filter(p=>['new','researched','contacted'].includes(p.stage)&&!due.includes(p)).sort((a,b)=>(b.research-a.research)||(b.interest-a.interest));
  S.callList=[...due,...fresh].slice(0,6).map(p=>p.id);
}

// ---- persistence ----
function save(slot){ slot=slot??S.slot??0; S.slot=slot; try{ localStorage.setItem(SAVE_KEY+slot, JSON.stringify(S)); localStorage.setItem(SAVE_KEY+'last', String(slot)); return true; }catch(e){ return false; } }
function loadSlot(slot){ try{ const j=localStorage.getItem(SAVE_KEY+slot); if(!j) return false; S=JSON.parse(j); fixState(); return true; }catch(e){ return false; } }
function slotInfo(slot){ try{ const j=localStorage.getItem(SAVE_KEY+slot); if(!j) return null; const s=JSON.parse(j); return { name:s.settings.name, date:s.date, rank:RANKS[s.rank].n, ytd:s.ytd.sales, over:s.over }; }catch(e){ return null; } }
function fixState(){ usedNames=new Set(S.prospects.map(p=>p.name)); S.stats.industries=S.stats.industries||{}; S.week=S.week||{}; }
function exportCode(){ return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(c){ const s=JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if(!s||!s.settings||!s.prospects) throw new Error('bad'); S=s; fixState(); }

// ---- end of day ----
function endDay(){
  if(typeof C!=='undefined'&&C&&!C.ended){ toast('Finish your call first.','bad'); return; }
  const today=S.date;
  // missed events
  eventsOn(today).filter(e=>!e.done).forEach(e=>{
    e.done=true; e.missed=true;
    if(e.type==='meeting'){ const p=P(e.pid); if(p){ p.interest-=20; p.trust-=15; p.stage='contacted'; logP(p,'You missed the scheduled meeting.'); addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'Our meeting today?', body:`<p>I set aside time for you today and you didn’t show. Not a great start.</p>`, tag:'client', pid:p.id }); moraleAdd(-5); } }
    if(e.type==='coach'){ moraleAdd(-3); addEmail({ from:COACH.name, org:co(), subj:'Missed our 1:1', body:'<p>You skipped our Friday 1:1. I make time for you; make time for me. Come by my office Monday.</p>', tag:'coach' }); S.coachMissed=(S.coachMissed||0)+1; }
    if(e.type==='family'){ moraleAdd(-7); }
    if(e.type==='call'){ const p=P(e.pid); if(p){ p.interest-=6; logP(p,'Missed a scheduled call.'); } }
  });
  simReps();
  // advance
  const prev=S.date; S.date=nextWork(S.date); S.min=DAY_START; S.late=false;
  const monthChanged=monthKey(prev)!==monthKey(S.date);
  if(monthChanged) monthEnd(prev);
  if(S.over){ save(); render(); return; }
  dayStart();
  save();
  render();
  showBriefing();
}

function dayStart(){
  const t=S.date;
  // deliver queued items
  const due=S.q.filter(x=>x.d<=t); S.q=S.q.filter(x=>x.d>t);
  due.forEach(x=>{ try{ QH[x.kind]&&QH[x.kind](x.data); }catch(e){ console.error(e); } });
  // daily drift
  S.prospects.forEach(p=>{
    if(p.stage==='proposal'&&p.prop){ if(p.prop.decide<=t) decideProposal(p); else if(p.lastTouch&&daysBetween(p.lastTouch,t)>5) p.interest-=1.5; }
    if(p.stage==='lost'&&p.lostUntil&&p.lostUntil<=t){ p.stage='nurture'; p.lostUntil=null; p.interest=Math.max(p.interest,20); logP(p,'Moved back to nurture: worth another try.'); }
  });
  // contracts
  const decay=.45-lvl('accounts')*.03;
  S.contracts.filter(c=>!c.done).forEach(c=>{
    c.sat=clamp(c.sat-decay-(c.over?.5:0),0,100);
    const p=P(c.pid);
    if(!c.renewOpen&&daysBetween(t,c.end)<=30){ c.renewOpen=true; addEmail({ from:'CRM reminder', org:co(), subj:`Renewal window open: ${p.name}`, body:`<p>${esc(p.name)}’s ${esc(PK(c.pkg).name)} ends ${fmtDate(c.end)}. Satisfaction: <b>${Math.round(c.sat)}/100</b>.</p><p>Best practice: review results with the client first, then propose the renewal.</p>`, tag:'crm', pid:p.id, actions:[{l:'Renewal call',a:'callRenew',v:c.id}] }); }
    if(c.end<=t){ c.done=true; if(!c.renewed){ addEmail({ from:'CRM reminder', org:co(), subj:`Contract expired: ${p.name}`, body:`<p>The contract ended without a renewal. They’re back in your nurture list.</p>`, tag:'crm' }); p.stage='nurture'; p.next={d:addWork(t,10),t:'Win-back call'}; } }
    if(c.over&&!c.complained&&c.sat<45&&Math.random()<.25){ c.complained=true; stat('complaints'); moraleAdd(-8); addEmail({ from:COACH.name, org:co(), subj:`Complaint from ${p.name}`, tag:'coach', body:`<p>${esc(p.dm.first)} ${esc(p.dm.last)} called me. They say you promised results the program never delivered. That’s an integrity complaint on your record (${S.stats.complaints}/3).</p><p>Sell what’s true. Three of these and I can’t protect you.</p>` }); if(S.stats.complaints>=3){ gameOver('Three integrity complaints from clients you overpromised to. The company let you go.'); } }
  });
  // weekly
  if(dow()===1){
    S.week={};
    addCoach1on1();
    const n=ri(2,4); const fresh=[]; for(let i=0;i<n;i++){ const sz=S.rank>=3?pick(['M','L','XL']):S.rank>=2?pick(['S','M','L']):pick(['S','M','M','L']); const p=genProspect({ size:sz }); S.prospects.push(p); fresh.push(p); }
    addEmail({ from:COACH.name, org:co(), subj:`New leads for the week (${fresh.length})`, tag:'coach', body:`<p>Fresh leads in your CRM:</p><ul>${fresh.map(p=>`<li><b>${esc(p.name)}</b>: ${INDUSTRIES[p.ind].label}, ${p.city}</li>`).join('')}</ul><p>${pick(TIPS)}</p>` });
  }
  randomEvent();
  buildCallList();
  checkAll();
}

const QH = {
  email:d=>addEmail(d),
  reply:d=>{ const p=P(d.pid); if(!p) return; replyToEmail(p,d); },
  callback:d=>{ const p=P(d.pid); if(!p||p.stage==='won') return; p.known.direct=true; addEmail({ from:'Voicemail', org:'Desk phone', subj:`${p.dm.first} ${p.dm.last} returned your call`, body:`<p>“Hi, it’s ${esc(p.dm.first)} from ${esc(p.name)} returning your call. Try my direct line, ${p.direct}.”</p>`, tag:'client', pid:p.id, actions:[{l:'Call back now',a:'callDirect',v:p.id}] }); p.interest+=6; },
};

function replyToEmail(p,d){
  const r=Math.random(); const score=d.score;
  if(score>=.6&&r<.5){ p.known.direct=true; p.interest+=8; const ev=freeSlot(ri(1,3)); addEvent({ d:ev.d, time:ev.time, type:'call', pid:p.id, title:`Call ${p.dm.first} (${p.name})` }); p.next={d:ev.d,t:'Scheduled call'}; addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: '+d.subj, body:`<p>Thanks for the note. Sure, call me ${fmtDate(ev.d)} around ${fmtTime(ev.time)}. Direct line is ${p.direct}.</p>`, tag:'client', pid:p.id, actions:[{l:'Open in CRM',a:'openP',v:p.id}] }); }
  else if(score>=.35&&r<.6){ p.interest+=3; addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: '+d.subj, body:`<p>Got it. What does something like this cost? Send me pricing.</p>`, tag:'client', pid:p.id, actions:[{l:'Call to discuss',a:'callDirect',v:p.id}] }); p.known.direct=true; }
  else if(score<.2&&r<.4){ p.interest-=8; addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: '+d.subj, body:`<p>Please remove me from your list.</p>`, tag:'client', pid:p.id }); p.stage='lost'; p.lostUntil=addWork(S.date,40); }
}

function decideProposal(p){
  const k=PK(p.prop.pkg); const price=p.prop.price;
  const fit=fitScore(p,k,price);
  if(p.dead){ p.prop.decide=addWork(S.date,30); p.stage='nurture'; p.prop=null; p.next={d:addWork(S.date,30),t:'Re-engage'}; addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: Your proposal', tag:'client', pid:p.id, body:'<p>I should have said this earlier: there’s just no budget this year. Try us next year.</p><p class="sim">A budget question during discovery would have revealed this before you spent time on a proposal.</p>' }); stat('lost'); return; }
  let pr=.13+(p.interest-50)/120+(p.trust-50)/240+fit*.22+(p.prop.bonus||0)+lvl('closing')*.012+moraleMod()-(price>p.budget.max?.12:0);
  pr*=market(p.ind)*.8; pr=clamp(pr,.03,.75);
  if(Math.random()<pr){ closeDeal(p,p.prop.pkg,price, p.prop.kind||'new', price<PK(p.prop.pkg).price?1:0); }
  else if(p.dm.pers==='driver'||Math.random()<.35){
    const ask=p.dm.pers==='driver'?.2:.12; p.prop.counter=Math.round(price*(1-ask)/50)*50; p.prop.decide=addWork(S.date,4);
    addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:`RE: Proposal for ${p.name}`, tag:'client', pid:p.id, body:`<p>Looked at your proposal. We’d do it at <b>${money(p.prop.counter)}</b>. Let me know.</p>`, actions:[{l:`Accept ${money(p.prop.counter)}`,a:'counterAccept',v:p.id},{l:'Counter: trade for a 2-season commitment',a:'counterTrade',v:p.id},{l:'Hold price, explain value',a:'counterHold',v:p.id}] });
  } else {
    p.stage='nurture'; p.prop=null; p.interest-=10; p.next={d:addWork(S.date,25),t:'Re-engage'};
    addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: Your proposal', tag:'client', pid:p.id, body:`<p>We’re going to pass for now. Maybe down the road.</p>` });
    stat('lost'); moraleAdd(-2);
  }
}
function fitScore(p,k,price){ const bf=price<=p.budget.max?1:price<=p.budget.max*1.3?.45:0; const nf=k.tags.includes(p.need)?1:k.tags.includes(p.need2)?.5:0; return (bf+nf)/2; }

function randomEvent(){
  const r=Math.random();
  if(r<.09){ const p=genProspect({ warm:18, source:'Inbound web inquiry' }); p.known.dm=true; p.known.direct=true; p.known.need=true; p.stage='connected'; S.prospects.push(p); addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'Advertising in the game programs?', tag:'client', pid:p.id, body:`<p>Hi, I saw a program at a game last week. We’re interested in ${NEEDS[p.need].say.replace(/^to /,'')}. Who do I talk to? My direct line is ${p.direct}.</p>`, actions:[{l:'Call now',a:'callDirect',v:p.id}] }); }
  else if(r<.15){ const happy=S.contracts.filter(c=>!c.done&&c.sat>=75); if(happy.length){ const c=pick(happy); const src=P(c.pid); const p=genProspect({ warm:14, source:`Referral from ${src.name}` }); p.trust+=12; p.known.dm=true; S.prospects.push(p); stat('referrals'); addEmail({ from:`${src.dm.first} ${src.dm.last}`, org:src.name, subj:'Referral for you', tag:'client', pid:p.id, body:`<p>I told ${esc(p.dm.first)} ${esc(p.dm.last)} at ${esc(p.name)} about the program. Mention my name.</p>`, actions:[{l:'Open lead',a:'openP',v:p.id}] }); } }
  else if(r<.21){ const live=S.contracts.filter(c=>!c.done); if(live.length){ const c=pick(live); const p=P(c.pid); addEmail({ from:'Production desk', org:co(), subj:`Proof issue: ${p.name}`, tag:'company', pid:p.id, body:`<p>The ad proof for ${esc(p.name)} has the wrong phone number. The client is waiting for a corrected proof before the print deadline.</p>`, actions:[{l:'Fix it now (15 min)',a:'fixProof',v:c.id},{l:'Ignore it',a:'ignoreProof',v:c.id}] }); } }
  else if(r<.27){ const ev=addEvent({ d:S.date, time:900, type:'family', title:pick(['Daughter’s daycare spring show','Pediatrician appointment with your daughter','Family dinner for your anniversary','Daughter’s swim lesson']) }); addEmail({ from:'Text from home', org:'Family', subj:ev.title+' today', tag:'family', body:`<p>Can you make it at ${fmtTime(ev.time)} today? It would mean a lot.</p><p class="sim">Attending costs 2 hours of selling time but lifts morale. Skipping hurts morale. There’s no right answer; it’s a real tradeoff.</p>`, actions:[{l:'Open calendar',a:'go',v:'calendar'}] }); }
  else if(r<.31){ addEmail({ from:pick(REPS).name, org:co()+' sales floor', subj:'Tip from the floor', tag:'company', body:`<p>${pick(TIPS)}</p>` }); }
}

function simReps(){ const m=econ().m*SEASON[monthIdx()].m; S.reps.forEach(r=>{ if(Math.random()<.24*r.sk) { const v=Math.round(rnd(1300,9800)*r.sk*m/100)*100; r.m+=v; r.y+=v; } }); }

// ---- month end ----
function monthEnd(prevDate){
  const key=monthKey(prevDate), st=S.settings, q=quota();
  const sales=S.cur.sales, att=q?sales/q:0;
  const drawM=st.draw/12, comm=sales*st.rate;
  S.ytd.draw+=drawM; S.ytd.comm+=comm;
  let extra=0;
  if(st.mode==='monthly') extra=Math.max(0,comm-drawM);
  else { const owed=S.ytd.comm-S.ytd.draw-(st.mode==='rec'?S.deficit:0); extra=Math.max(0,owed-S.ytd.extra); }
  S.ytd.extra+=extra;
  let bonus=0; if(st.bonus){ if(att>=1.25) bonus=1000; else if(att>=1) bonus=500; }
  const asgCash=S.asgCash||0; bonus+=asgCash; S.asgCash=0;
  S.ytd.bonus+=bonus;
  let ovr=0; const R=rank(); if(R.stipend){ const team=S.reps.reduce((a,r)=>a+r.m,0); ovr=R.stipend+team*R.ovr; }
  S.ytd.ovr+=ovr;
  const gross=drawM+extra+bonus+ovr; S.life.comp+=gross;
  const net=gross*(1-st.tax); S.savings+=net-st.expenses;
  if(att>=1) stat('quotaHits'); if(att>=1.25) stat('q125');
  // leaderboard
  const board=[...S.reps.map(r=>({n:r.name,v:r.m})),{n:me(),v:sales,me:1}].sort((a,b)=>b.v-a.v);
  const place=board.findIndex(b=>b.me)+1; if(place===1) stat('boardWins');
  const rec={ key, sales, quota:q, att, deals:S.cur.deals, draw:drawM, comm, extra, bonus, ovr, gross, place, rank:S.rank, econ:econ().n };
  S.months.push(rec);
  // performance management
  const msgs=[]; let verdict='';
  S.monthsWorked++;
  const prevRank=S.rank; promoCheck(rec,msgs);
  if(S.monthsWorked>=3){
    if(S.pip){ if(att<.7){ gameOver(`You were on a performance improvement plan and finished ${pct(att)} of quota. The company let you go.`); verdict='terminated'; } else { S.pip=0; S.warn=0; msgs.push('You cleared your performance improvement plan. Keep this pace.'); } }
    else if(att<.5){ S.warn++; if(S.warn>=2){ S.pip=1; msgs.push('<b>Performance improvement plan:</b> two months under 50% of quota. Next month you need at least 70%, or you’re out.'); } else msgs.push('<b>Warning:</b> under 50% of quota. Another month like this puts you on a performance plan.'); }
    else if(att>=.8) S.warn=0;
  } else msgs.push(`Ramp period: month ${S.monthsWorked} of 3. No performance actions yet.`);
  // economy shift
  const tr=[[.6,.3,.1,0],[.15,.65,.17,.03],[.05,.3,.5,.15],[0,.15,.4,.45]][S.econ.i]; let x=Math.random(),ni=0; while(ni<3&&x>tr[ni]){ x-=tr[ni]; ni++; }
  const changed=ni!==S.econ.i; S.econ.i=ni; S.econ.ind=Math.random()<.5?(n=>({k:n.ind,m:n.m,t:n.t}))(pick(IND_NEWS)):null;
  addEmail({ from:'Market watch', org:co(), subj:`Economy: ${econ().n}${S.econ.ind?' · '+S.econ.ind.t:''}`, tag:'company', body:`<p>${econ().d}</p>${S.econ.ind?`<p>Industry news: <b>${S.econ.ind.t}</b>.</p>`:''}<p>Season outlook for ${pd(S.date).toLocaleDateString('en-US',{month:'long'})}: ${SEASON[monthIdx()].l}.</p><p class="sim">Simulated economic conditions.</p>` });
  // reset monthly
  S.reps.forEach(r=>r.m=0); S.cur={ sales:0, deals:0 };
  // year end
  let yearMsg='';
  if(pd(S.date).getFullYear()!==S.year){ yearMsg=yearEnd(); }
  S.pendingReview={ rec, msgs, prevRank, yearMsg };
  checkAll();
}
function yearEnd(){
  const st=S.settings, y=S.ytd;
  const comp=y.draw+y.extra;
  if(st.mode==='rec') S.deficit=Math.max(0,S.deficit+y.draw-y.comm);
  const ms=MILESTONES.filter(m=>y.sales>=m[0]);
  const msg=`<h3>${S.year} in review</h3><p>Sales: <b>${money(y.sales)}</b> · Draw + commission: <b>${money(comp)}</b> · Bonuses: ${money(y.bonus)} · Overrides: ${money(y.ovr)}</p><p>Milestones reached: ${ms.length?ms.map(m=>`${kmoney(m[0])} → ${kmoney(m[1])}`).join(', '):'none yet'}.</p>${st.mode==='rec'&&S.deficit?`<p>Unrecovered draw carried into next year: <b>${money(S.deficit)}</b>.</p>`:''}`;
  S.prevYears=S.prevYears||[]; S.prevYears.push({ y:S.year, sales:y.sales, comp:comp+y.bonus+y.ovr });
  S.year=pd(S.date).getFullYear(); S.ytd={ sales:0, draw:0, comm:0, extra:0, bonus:0, ovr:0 }; S.reps.forEach(r=>r.y=0);
  return msg;
}
const PROMO = [
  null,
  { why:'1 month on the job and $12K+ career sales', c:s=>s.monthsWorked>=1&&s.life.sales>=12000 },
  { why:'$75K career sales and average skill level 3+', c:s=>s.life.sales>=75000&&avgLvl()>=3 },
  { why:'$250K career sales and 3-month average quota attainment of 100%+', c:s=>s.life.sales>=250000&&last3()>=1 },
  { why:'$500K career sales, average skill 5+, and a #1 month on the board', c:s=>s.life.sales>=500000&&avgLvl()>=5&&(s.stats.boardWins||0)>=1 },
  { why:'$900K career sales, account management 6+, no integrity complaints', c:s=>s.life.sales>=900000&&lvl('accounts')>=6&&!(s.stats.complaints>0) },
  { why:'$1.6M career sales and average skill 7+', c:s=>s.life.sales>=1600000&&avgLvl()>=7 },
];
function avgLvl(){ const k=Object.keys(SKILLS); return k.reduce((a,x)=>a+lvl(x),0)/k.length; }
function last3(){ const m=S.months.slice(-3); return m.length<3?0:m.reduce((a,x)=>a+x.att,0)/3; }
function promoCheck(rec,msgs){ const nx=PROMO[S.rank+1]; if(nx&&nx.c(S)){ S.rank++; msgs.push(`<b>Promotion!</b> You are now a <b>${rank().n}</b>. New monthly quota: ${money(quota())}.${S.rank===2?' Conference platinum packages unlocked.':''}${S.rank===3?' Presenting partner packages unlocked and bigger accounts in your lead flow.':''}${rank().stipend?` Management stipend of ${money(rank().stipend)}/mo plus a ${pct(rank().ovr)} override on team sales (simulated).`:''}`); moraleAdd(12); } }
function gameOver(why){ S.over=true; S.overWhy=why; }

// ---- assignments & achievements ----
function asg(){ return ASSIGN[Math.min(S.asg.i, ASSIGN.length-1)]; }
function asgProg(){ if(S.asg.i>=ASSIGN.length) return 0; return clamp(asg().p(S),0,1); }
function checkAll(){
  if(S.asg.i<ASSIGN.length&&asgProg()>=1){ const a=asg(); addXP(a.sk,120); moraleAdd(5); S.asgCash=(S.asgCash||0)+(S.settings.bonus?a.cash:0); S.asg.done=S.asg.done||[]; S.asg.done.push(a.t); S.asg.i++; S.asg.base={...S.stats};
    const n=S.asg.i<ASSIGN.length?asg():null;
    addEmail({ from:COACH.name, org:co(), subj:`Assignment complete: ${a.t}`, tag:'coach', body:`<p>Nice work on “${a.t}.” ${a.cash&&S.settings.bonus?`There’s a ${money(a.cash)} spiff on your next check (simulated).`:''}</p>${n?`<p>Next up, and it’s harder: <b>${n.t}</b>. ${n.d}</p>`:'<p>You’ve completed every assignment I have. You’re running your own book now.</p>'}<p>Frank</p>` });
    toast(`Assignment complete: ${a.t}`,'win'); }
  ACH.forEach(a=>{ if(!S.ach[a.id]&&a.c(S)){ S.ach[a.id]=S.date; toast(`Achievement unlocked: ${a.t}`,'win'); } });
}

// ---- comp projections ----
function compYTD(){ const y=S.ytd, st=S.settings; const pendingComm=S.cur.sales*st.rate; return { draw:y.draw, extra:y.extra, bonus:y.bonus, ovr:y.ovr, total:y.draw+y.extra+y.bonus+y.ovr, commEarned:y.comm+pendingComm, salesYTD:y.sales }; }
function projectAnnual(){ const mi=monthIdx(); const d=pd(S.date).getDate(); const frac=(mi+d/30)/12; const sales=frac>0.02?S.ytd.sales/frac:S.ytd.sales; return { sales, comp:Math.max(S.settings.draw, sales*S.settings.rate) }; }
