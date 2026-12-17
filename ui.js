// ===== UI layer =====
{
const $ = id=>document.getElementById(id);
const ui = { crmStage:'all', crmInd:'all', crmQ:'', crmSel:null, crmMode:'list', mailSel:null, mailF:'all', calM:null, calSel:null, board:'m', revOpen:null };
window.ui=ui;

window.toast = (msg,type='')=>{ const t=document.createElement('div'); t.className='toast '+type; t.textContent=msg; $('toasts').appendChild(t); setTimeout(()=>t.remove(), type==='win'?5200:3600); };
window.confetti = ()=>{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const cols=['#ff5a1f','#ffc83d','#16804f','#fff']; for(let i=0;i<40;i++){ const c=document.createElement('div'); c.className='conf'; c.style.left=Math.random()*100+'vw'; c.style.background=cols[i%4]; c.style.animationDelay=Math.random()*.5+'s'; document.body.appendChild(c); setTimeout(()=>c.remove(),2300); } };

const meter = (v,cls='')=>`<div class="meter ${cls}"><i style="width:${clamp(v,0,100)}%"></i></div>`;
const stageName = k=>(PIPE.find(x=>x[0]===k)||[k,k])[1];
const stageChip = k=>`<span class="chip ${k==='won'?'good':k==='lost'?'bad':k==='proposal'||k==='meeting'?'acc':''}">${stageName(k)}</span>`;
const initials = p=>(p.known.dm?p.dm.first[0]+p.dm.last[0]:p.name.split(' ').map(w=>w[0]).slice(0,2).join(''));

// ---------- modal ----------
window.showModal = (html, opts={})=>{ const m=$('modal'); m.innerHTML=`<div class="mbox" role="dialog" aria-modal="true">${html}${opts.noClose?'':`<div class="acts">${opts.acts||''}<button class="btn pri" data-act="closeModal">${opts.closeLabel||'Close'}</button></div>`}</div>`; m.classList.remove('hidden'); m.querySelector('button,input,select')?.focus(); };
window.closeModal = ()=>{ $('modal').classList.add('hidden'); $('modal').innerHTML=''; if(!S||S.over||$('app').classList.contains('hidden')) return; if(S.pendingReview) showReview(); else if(S.briefSeen!==S.date) showBriefing(); };

// ---------- HUD & nav ----------
const NAV = [['office','Office'],['crm','CRM'],['inbox','Inbox'],['calendar','Calendar'],['portfolio','Clients'],['stats','Performance'],['comp','Paycheck'],['board','Leaderboard'],['coach','Coach'],['skills','Skills'],['playbook','Playbook'],['settings','Settings']];
window.renderHUD = ()=>{ if(!S) return;
  const q=quota(), att=q?S.cur.sales/q:0, c=compYTD();
  const tf=(S.min-DAY_START)/(timeLimit()-DAY_START);
  $('hud').innerHTML=`<div class="brand">Road to <b>$200K</b></div>
  <div class="sb"><small>${fmtDate(S.date,{weekday:'long',month:'short',day:'numeric',year:'numeric'})}</small><div class="row" style="gap:8px"><span class="clock">${fmtTime(S.min)}</span><div class="tbar" title="Time used today"><i style="width:${clamp(tf*100,0,100)}%"></i></div></div></div>
  <div class="sb"><small>Month vs quota</small><span class="num">${kmoney(S.cur.sales)} <span style="font-size:15px;opacity:.75">/ ${kmoney(q)} · ${pct(att)}</span></span></div>
  <div class="sb"><small>Comp paid YTD</small><span class="num">${kmoney(c.total)}</span></div>
  <div class="sb"><small>${rank().n}</small><span class="num" style="font-size:16px">Morale ${Math.round(S.morale)}</span></div>
  <span class="sp"></span>
  ${!S.late&&S.min>=DAY_END-90?`<button class="btn sm ghost" data-act="stayLate">Stay late</button>`:''}
  <button class="btn sm" data-act="endDay">End day</button>`;
  const unread=S.emails.filter(e=>!e.read).length, due=S.prospects.filter(p=>p.next&&p.next.d<=S.date&&!['won','lost'].includes(p.stage)).length, tod=eventsOn(S.date).filter(e=>!e.done).length;
  const bd={inbox:unread,crm:due,calendar:tod};
  $('nav').innerHTML=NAV.map(([k,l])=>`<button class="${S.view===k?'on':''}" data-act="go" data-id="${k}">${l}${bd[k]?`<span class="bd">${bd[k]}</span>`:''}</button>`).join('');
  document.documentElement.style.setProperty('--hudh',$('hud').offsetHeight+'px');
};
window.render = ()=>{ if(!S) return; if(S.over){ renderOver(); return; } renderHUD(); const v=VIEWS[S.view]||VIEWS.office; $('main').innerHTML=v(); afterRender(); };
function afterRender(){ document.querySelectorAll('svg[data-chart]').forEach(drawChart); }
window.addEventListener('resize',()=>{ clearTimeout(window._rt); window._rt=setTimeout(()=>{ if(S&&!$('app').classList.contains('hidden')) { renderHUD(); afterRender(); } },150); });

const VIEWS = {};

// ---------- OFFICE ----------
VIEWS.office = ()=>{
  const due=S.prospects.filter(p=>p.next&&p.next.d<=S.date&&!['won','lost'].includes(p.stage)).length;
  const unread=S.emails.filter(e=>!e.read).length;
  const top=[...S.reps.map(r=>({n:r.name.split(' ')[0],v:r.m})),{n:'You',v:S.cur.sales}].sort((a,b)=>b.v-a.v).slice(0,4); const tmax=Math.max(1,...top.map(t=>t.v));
  const pipe=['contacted','connected','qualified','meeting','proposal'].map(k=>S.prospects.filter(p=>p.stage===k).length); const pmax=Math.max(1,...pipe);
  const d=pd(S.date);
  const tag=(x,y,t)=>`<g class="tag"><rect x="${x}" y="${y}" rx="7" width="${t.length*8.2+18}" height="26"/><text x="${x+9}" y="${y+18}">${t}</text></g>`;
  const scene=`<svg viewBox="0 0 800 480" role="img" aria-label="Your sales office. Click objects to use them.">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3ea"/><stop offset="1" stop-color="#bfe7fb"/></linearGradient>
  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1590c9"/><stop offset="1" stop-color="#0d6fa0"/></linearGradient>
  <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c2a1e"/><stop offset="1" stop-color="#0d5c3a"/></linearGradient></defs>
  <rect width="800" height="400" fill="var(--wall)"/><rect y="395" width="800" height="85" fill="var(--floor)"/><rect y="392" width="800" height="8" fill="#00000018"/>
  <!-- window -->
  <g><rect x="248" y="34" width="318" height="200" rx="6" fill="#d9e2dc"/><rect x="258" y="44" width="298" height="180" fill="url(#sky)"/>
  <circle cx="500" cy="88" r="22" fill="#fff4c2"/><circle cx="500" cy="88" r="15" fill="#ffe27a"/>
  <path d="M258 168 Q330 160 410 166 T556 162 V224 H258Z" fill="url(#sea)"/><path d="M258 196 Q360 186 556 200 V224 H258Z" fill="#f2d9a0"/>
  <path d="M300 224 C298 196 304 170 314 146" stroke="#5b3b22" stroke-width="6" fill="none"/>
  <g fill="#1d6b3d"><path d="M314 146 q-30 -6 -46 10 q24 -4 46 -10z"/><path d="M314 146 q22 -18 48 -10 q-26 0 -48 10z"/><path d="M314 146 q-10 -22 -34 -26 q20 10 34 26z"/><path d="M314 146 q14 -24 38 -24 q-22 6 -38 24z"/><path d="M314 146 q4 18 -8 34 q2 -18 8 -34z"/></g>
  <path d="M520 224 C520 204 516 186 508 170" stroke="#5b3b22" stroke-width="5" fill="none"/>
  <g fill="#237a47"><path d="M508 170 q-26 -4 -38 10 q20 -4 38 -10z"/><path d="M508 170 q18 -16 40 -8 q-22 0 -40 8z"/><path d="M508 170 q-6 -20 -28 -22 q16 8 28 22z"/><path d="M508 170 q12 -20 32 -18 q-18 4 -32 18z"/></g>
  <rect x="405" y="44" width="6" height="180" fill="#d9e2dc"/><rect x="258" y="130" width="298" height="5" fill="#d9e2dc"/><rect x="244" y="232" width="326" height="8" rx="3" fill="#c3cec6"/></g>
  <!-- whiteboard leaderboard -->
  <g class="hot" data-act="go" data-id="board" tabindex="0"><rect x="26" y="40" width="196" height="150" rx="6" fill="#8a9a90"/><rect x="32" y="46" width="184" height="138" fill="#fbfdfb"/>
  <text x="44" y="68" font-family="Barlow Condensed" font-weight="800" font-size="18" fill="#0d5c3a">${d.toLocaleDateString('en-US',{month:'long'})} board</text>
  ${top.map((t,i)=>`<text x="44" y="${92+i*24}" font-family="Barlow" font-weight="600" font-size="13" fill="${t.n==='You'?'#d9430c':'#24392e'}">${i+1}. ${esc(t.n)}</text><rect x="110" y="${82+i*24}" width="${Math.max(3,t.v/tmax*96)}" height="12" rx="3" fill="${t.n==='You'?'#ff5a1f':'#16804f'}"/>`).join('')}
  ${tag(40,194,'Leaderboard')}</g>
  <!-- wall calendar -->
  <g class="hot" data-act="go" data-id="calendar" tabindex="0"><rect x="590" y="54" width="92" height="104" rx="5" fill="#fff" stroke="#c3cec6"/><rect x="590" y="54" width="92" height="26" rx="5" fill="#ff5a1f"/>
  <text x="636" y="73" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="16" fill="#fff">${d.toLocaleDateString('en-US',{month:'short'}).toUpperCase()}</text>
  <text x="636" y="130" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="46" fill="#0f1d16">${d.getDate()}</text>
  ${eventsOn(S.date).filter(e=>!e.done).length?`<circle cx="676" cy="60" r="9" fill="#0d5c3a"/><text x="676" y="65" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${eventsOn(S.date).filter(e=>!e.done).length}</text>`:''}
  ${tag(590,164,'Calendar')}</g>
  <!-- manager door -->
  <g class="hot" data-act="go" data-id="coach" tabindex="0"><rect x="700" y="70" width="92" height="326" fill="#7a5233"/><rect x="708" y="78" width="76" height="318" fill="#8f6440"/>
  <rect x="716" y="92" width="60" height="70" fill="#a9c9d6" opacity=".7"/><rect x="718" y="176" width="56" height="16" rx="2" fill="#e8d9a8"/><text x="746" y="188" text-anchor="middle" font-size="10" font-weight="700" fill="#3a2a10">F. MORETTI</text>
  <circle cx="774" cy="250" r="5" fill="#e0c068"/>${tag(696,206,'Coach')}</g>
  <!-- cabinet / playbook -->
  <g class="hot" data-act="go" data-id="playbook" tabindex="0"><rect x="26" y="250" width="180" height="146" fill="#55705f"/><rect x="32" y="256" width="168" height="62" fill="#3e5747"/>
  ${['#ff5a1f','#ffc83d','#16804f','#3b5bdb','#c2255c','#e6ede4','#ff5a1f','#16804f'].map((c,i)=>`<rect x="${38+i*20}" y="${262+(i%3)*3}" width="16" height="${52-(i%3)*3}" fill="${c}"/>`).join('')}
  <rect x="32" y="324" width="168" height="66" fill="#486553"/><rect x="104" y="350" width="24" height="5" rx="2" fill="#c8d6cc"/>${tag(52,364,'Playbook')}</g>
  <!-- desk -->
  <rect x="118" y="330" width="570" height="18" rx="4" fill="#3b2b1e"/><rect x="128" y="348" width="550" height="120" fill="#4a3727"/><rect x="140" y="360" width="140" height="44" rx="3" fill="#56402e"/><rect x="530" y="360" width="140" height="44" rx="3" fill="#56402e"/>
  <!-- monitor / CRM -->
  <g class="hot" data-act="go" data-id="crm" tabindex="0"><rect x="302" y="198" width="210" height="128" rx="8" fill="#1a1a1a"/><rect x="310" y="206" width="194" height="108" rx="3" fill="url(#scr)"/>
  <text x="320" y="224" font-size="12" font-weight="700" fill="#ffc83d" font-family="Barlow">PIPELINE</text>
  ${pipe.map((v,i)=>`<rect x="${322+i*36}" y="${300-v/pmax*62}" width="24" height="${Math.max(2,v/pmax*62)}" rx="2" fill="${i===4?'#ff5a1f':'#3ccf86'}"/><text x="${334+i*36}" y="310" text-anchor="middle" font-size="9" fill="#cfe">${['Att','Conv','Qual','Mtg','Prop'][i]}</text>`).join('')}
  <rect x="396" y="326" width="22" height="8" fill="#2a2a2a"/>${tag(372,250,'CRM')}</g>
  <!-- phone -->
  <g class="hot" data-act="go" data-id="crm" data-phone="1" tabindex="0"><rect x="186" y="300" width="96" height="32" rx="6" fill="#222"/><path d="M190 300 q0 -18 22 -18 h44 q22 0 22 18z" fill="#2e2e2e"/>
  ${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${236+c*12}" y="${305+r*8}" width="9" height="5" rx="1" fill="#777"/>`).join('')).join('')}
  <circle cx="204" cy="316" r="5" fill="${due?'#ff5a1f':'#3ccf86'}" class="${due?'blink':''}"/>${tag(180,266,due?`Phone · ${due} due`:'Phone')}</g>
  <!-- inbox tray -->
  <g class="hot" data-act="go" data-id="inbox" tabindex="0"><rect x="540" y="312" width="86" height="20" fill="#6b7d72"/><rect x="548" y="300" width="70" height="16" fill="#fff" transform="rotate(-4 583 308)"/><rect x="546" y="306" width="72" height="14" fill="#f4f4f4"/>
  ${unread?`<circle cx="622" cy="300" r="11" fill="#ff5a1f"/><text x="622" y="305" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${unread}</text>`:''}${tag(534,272,'Inbox')}</g>
  <!-- family photo -->
  <g class="hot" data-act="go" data-id="comp" tabindex="0"><rect x="640" y="282" width="44" height="50" rx="3" fill="#c9a15a"/><rect x="645" y="287" width="34" height="40" fill="#bfe3f3"/>
  <circle cx="654" cy="304" r="5" fill="#7a4a2a"/><rect x="649" y="309" width="10" height="16" rx="4" fill="#0d5c3a"/><circle cx="670" cy="304" r="5" fill="#3a2a1a"/><rect x="665" y="309" width="10" height="16" rx="4" fill="#ff5a1f"/><circle cx="662" cy="314" r="3.5" fill="#7a4a2a"/><rect x="659" y="317" width="7" height="9" rx="3" fill="#ffc83d"/>
  ${tag(616,240,'Family & pay')}</g>
  <!-- coffee -->
  <g class="hot" data-act="coffee" tabindex="0"><rect x="134" y="304" width="24" height="28" rx="4" fill="#fff"/><path d="M158 310 q10 0 10 8 q0 8 -10 8" stroke="#fff" stroke-width="4" fill="none"/><rect x="134" y="304" width="24" height="7" fill="#0d5c3a"/>
  <path d="M142 296 q-4 -6 0 -12 M150 296 q-4 -6 0 -12" stroke="#9aa" stroke-width="2" fill="none"/>${tag(110,262,'Coffee')}</g>
  </svg>`;
  const evs=eventsOn(S.date);
  const cl=S.callList.map(P).filter(Boolean);
  const a=S.asg.i<ASSIGN.length?asg():null;
  return `<div class="vh"><div><h2>Good ${S.min<720?'morning':'afternoon'}, ${esc(me())}</h2><p class="muted">${SEASON[monthIdx()].l} · Economy: <b>${econ().n}</b>${S.econ.ind?` · ${esc(S.econ.ind.t)}`:''}</p></div>${S.pip?'<span class="chip bad">On a performance improvement plan</span>':S.warn?'<span class="chip warn">Performance warning</span>':''}</div>
  <div class="office"><div><div class="scene">${scene}</div><div class="kpis">${[['Dials',S.stats.dials||0],['Conversations',S.stats.dmConvos||0],['Meetings',S.stats.meetings||0],['Proposals',S.stats.proposals||0],['Deals closed',S.stats.closes||0],['Sales YTD',kmoney(S.ytd.sales)]].map(([l,v])=>`<div class="kpi"><small>${l}</small><div class="num">${v}</div></div>`).join('')}</div></div>
  <div class="today">
   <div class="card"><h3>Today’s agenda</h3>${evs.length?evs.map(e=>`<div class="item"><div><b>${fmtTime(e.time)}</b> ${esc(e.title)}${e.done?' <span class="chip good">done</span>':e.missed?' <span class="chip bad">missed</span>':''}</div>${e.done?'':evButton(e)}</div>`).join(''):'<p class="muted">Nothing scheduled. Make some calls and book meetings.</p>'}</div>
   <div class="card" style="margin-top:12px"><h3>Call list</h3>${cl.length?cl.map(p=>`<div class="item"><div><b>${esc(p.name)}</b><br><small class="muted">${INDUSTRIES[p.ind].label} · ${stageName(p.stage)}${p.next&&p.next.d<=S.date?` · <span class="due">${esc(p.next.t)} due</span>`:''}</small></div><div class="row" style="gap:6px"><button class="btn sm" data-act="openP" data-id="${p.id}">Open</button><button class="btn sm pri" data-act="${p.known.direct?'callDirect':'callMain'}" data-id="${p.id}">Call</button></div></div>`).join(''):'<p class="muted">No leads queued. Check the CRM.</p>'}</div>
   ${a?`<div class="card" style="margin-top:12px"><h3>Frank’s assignment</h3><p><b>${a.t}</b>: ${a.d}</p>${meter(asgProg()*100,'acc')}</div>`:''}
  </div></div>`;
};
function evButton(e){ if(e.d!==S.date) return '';
  if(e.type==='meeting') return `<button class="btn sm acc" data-act="meet" data-id="${e.id}">Start meeting</button>`;
  if(e.type==='call') return `<button class="btn sm pri" data-act="evCall" data-id="${e.id}">Call</button>`;
  if(e.type==='coach') return `<button class="btn sm pri" data-act="oneOnOne" data-id="${e.id}">Attend</button>`;
  if(e.type==='family') return `<button class="btn sm acc" data-act="family" data-id="${e.id}">Go (2 hrs)</button>`;
  return `<button class="btn sm" data-act="evDone" data-id="${e.id}">Done</button>`; }

// ---------- CRM ----------
VIEWS.crm = ()=>{
  const st=['all','due',...PIPE.map(x=>x[0])];
  const counts=k=>k==='all'?S.prospects.length:k==='due'?S.prospects.filter(p=>p.next&&p.next.d<=S.date&&!['won','lost'].includes(p.stage)).length:S.prospects.filter(p=>p.stage===k).length;
  const vals=k=>S.prospects.filter(p=>p.stage===k).reduce((a,p)=>a+pipeValue(p),0);
  let list=S.prospects.filter(p=>(ui.crmStage==='all'||(ui.crmStage==='due'?(p.next&&p.next.d<=S.date&&!['won','lost'].includes(p.stage)):p.stage===ui.crmStage))&&(ui.crmInd==='all'||p.ind===ui.crmInd)&&(!ui.crmQ||(p.name+' '+(p.known.dm?p.dm.first+' '+p.dm.last:'')).toLowerCase().includes(ui.crmQ.toLowerCase())));
  list.sort((a,b)=>((a.next?.d||'9')<(b.next?.d||'9')?-1:1));
  const weighted=S.prospects.filter(p=>!['won','lost'].includes(p.stage)).reduce((a,p)=>a+pipeValue(p)*pipeProb(p),0);
  const sel=ui.crmSel&&P(ui.crmSel);
  return `<div class="vh"><div><h2>CRM & pipeline</h2><p class="muted">Weighted pipeline <b>${money(weighted)}</b> · coverage ${(weighted/Math.max(1,quota())).toFixed(1)}× monthly quota (a common rule of thumb is about 3×)</p></div>
  <div class="row"><button class="btn sm ${ui.crmMode==='list'?'pri':''}" data-act="crmMode" data-id="list">List</button><button class="btn sm ${ui.crmMode==='board'?'pri':''}" data-act="crmMode" data-id="board">Board</button><button class="btn sm" data-act="keypad">Dial pad</button></div></div>
  <div class="funnel">${st.map(k=>`<button class="${ui.crmStage===k?'on':''}" data-act="crmStage" data-id="${k}"><span class="num">${counts(k)}</span><small>${k==='all'?'All':k==='due'?'Due today':stageName(k)}${['meeting','proposal','qualified'].includes(k)?` · ${kmoney(vals(k))}`:''}</small></button>`).join('')}</div>
  ${ui.crmMode==='board'?kanban():`<div class="crm"><div><div class="row" style="margin-bottom:10px"><input id="crmQ" placeholder="Search companies or contacts" value="${esc(ui.crmQ)}" style="flex:1"><select id="crmInd"><option value="all">All industries</option>${Object.entries(INDUSTRIES).map(([k,v])=>`<option value="${k}" ${ui.crmInd===k?'selected':''}>${v.label}</option>`).join('')}</select></div>
  <div class="scroll"><table class="plist stack"><thead><tr><th>Company</th><th>Stage</th><th>Next action</th><th>Interest</th></tr></thead><tbody>${list.map(p=>`<tr data-act="selP" data-id="${p.id}" class="${ui.crmSel===p.id?'sel':''}"><td><b>${esc(p.name)}</b><br><small class="muted">${INDUSTRIES[p.ind].label} · ${p.city}</small></td><td>${stageChip(p.stage)}</td><td class="${p.next&&p.next.d<=S.date?'due':''}">${p.next?`${esc(p.next.t)}<br><small>${fmtDate(p.next.d)}</small>`:'<span class="muted">none</span>'}</td><td style="min-width:90px">${meter(p.interest)}</td></tr>`).join('')||'<tr><td colspan="4" class="muted">No prospects match.</td></tr>'}</tbody></table></div></div>
  <div>${sel?detail(sel):'<div class="card"><h3>Select a prospect</h3><p class="muted">Pick a company to research it, call, email, prepare a pitch or send a proposal. Unknown details fill in as you research and ask questions.</p></div>'}</div></div>`}`;
};
function kanban(){ const cols=['new','researched','contacted','connected','qualified','meeting','proposal','nurture','won'];
  return `<div class="kanban">${cols.map(k=>`<div class="kcol"><b>${stageName(k)}</b> <span class="muted">${S.prospects.filter(p=>p.stage===k).length}</span>${S.prospects.filter(p=>p.stage===k).map(p=>`<div class="kcard" data-act="openP" data-id="${p.id}"><b>${esc(p.name)}</b><br><span class="muted">${INDUSTRIES[p.ind].label} · ${kmoney(pipeValue(p))}</span>${p.next&&p.next.d<=S.date?'<br><span class="due">Due</span>':''}</div>`).join('')}</div>`).join('')}</div>`; }
function detail(p){
  const k=(t,v,known)=>`<div><b>${t}</b>${known?v:'<span class="unk">unknown</span>'}</div>`;
  const avail=PKGS.filter(x=>x.rank<=S.rank);
  const meetToday=S.cal.find(e=>e.pid===p.id&&e.type==='meeting'&&e.d===S.date&&!e.done);
  const openStages=!['won'].includes(p.stage);
  return `<div class="card"><div class="row" style="justify-content:space-between"><div class="row"><div class="ava">${esc(initials(p))}</div><div><h3 style="margin:0">${esc(p.name)}</h3><small class="muted">${INDUSTRIES[p.ind].label} · ${({S:'Small',M:'Mid-size',L:'Large',XL:'Regional'})[p.size]} · ${p.city} · Source: ${esc(p.source)}</small></div></div>${stageChip(p.stage)}</div>
  <div class="row" style="margin:12px 0">
   ${meetToday?`<button class="btn acc" data-act="meet" data-id="${meetToday.id}">Start meeting</button>`:''}
   ${p.stage==='won'?'':`<button class="btn pri" data-act="callMain" data-id="${p.id}">Call main line</button>`}
   ${p.known.direct&&p.stage!=='won'?`<button class="btn pri" data-act="callDirect" data-id="${p.id}">Call direct</button>`:''}
   <button class="btn" data-act="research" data-id="${p.id}" ${p.research>=2?'disabled':''}>Research${p.research?' deeper':''} (${researchTime()} min)</button>
   <button class="btn" data-act="compose" data-id="${p.id}">Email</button></div>
  <div class="grid2" style="gap:10px"><div><small class="muted">Main line</small><div><b>${p.phone}</b>${p.gk?` · ${p.research>=2||p.gkTries?`${esc(p.gk.name)} (${GKT[p.gk.type].label.toLowerCase()})`:'receptionist'}`:''}${p.gk.burned?' <span class="chip bad">remembers your lie</span>':''}</div><small class="muted">Direct line</small><div>${p.known.direct?'<b>'+p.direct+'</b>':'<span class="unk">unknown</span>'}</div></div>
  <div><div class="mtr"><span>Interest</span>${meter(p.interest)}<span>${Math.round(p.interest)}</span></div><div class="mtr"><span>Trust</span>${meter(p.trust,'gold')}<span>${Math.round(p.trust)}</span></div></div></div>
  <h3 style="margin-top:14px">What you know</h3>
  <div class="intel">
   ${k('Decision-maker',`${esc(p.dm.first)} ${esc(p.dm.last)}, ${esc(p.dm.title)}`,p.known.dm)}
   ${k('Buyer style',`${PERS[p.dm.pers].label}: ${PERS[p.dm.pers].desc}`,p.research>=2)}
   ${k('Research hook',`${esc(p.name)} ${esc(p.hook)}`,p.known.hook)}
   ${k('Need (confirmed)',NEEDS[p.need].label+(p.need2!==p.need?` · also ${NEEDS[p.need2].label.toLowerCase()}`:''),p.known.need)}
   ${!p.known.need&&p.research?`<div><b>Likely need (unconfirmed)</b>${NEEDS[p.need].label}? Ask to confirm.</div>`:''}
   ${k('Budget',p.known.dead?'<b style="color:var(--bad)">No budget this year</b>: disqualify or nurture':`${money(p.budget.min)}–${money(p.budget.max)} / yr`,p.known.budget)}
   ${!p.known.budget&&p.research>=2?`<div><b>Budget hint</b>${({S:'Small business: likely under $5K',M:'Mid-size: likely $3K–$12K',L:'Larger: possibly $8K+',XL:'Regional: $15K+ possible'})[p.size]}</div>`:''}
   ${k('Authority',p.partner?'Shares decisions with a partner':'Decides alone',p.known.authority)}
   ${k('Timeline',`Plans marketing in ${p.planMonth}`,p.known.timeline)}
   ${k('Current marketing',p.agency?'Uses an agency':'No agency',p.known.current)}
   ${k('Local connection',esc(p.connection),p.known.connection)}
   ${p.research>=2?`<div><b>Likely objection</b>${OBJ[p.objs[0]].name}</div>`:''}
  </div>
  ${p.prop?`<div class="card" style="background:var(--bg);margin-top:12px"><b>Proposal out:</b> ${esc(PK(p.prop.pkg).name)} at ${money(p.prop.price)}, sent ${fmtDate(p.prop.d)}. Decision expected around ${fmtDate(p.prop.decide)}.${p.prop.counter?` Their counter: <b>${money(p.prop.counter)}</b>.`:''}${p.prop.d<S.date?` <button class="btn sm pri" data-act="callFollow" data-id="${p.id}">Follow-up call</button>`:''}</div>`:''}
  ${openStages?`<h3 style="margin-top:14px">Prepare & propose</h3>
  <div class="row"><select id="pkgSel" style="flex:1">${avail.map(x=>`<option value="${x.id}" ${(p.prepPkg||p.prop?.pkg)===x.id?'selected':''}>${x.name}: ${money(x.price)}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:8px"><button class="btn" data-act="prep" data-id="${p.id}">Prep pitch (30 min)</button><label class="row" style="gap:6px">Discount <input id="discIn" type="number" min="0" max="30" value="0" style="width:80px">%</label><button class="btn acc" data-act="sendProp" data-id="${p.id}" ${['new','researched','contacted'].includes(p.stage)?'disabled title="Have a conversation first"':''}>Send proposal (20 min)</button></div>
  <div id="fitBox" class="muted" style="font-size:14px;margin-top:6px">${fitText(p,(p.prepPkg||p.prop?.pkg||avail[0].id))}</div>`:''}
  <h3 style="margin-top:14px">Next action</h3>
  <div class="row"><input type="date" id="nxD" value="${p.next?p.next.d:addWork(S.date,2)}"><input id="nxT" value="${esc(p.next?p.next.t:'Follow-up call')}" style="flex:1"><button class="btn" data-act="setNext" data-id="${p.id}">Save & add to calendar</button></div>
  <div class="row" style="margin-top:8px"><button class="btn sm" data-act="markNurture" data-id="${p.id}">Move to nurture</button><button class="btn sm" data-act="markLost" data-id="${p.id}">Mark lost</button></div>
  <h3 style="margin-top:14px">Notes</h3><textarea id="pNotes" data-id="${p.id}" placeholder="Your notes (saved automatically)">${esc(p.notes)}</textarea>
  <h3 style="margin-top:14px">Activity log</h3><div class="hist">${p.hist.map(h=>`<div><small class="muted">${fmtDate(h.d)} ${h.t}</small> ${esc(h.x)}</div>`).join('')||'<p class="muted">No activity yet.</p>'}</div></div>`;
}
function fitText(p,pkgId){ const k=PK(pkgId); if(!k) return ''; const cpm=k.price/k.imp*1000;
  const parts=[`Estimated ${k.imp.toLocaleString()} impressions · ${S.lessons.cpm?'CPM '+money(cpm):'CPM: complete the CPM lesson to see'}`];
  if(p.known.budget) parts.push(k.price<=p.budget.max?'Within their stated budget':'Above their stated budget');
  if(p.known.need) parts.push(k.tags.includes(p.need)?`Fits their need (${NEEDS[p.need].label.toLowerCase()})`:'Weak fit for their stated need');
  return parts.join(' · '); }
window.researchTime = ()=>Math.max(8,20-lvl('prospecting')*2);

// ---------- INBOX ----------
VIEWS.inbox = ()=>{
  const tags={all:'All',coach:'Coach',client:'Clients',company:'Company',crm:'CRM',family:'Family'};
  const list=S.emails.filter(e=>ui.mailF==='all'||e.tag===ui.mailF);
  const sel=S.emails.find(e=>e.id===ui.mailSel)||list[0];
  if(sel&&!sel.read){ sel.read=true; setTimeout(renderHUD,0); }
  return `<div class="vh"><h2>Inbox</h2><div class="row">${Object.entries(tags).map(([k,l])=>`<button class="btn sm ${ui.mailF===k?'pri':''}" data-act="mailF" data-id="${k}">${l}</button>`).join('')}<button class="btn sm acc" data-act="compose">Compose</button></div></div>
  <div class="mail"><div class="mlist">${list.map(e=>`<div class="mrow ${e.read?'':'unread'} ${sel&&sel.id===e.id?'sel':''}" data-act="mailSel" data-id="${e.id}">${esc(e.subj)}<small>${esc(e.from)} · ${esc(e.org||'')} · ${fmtDate(e.d)}</small></div>`).join('')||'<p class="muted" style="padding:14px">Empty.</p>'}</div>
  <div class="mbody">${sel?`<h3>${esc(sel.subj)}</h3><p class="from">From <b>${esc(sel.from)}</b>${sel.org?' · '+esc(sel.org):''} · ${fmtDate(sel.d)} ${sel.t||''}</p><div>${sel.body}</div>
  <div class="row" style="margin-top:14px">${(sel.actions||[]).filter(a=>!sel.used).map((a,i)=>`<button class="btn ${i===0?'pri':''}" data-act="mailAct" data-id="${sel.id}" data-i="${i}">${esc(a.l)}</button>`).join('')}${sel.pid&&P(sel.pid)?`<button class="btn" data-act="openP" data-id="${sel.pid}">Open in CRM</button><button class="btn" data-act="compose" data-id="${sel.pid}">Reply</button>`:''}</div>`:'<p class="muted">Select a message.</p>'}</div></div>`;
};

// ---------- CALENDAR ----------
VIEWS.calendar = ()=>{
  const base=ui.calM?pd(ui.calM+'-01'):pd(S.date.slice(0,7)+'-01'); const y=base.getFullYear(), m=base.getMonth();
  const first=new Date(y,m,1), start=new Date(y,m,1-first.getDay()); const cells=[];
  for(let i=0;i<42;i++){ const d=new Date(start); d.setDate(start.getDate()+i); cells.push(d); }
  const sel=ui.calSel||S.date; const evs=eventsOn(sel);
  const prevM=ds(new Date(y,m-1,1)).slice(0,7), nextM=ds(new Date(y,m+1,1)).slice(0,7);
  return `<div class="vh"><h2>${base.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h2><div class="row"><button class="btn sm" data-act="calM" data-id="${prevM}">Previous</button><button class="btn sm" data-act="calM" data-id="">Today</button><button class="btn sm" data-act="calM" data-id="${nextM}">Next</button></div></div>
  <div class="grid2"><div><div class="cal">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div class="dh">${d}</div>`).join('')}
  ${cells.map(d=>{ const k=ds(d); const e=eventsOn(k); return `<button class="${d.getMonth()!==m?'off':''} ${k===S.date?'today':''} ${k===sel?'sel':''}" data-act="calSel" data-id="${k}"><b>${d.getDate()}</b>${e.slice(0,3).map(x=>`<span class="ev ${x.type}">${esc(x.title)}</span>`).join('')}</button>`; }).join('')}</div></div>
  <div class="card"><h3>${fmtDate(sel,{weekday:'long',month:'long',day:'numeric'})}</h3>${evs.length?evs.map(e=>`<div class="today"><div class="item"><div><b>${fmtTime(e.time)}</b> ${esc(e.title)} ${e.done?'<span class="chip good">done</span>':''}${e.missed?'<span class="chip bad">missed</span>':''}</div>${!e.done?evButton(e):''}</div></div>`).join(''):'<p class="muted">No events.</p>'}
  <h3 style="margin-top:16px">Add appointment or reminder</h3>
  <div class="row"><input type="date" id="evD" value="${sel>=S.date?sel:S.date}"><select id="evT">${[540,600,660,720,780,840,900,960].map(t=>`<option value="${t}">${fmtTime(t)}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:8px"><select id="evP" style="flex:1"><option value="">No prospect (task)</option>${S.prospects.filter(p=>p.stage!=='lost').map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:8px"><input id="evTitle" placeholder="e.g. Call to review proposal" style="flex:1"><button class="btn pri" data-act="addEv">Add</button></div>
  <p class="sim">Scheduled calls appear in your agenda with a Call button. Meetings are booked from conversations; miss one and the prospect will remember.</p></div></div>`;
};

// ---------- CLIENTS ----------
VIEWS.portfolio = ()=>{
  const live=S.contracts.filter(c=>!c.done), past=S.contracts.filter(c=>c.done);
  const card=c=>{ const p=P(c.pid), k=PK(c.pkg); return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(p.name)}</h3><span class="chip ${c.kind==='new'?'':'good'}">${c.kind}</span></div>
  <p class="muted">${esc(k.name)}<br>${money(c.price)} · signed ${fmtDate(c.d)} · ends ${fmtDate(c.end)}</p>
  <div class="mtr"><span>Satisfaction</span>${meter(c.sat,c.sat<45?'acc':'')}<span>${Math.round(c.sat)}</span></div>${c.over?'<p class="sim">You overpromised during this sale. Expectations are inflated and satisfaction erodes faster.</p>':''}
  ${c.done?'':`<div class="row" style="margin-top:10px"><button class="btn sm pri" data-act="checkin" data-id="${c.id}">Check-in call</button><button class="btn sm" data-act="recap" data-id="${c.id}" ${c.lastRecap&&daysBetween(c.lastRecap,S.date)<10?'disabled':''}>Send results recap (10 min)</button><button class="btn sm" data-act="upsell" data-id="${c.id}">Upsell call</button>${c.renewOpen&&!c.renewed?`<button class="btn sm acc" data-act="callRenew" data-id="${c.id}">Renewal call</button>`:''}</div>`}</div>`; };
  const book=live.reduce((a,c)=>a+c.price,0);
  return `<div class="vh"><div><h2>Client portfolio</h2><p class="muted">${live.length} active accounts · ${money(book)} under contract · avg satisfaction ${live.length?Math.round(live.reduce((a,c)=>a+c.sat,0)/live.length):'–'}</p></div></div>
  ${live.length?`<div class="grid2">${live.map(card).join('')}</div>`:'<div class="card"><h3>No clients yet</h3><p class="muted">Close your first deal and it will appear here. Keeping clients happy drives renewals, upsells and referrals: the fastest road to $1M in annual sales.</p></div>'}
  ${past.length?`<h3 style="margin-top:22px">Completed contracts</h3><div class="scroll"><table class="stack"><thead><tr><th>Client</th><th>Package</th><th>Value</th><th>Outcome</th></tr></thead><tbody>${past.map(c=>`<tr><td>${esc(P(c.pid).name)}</td><td>${esc(PK(c.pkg).name)}</td><td>${money(c.price)}</td><td>${c.renewed?'Renewed / upgraded':'Expired'}</td></tr>`).join('')}</tbody></table></div>`:''}`;
};

// ---------- PERFORMANCE ----------
VIEWS.stats = ()=>{
  const s=S.stats; const fun=[['Dials',s.dials||0],['Decision-maker conversations',s.dmConvos||0],['Meetings booked',s.meetings||0],['Proposals sent',s.proposals||0],['Deals closed',s.closes||0]]; const fm=Math.max(1,fun[0][1]);
  const pipe=PIPE.filter(x=>!['won','lost'].includes(x[0])).map(([k,l,pr])=>[l,S.prospects.filter(p=>p.stage===k).reduce((a,p)=>a+pipeValue(p),0)]); const pm=Math.max(1,...pipe.map(x=>x[1]));
  const sk=Object.keys(SKILLS);
  const revs=S.reviews.slice(0,20); const stageAvg={}; revs.forEach(r=>r.notes.forEach(n=>{ const k=STAGE_NAME[n.s]; (stageAvg[k]=stageAvg[k]||[]).push(GRADE_PTS[n.g]); }));
  return `<div class="vh"><div><h2>${S.months.length?`You’ve hit ${pct(S.months.reduce((a,m)=>a+m.att,0)/S.months.length)} of quota on average`:'Your first month is in progress'}</h2><p class="muted">Monthly sales vs. quota, funnel conversion and call-quality trends</p></div></div>
  <div class="card"><h3>Monthly sales vs. quota</h3><svg class="chart" data-chart="months" height="240"></svg></div>
  <div class="grid2" style="margin-top:16px"><div class="card"><h3>Activity funnel</h3><div class="bars">${fun.map(([l,v],i)=>`<div class="r"><span>${l}</span><i style="width:${v/fm*100}%;${i===4?'background:var(--acc)':''}"></i><b>${v}${i?` <small class="muted">${fun[i-1][1]?pct(v/fun[i-1][1]):''}</small>`:''}</b></div>`).join('')}</div><p class="sim">Conversion between steps shows where you leak. Low dial→conversation? Work gatekeepers and voicemail. Low proposal→close? Work discovery and objections.</p></div>
  <div class="card"><h3>Pipeline value by stage</h3><div class="bars">${pipe.map(([l,v])=>`<div class="r"><span>${l}</span><i style="width:${v/pm*100}%"></i><b>${kmoney(v)}</b></div>`).join('')}</div></div>
  <div class="card"><h3>Call quality by stage (last 20 calls)</h3>${Object.keys(stageAvg).length?`<div class="bars">${Object.entries(stageAvg).map(([k,a])=>{ const v=a.reduce((x,y)=>x+y,0)/a.length; return `<div class="r"><span>${k}</span><i style="width:${v/4*100}%;background:${v<2?'var(--bad)':v<3?'var(--warn)':'var(--turfl)'}"></i><b>${v>=3.5?'A':v>=2.8?'B':v>=2?'C':'D'} <small class="muted">${v.toFixed(1)}</small></b></div>`; }).join('')}</div>`:'<p class="muted">Make some calls to see your grades.</p>'}</div>
  <div class="card"><h3>Cumulative earnings vs. $200K pace</h3><svg class="chart" data-chart="earn" height="220"></svg></div></div>`;
};
function drawChart(svg){ const W=svg.clientWidth||600, H=+svg.getAttribute('height'); const type=svg.dataset.chart; const css=getComputedStyle(document.body); const ink=css.color;
  let h=''; const L=52,R=12,T=14,B=30; const iw=W-L-R, ih=H-T-B;
  if(type==='months'){ const data=[...S.months.slice(-11).map(m=>({l:pd(m.key+'-01').toLocaleDateString('en-US',{month:'short'}),v:m.sales,q:m.quota})),{l:'Now',v:S.cur.sales,q:quota(),cur:1}];
    const mx=Math.max(...data.map(d=>Math.max(d.v,d.q)),1)*1.1; const bw=iw/data.length;
    for(let i=0;i<=4;i++){ const y=T+ih-ih*i/4; h+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${kmoney(mx*i/4)}</text>`; }
    data.forEach((d,i)=>{ const x=L+i*bw, bh=d.v/mx*ih, qy=T+ih-d.q/mx*ih; h+=`<rect x="${x+bw*.18}" y="${T+ih-bh}" width="${bw*.64}" height="${bh}" rx="3" fill="${d.v>=d.q?'#16804f':d.cur?'#ffc83d':'#ff5a1f'}"/><line x1="${x+bw*.08}" x2="${x+bw*.92}" y1="${qy}" y2="${qy}" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/><text x="${x+bw/2}" y="${H-10}" text-anchor="middle" font-size="12" fill="currentColor">${d.l}</text>`; });
    h+=`<text x="${W-R}" y="${T+2}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">Dashed line: quota. Green: quota hit.</text>`;
  } else { const pts=[{x:0,v:0}]; let cum=0; const yr=S.months.filter(m=>m.key.startsWith(String(S.year))); yr.forEach(m=>{ cum+=m.gross; pts.push({x:+m.key.slice(5),v:cum}); });
    const mx=Math.max(200000,cum*1.1); const X=m=>L+m/12*iw, Y=v=>T+ih-v/mx*ih;
    for(let i=0;i<=4;i++){ const v=mx*i/4; h+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${kmoney(v)}</text>`; }
    h+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(12)}" y2="${Y(200000)}" stroke="#ffc83d" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${X(12)-4}" y="${Y(200000)-6}" text-anchor="end" font-size="12" fill="currentColor">$200K pace</text>`;
    h+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(12)}" y2="${Y(S.settings.draw)}" stroke="currentColor" opacity=".4" stroke-dasharray="3 3"/><text x="${X(12)-4}" y="${Y(S.settings.draw)-6}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">Draw floor</text>`;
    h+=`<polyline points="${pts.map(p=>X(p.x)+','+Y(p.v)).join(' ')}" fill="none" stroke="#16804f" stroke-width="3"/>${pts.map(p=>`<circle cx="${X(p.x)}" cy="${Y(p.v)}" r="4" fill="#16804f"/>`).join('')}`;
    ['J','F','M','A','M','J','J','A','S','O','N','D'].forEach((l,i)=>h+=`<text x="${X(i+1)}" y="${H-10}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${l}</text>`);
  }
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.innerHTML=h; }

// ---------- COMP ----------
VIEWS.comp = ()=>{
  const st=S.settings, c=compYTD(), pr=projectAnnual();
  const next=MILESTONES.find(m=>S.ytd.sales<m[0]);
  return `<div class="vh"><div><h2>${next?`${kmoney(next[0]-S.ytd.sales)} more in sales to reach the ${kmoney(next[1])} level`:'You hit the $1M sales / $200K milestone'}</h2><p class="muted">${money(st.draw)} draw against ${pct(st.rate)} commission · ${modeName()}</p></div></div>
  <div class="kpis" style="margin-top:0">${[['Sales YTD',kmoney(S.ytd.sales)],['Commission earned YTD',kmoney(c.commEarned)],['Draw paid YTD',kmoney(c.draw)],['Additional commission paid',kmoney(c.extra)],['Bonuses & spiffs',kmoney(c.bonus)],['Projected annual comp',kmoney(pr.comp)]].map(([l,v])=>`<div class="kpi"><small>${l}</small><div class="num">${v}</div></div>`).join('')}</div>
  <div class="grid2" style="margin-top:16px"><div class="card"><h3>Annual milestones</h3><div class="ladder">${MILESTONES.map(([s,cp])=>`<div class="step"><b>${kmoney(s)} sales</b>${meter(S.ytd.sales/s*100,S.ytd.sales>=s?'':'acc')}<span>${kmoney(cp)} comp</span></div>`).join('')}</div>
  <p class="sim">Formula: annual comp = the greater of your draw or ${pct(st.rate)} × annual sales. ${st.mode==='nonrec'?'Non-recoverable: if commission falls short of the draw, you keep the draw and owe nothing back.':st.mode==='rec'?`Recoverable: shortfalls carry forward and must be earned back before extra commission pays. Current carried deficit: ${money(S.deficit)}.`:'Settled monthly: each month you get the greater of the monthly draw or that month’s commission, with no carry-over.'}</p></div>
  <div class="card"><h3>Household budget (rough estimate)</h3><p>Monthly expenses: <b>${money(st.expenses)}</b> · Estimated tax rate: ${pct(st.tax)}</p><p>Take-home on the draw alone: about <b>${money(st.draw/12*(1-st.tax))}</b>/month.</p><p>Savings balance: <b style="color:${S.savings<0?'var(--bad)':'var(--good)'}">${money(S.savings)}</b></p><p class="sim">Simplified, illustrative math for motivation only: a flat tax estimate, not tax advice. Adjust expenses in Settings.</p></div></div>
  <div class="card" style="margin-top:16px"><h3>Pay history</h3>${S.months.length?`<div class="scroll"><table class="stack"><thead><tr><th>Month</th><th>Sales</th><th>Quota</th><th>Draw</th><th>Extra commission</th><th>Bonus</th><th>Override</th><th>Gross</th></tr></thead><tbody>${S.months.slice().reverse().map(m=>`<tr><td>${pd(m.key+'-01').toLocaleDateString('en-US',{month:'short',year:'numeric'})}</td><td>${money(m.sales)} <small class="muted">${pct(m.att)}</small></td><td>${money(m.quota)}</td><td>${money(m.draw)}</td><td>${money(m.extra)}</td><td>${money(m.bonus)}</td><td>${money(m.ovr)}</td><td><b>${money(m.gross)}</b></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Your first paycheck posts at the end of the month.</p>'}
  <p class="sim">Simulated: draw shown as one monthly payment; bonuses (${st.bonus?'$500 at 100% of quota, $1,000 at 125%, plus assignment spiffs':'turned off'}) and manager overrides are game assumptions, not a real company plan.</p></div>`;
};

// ---------- LEADERBOARD ----------
VIEWS.board = ()=>{ const m=ui.board==='m'; const rows=[...S.reps.map(r=>({n:r.name,v:m?r.m:r.y})),{n:me()+' (you)',v:m?S.cur.sales:S.ytd.sales,me:1}].sort((a,b)=>b.v-a.v); const mx=Math.max(1,rows[0].v); const place=rows.findIndex(r=>r.me)+1;
  return `<div class="vh"><div><h2>You’re #${place} of ${rows.length} ${m?'this month':'this year'}</h2><p class="muted">Competing reps are fictional characters.</p></div><div class="row"><button class="btn sm ${m?'pri':''}" data-act="board" data-id="m">This month</button><button class="btn sm ${!m?'pri':''}" data-act="board" data-id="y">Year to date</button></div></div>
  <div class="card bars">${rows.map((r,i)=>`<div class="r" style="grid-template-columns:minmax(0,170px) minmax(0,1fr) 90px"><span style="${r.me?'font-weight:800;color:var(--acc2)':''}">${i+1}. ${esc(r.n)}</span><i style="width:${r.v/mx*100}%;${r.me?'background:var(--acc)':''}"></i><b>${kmoney(r.v)}</b></div>`).join('')}</div>`; };

// ---------- COACH ----------
VIEWS.coach = ()=>{ const a=S.asg.i<ASSIGN.length?asg():null;
  return `<div class="vh"><div><h2>${COACH.name}</h2><p class="muted">${COACH.title}. Listens to your calls, grades every move and hands out tougher assignments as you improve.</p></div><button class="btn pri" data-act="askFrank">Ask Frank for advice (10 min)</button></div>
  <div class="grid2"><div class="card"><h3>Current assignment</h3>${a?`<p><b>${a.t}</b>: ${a.d}</p>${meter(asgProg()*100,'acc')}<p class="muted">${Math.round(asgProg()*100)}% · reward: ${SKILLS[a.sk].n} XP${a.cash&&S.settings.bonus?` and a ${money(a.cash)} spiff (simulated)`:''}</p>`:'<p>All assignments complete. You run your own book.</p>'}
  <h3 style="margin-top:14px">Completed</h3>${(S.asg.done||[]).length?`<ul>${S.asg.done.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<p class="muted">None yet.</p>'}</div>
  <div class="card"><h3>Standing</h3><p>Rank: <b>${rank().n}</b>${PROMO[S.rank+1]?`<br><span class="muted">Next promotion (${RANKS[S.rank+1].n}): ${PROMO[S.rank+1].why}</span>`:''}</p><p>Integrity flags: <b>${S.stats.lies||0}</b> · Client complaints: <b>${S.stats.complaints||0}</b>/3</p><p>${S.pip?'<span class="chip bad">Performance improvement plan: hit 70% this month</span>':S.warn?'<span class="chip warn">Warning on file</span>':S.monthsWorked<3?`<span class="chip">Ramp period: month ${S.monthsWorked+1} of 3</span>`:'<span class="chip good">In good standing</span>'}</p>
  <p class="sim">Simulated policy: after a 3-month ramp, two months under 50% of quota put you on a plan; under 70% while on the plan ends your job. Three integrity complaints also end it.</p></div></div>
  <h3 style="margin-top:20px">Call reviews</h3>${S.reviews.length?S.reviews.map(r=>`<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between;cursor:pointer" data-act="revOpen" data-id="${r.id}"><div><span class="gl">${r.letter}</span> <b>${esc(r.biz)}</b> <span class="muted">· ${fmtDate(r.d)} · ${esc(r.outcome)} · ${PERS[r.pers].label.toLowerCase()}</span>${r.integrity?' <span class="chip bad">integrity</span>':''}</div><span class="muted">${ui.revOpen===r.id?'Hide':'Details'}</span></div>
  ${ui.revOpen===r.id?r.notes.map(n=>`<div class="cnote ${n.g}" style="margin-top:6px"><span class="gl">${n.g}</span><b>${STAGE_NAME[n.s]}</b>: ${esc(n.fb)}</div>`).join(''):`<p class="muted" style="margin:6px 0 0">Frank: “${esc(r.tip)}”</p>`}</div>`).join(''):'<p class="muted">No calls reviewed yet.</p>'}`; };

// ---------- SKILLS ----------
VIEWS.skills = ()=>`<div class="vh"><div><h2>Skills & achievements</h2><p class="muted">Skills level up from well-graded moves in each part of the call, lessons and assignments.</p></div></div>
  <div class="grid2">${Object.entries(SKILLS).map(([k,v])=>`<div class="card"><div class="row" style="justify-content:space-between"><b>${v.n}</b><span class="num" style="font-size:24px">Lv ${lvl(k)}</span></div>${meter(lvlProg(k)*100)}<small class="muted">${v.fx}</small></div>`).join('')}</div>
  <h3 style="margin-top:22px">Achievements (${Object.keys(S.ach).length}/${ACH.length})</h3><div class="ach">${ACH.map(a=>`<div class="${S.ach[a.id]?'on':''}"><b>${a.t}</b><br><small>${a.d}</small>${S.ach[a.id]?`<br><small class="muted">${fmtDate(S.ach[a.id])}</small>`:''}</div>`).join('')}</div>`;

// ---------- PLAYBOOK ----------
VIEWS.playbook = ()=>`<div class="vh"><div><h2>The Playbook</h2><p class="muted">Each lesson takes 30 minutes of game time and ends with a short quiz. Passing grants skill XP; some lessons unlock better options in calls. Lessons separate <b>industry knowledge</b> from <b>simulated game assumptions</b>.</p></div><span class="chip">${Object.keys(S.lessons).length}/${LESSONS.length} complete</span></div>
  <div class="grid2">${LESSONS.map(l=>`<div class="lesson"><div class="row" style="justify-content:space-between"><b>${l.t}</b>${S.lessons[l.id]?'<span class="chip good">passed</span>':''}</div><small class="muted">Builds ${SKILLS[l.sk].n}</small><button class="btn sm ${S.lessons[l.id]?'':'pri'}" data-act="lesson" data-id="${l.id}">${S.lessons[l.id]?'Review (free)':'Study (30 min)'}</button></div>`).join('')}</div>
  <div class="card" style="margin-top:18px"><h3>Rate card (simulated)</h3><div class="scroll"><table class="stack"><thead><tr><th>Package</th><th>Price</th><th>Est. impressions</th><th>CPM</th><th>Unlocks at</th></tr></thead><tbody>${PKGS.map(k=>`<tr><td>${k.name}<br><small class="muted">${k.circ}</small></td><td>${money(k.price)}</td><td>${k.imp.toLocaleString()}</td><td>${S.lessons.cpm?money(k.price/k.imp*1000):'<span class="muted">study CPM</span>'}</td><td>${RANKS[k.rank].n}</td></tr>`).join('')}</tbody></table></div><p class="sim">Fictional catalog. Print impressions assume copies × issues × 2 readers per copy, an assumption you should always disclose. Learn your real company’s rate card and verified distribution.</p></div>`;

// ---------- SETTINGS ----------
VIEWS.settings = ()=>{ const st=S.settings; return `<div class="vh"><h2>Settings & saves</h2></div>
  <div class="grid2"><div class="card"><h3>Compensation (adjustable)</h3>
  <label for="sDraw">Annual draw ($)</label><input id="sDraw" type="number" value="${st.draw}" style="width:100%">
  <label for="sRate">Commission rate (%)</label><input id="sRate" type="number" value="${Math.round(st.rate*100)}" style="width:100%">
  <label for="sMode">Draw mode</label><select id="sMode" style="width:100%"><option value="nonrec" ${st.mode==='nonrec'?'selected':''}>Non-recoverable, annual true-up (default)</option><option value="rec" ${st.mode==='rec'?'selected':''}>Recoverable: shortfalls carry forward</option><option value="monthly" ${st.mode==='monthly'?'selected':''}>Non-recoverable, settled monthly</option></select>
  <label for="sBonus" class="row" style="margin-top:10px"><input id="sBonus" type="checkbox" ${st.bonus?'checked':''} style="min-height:auto"> Simulated quota bonuses and spiffs</label>
  <label for="sExp">Household monthly expenses ($)</label><input id="sExp" type="number" value="${st.expenses}" style="width:100%">
  <div class="row" style="margin-top:12px"><button class="btn pri" data-act="saveSettings">Apply</button></div></div>
  <div class="card"><h3>Game</h3><label for="sName">Your name</label><input id="sName" value="${esc(st.name)}" style="width:100%"><label for="sCo">Employer name shown in game</label><input id="sCo" value="${esc(st.co)}" style="width:100%">
  <label for="sDiff">Difficulty</label><select id="sDiff" style="width:100%">${Object.entries(DIFF).map(([k,v])=>`<option value="${k}" ${st.diff===k?'selected':''}>${v.label}</option>`).join('')}</select>
  <label for="sHints" class="row" style="margin-top:10px"><input id="sHints" type="checkbox" ${st.hints?'checked':''} style="min-height:auto"> Live coaching during calls (grades shown after each move)</label>
  <h3 style="margin-top:16px">Save slots</h3>${[0,1,2].map(i=>{ const inf=slotInfo(i); return `<div class="slot" style="border-color:var(--line)"><span>Slot ${i+1}: ${inf?`${esc(inf.name)} · ${fmtDate(inf.date)} · ${inf.rank}`:'<span class="muted">empty</span>'}</span><span class="row" style="gap:6px"><button class="btn sm" data-act="saveSlot" data-id="${i}">Save</button>${inf?`<button class="btn sm" data-act="loadSlot" data-id="${i}">Load</button>`:''}</span></div>`; }).join('')}
  <p class="muted" style="font-size:14px">The game autosaves at the end of each day and after each call to your current slot (${(S.slot??0)+1}) in this browser.</p>
  <h3 style="margin-top:16px">Save code</h3><p class="muted" style="font-size:14px">Copy this code to keep your career somewhere safe or move it to another device.</p><div class="row"><button class="btn" data-act="copyCode">Copy save code</button><button class="btn" data-act="quit">Back to title</button></div></div></div>
  <div class="card" style="margin-top:16px"><h3>About this simulation</h3><p>An unofficial, fan-made training game. “${esc(st.co)}” appears only as the player’s employer name. The game does not depict that company’s actual products, prices, policies, clients or employees. All businesses, people, schools, publications, prices, quotas, bonuses and policies are fictional or simulated; any resemblance to real businesses is coincidental. Lessons mark general <b>industry knowledge</b> separately from <b>simulated assumptions</b>. Verify real policies with your manager.</p></div>`; };

// ---------- PHONE ----------
window.openPhone = ()=>{ $('phone').classList.remove('hidden'); renderPhone(); };
window.renderPhone = ()=>{ if(!C) return; const p=C.p; const el=$('phone');
  const showPkg=!C.ended&&C.stage==='pitch';
  if(showPkg&&!C.pkg) C.pkg=p.prepPkg||'h_prog';
  if(!C.ended) C.opts=ST[C.stage]?ST[C.stage]():[];
  const dur=Math.max(0,C.turns*3.5);
  const hints=S.settings.hints;
  const known=[ p.known.need?`Need: ${NEEDS[p.need].label}`:null, p.known.budget?(p.known.dead?'Budget: none this year':`Budget: ${money(p.budget.min)}–${money(p.budget.max)}`):null, p.known.authority?(p.partner?'Has a partner':'Decides alone'):null, p.known.timeline?`Plans in ${p.planMonth}`:null, p.known.hook?`Hook: ${p.hook}`:null ].filter(Boolean);
  el.innerHTML=`<div class="callwrap"><section class="device"><header><div class="ava">${esc(initials(p))}</div><div><div class="num">${C.flags.connected||C.mode==='meeting'?esc(p.dm.first+' '+p.dm.last):esc(p.name)}</div><small style="opacity:.8">${C.flags.connected||C.mode==='meeting'?esc(p.dm.title+' · '+p.name):p.phone} · ${C.ended?'Call ended':STAGE_NAME[C.stage]||''}</small></div><span class="timer">${String(Math.floor(dur)).padStart(2,'0')}:${String(Math.round((dur%1)*60)).padStart(2,'0')}</span></header>
  <div class="clog" id="clog">${C.log.map(l=>`<div class="bub ${l.w}">${esc(l.t)}</div>`).join('')}</div>
  ${C.ended?reviewCard():`${showPkg?`<div style="padding:8px 12px;border-top:1px solid var(--line)"><label for="cPkg">Package to recommend</label><select id="cPkg" style="width:100%">${PKGS.filter(k=>k.rank<=S.rank).map(k=>`<option value="${k.id}" ${C.pkg===k.id?'selected':''}>${k.name}: ${money(k.price)}</option>`).join('')}</select></div>`:''}
  <div class="copts">${C.opts.map((o,i)=>`<button data-act="say" data-id="${i}">${esc(o.t)}</button>`).join('')}</div>
  <form class="free" id="freeForm"><input id="freeIn" placeholder="Or type your own response…" autocomplete="off" aria-label="Type your own response"><button class="btn pri" type="submit">Say it</button></form>`}</section>
  <aside class="side"><div><h3>${esc(p.name)}</h3><small class="muted">${INDUSTRIES[p.ind].label}${p.research>=2||C.flags.connected?` · ${PERS[p.dm.pers].label}`:''}</small></div>
  <div><div class="mtr"><span>Interest</span>${meter(C.interest)}<span>${Math.round(C.interest)}</span></div><div class="mtr"><span>Trust</span>${meter(C.trust,'gold')}<span>${Math.round(C.trust)}</span></div><div class="mtr"><span>Patience</span>${meter(C.patience/ (PERS[p.dm.pers].pat+4)*100,'acc')}<span>${Math.max(0,Math.round(C.patience))}</span></div></div>
  <div><b>What you know</b>${known.length?`<ul style="margin:4px 0;padding-left:18px;font-size:14px">${known.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`:'<p class="muted" style="font-size:14px">Nothing confirmed yet. Ask questions.</p>'}${C.stage==='disc'?`<small class="muted">Qualifying: ${['need','budget','authority','timeline'].map(x=>C.asked.includes(x)?'✓ '+x:'○ '+x).join(' · ')}</small>`:''}</div>
  <div><b>Coach in your ear</b>${hints?(C.coach.slice(0,4).map(n=>`<div class="cnote ${n.g}" style="margin-top:6px"><span class="gl">${n.g}</span>${esc(n.fb)}</div>`).join('')||'<p class="muted" style="font-size:14px">Frank is listening. Grades: A best practice · B solid · C weak · D damaging · X integrity problem.</p>'):'<p class="muted" style="font-size:14px">Live coaching is off. You’ll get the full review after the call.</p>'}</div>
  ${C.stage==='pitch'&&!C.ended?`<div class="muted" style="font-size:14px">${fitText(p,C.pkg)}</div>`:''}</aside></div>`;
  const lg=$('clog'); if(lg) lg.scrollTop=lg.scrollHeight;
  const f=$('freeForm'); if(f) f.onsubmit=e=>{ e.preventDefault(); const v=$('freeIn').value; if(v.trim()) freeSubmit(v); };
  const sp=$('cPkg'); if(sp) sp.onchange=()=>{ C.pkg=sp.value; renderPhone(); };
  renderHUD();
};
function reviewCard(){ const r=C.review; const won=C.outcome==='won'||C.outcome==='renewed';
  return `<div class="review" style="border-top:1px solid var(--line)"><div class="row" style="justify-content:space-between"><div><small class="muted">Outcome</small><h3 style="margin:0;color:${won?'var(--good)':'inherit'}">${esc(r?r.outcome:'Call ended')}</h3></div>${r?`<div style="text-align:right"><small class="muted">Frank’s grade</small><div class="big">${r.letter}</div></div>`:''}</div>
  ${r?r.notes.map(n=>`<div class="cnote ${n.g}" style="margin-top:6px"><span class="gl">${n.g}</span><b>${STAGE_NAME[n.s]}</b>: ${esc(n.fb)}</div>`).join(''):''}
  ${r&&r.integrity?'<p class="sim">Integrity note: dishonest moves can feel like they work on the call. The cost shows up later as burned gatekeepers, distrustful buyers, unhappy clients and complaints.</p>':''}
  ${C.flags.promisedEmail?`<p><b>You promised an email.</b> Send it now to keep your word.</p>`:''}
  <div class="row" style="margin-top:12px">${C.flags.promisedEmail?`<button class="btn acc" data-act="hangCompose" data-id="${C.p.id}">Send the email</button>`:''}<button class="btn pri" data-act="hangup">Back to the office</button></div></div>`; }

// ---------- modals: briefing, review, lessons, compose ----------
window.showBriefing = ()=>{ if(S.pendingReview){ showReview(); return; } if(S.briefSeen===S.date) return; S.briefSeen=S.date;
  const evs=eventsOn(S.date), unread=S.emails.filter(e=>!e.read).length, due=S.prospects.filter(p=>p.next&&p.next.d<=S.date&&!['won','lost'].includes(p.stage)).length;
  showModal(`<h2>${fmtDate(S.date,{weekday:'long',month:'long',day:'numeric'})}</h2><p class="muted">${SEASON[monthIdx()].l} · Economy: ${econ().n}</p>
  <div class="kpis"><div class="kpi"><small>Unread email</small><div class="num">${unread}</div></div><div class="kpi"><small>Follow-ups due</small><div class="num">${due}</div></div><div class="kpi"><small>Appointments</small><div class="num">${evs.length}</div></div><div class="kpi"><small>Month to date</small><div class="num">${kmoney(S.cur.sales)}</div></div></div>
  ${evs.length?`<h3 style="margin-top:14px">Today</h3><ul>${evs.map(e=>`<li><b>${fmtTime(e.time)}</b> ${esc(e.title)}</li>`).join('')}</ul>`:''}
  <p class="sim" style="border-color:var(--turfl)">Frank’s tip: ${pick(TIPS)}</p>`,{closeLabel:'Start the day'}); };
window.showReview = ()=>{ const r=S.pendingReview; S.pendingReview=null; const m=r.rec;
  const comments=m.att>=1.25?'Outstanding month. You’re setting the pace for the floor.':m.att>=1?'Quota made. That’s the job: now do it again.':m.att>=.75?'Close, but close doesn’t pay the bills. Look at your funnel: where are deals leaking?':m.att>=.5?'Below expectations. More dials, better discovery, and follow up on every proposal.':'This is a problem. I need to see activity and pipeline, fast.';
  showModal(`<h2>Monthly performance review</h2><p class="muted">${pd(m.key+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric'})} · with ${COACH.name}</p>
  <div class="kpis"><div class="kpi"><small>Sales</small><div class="num">${kmoney(m.sales)}</div></div><div class="kpi"><small>Quota attainment</small><div class="num" style="color:${m.att>=1?'var(--good)':m.att<.5?'var(--bad)':'inherit'}">${pct(m.att)}</div></div><div class="kpi"><small>Leaderboard</small><div class="num">#${m.place}</div></div><div class="kpi"><small>Gross pay</small><div class="num">${kmoney(m.gross)}</div></div></div>
  <p style="margin-top:12px">Draw ${money(m.draw)} + additional commission ${money(m.extra)} + bonus ${money(m.bonus)}${m.ovr?` + override ${money(m.ovr)}`:''}.</p>
  <p><b>Frank:</b> “${comments}”</p>${r.msgs.map(x=>`<p>${x}</p>`).join('')}${r.yearMsg||''}`,{closeLabel:'Back to work'}); };
window.renderOver = ()=>{ $('phone').classList.add('hidden'); showModal(`<h2>Career over</h2><p>${esc(S.overWhy)}</p><p>You reached <b>${rank().n}</b> with <b>${money(S.life.sales)}</b> in career sales and ${money(S.life.comp)} in earnings.</p><p class="sim">What would change the outcome: more consistent daily activity, tighter discovery, honest objection handling, and following up on every proposal. Load a save or start a new career and try again.</p>`,{noClose:true}); $('modal').querySelector('.mbox').insertAdjacentHTML('beforeend','<div class="acts"><button class="btn pri" data-act="quit">Back to title</button></div>'); };

function lessonModal(id){ const l=LESSONS.find(x=>x.id===id); const done=S.lessons[id];
  if(!done&&!useTime(30)) return;
  showModal(`<h2>${l.t}</h2>${l.body}<h3 style="margin-top:16px">Quiz</h3>${l.quiz.map((q,i)=>`<div class="radios" style="margin-bottom:10px"><b>${i+1}. ${q.q}</b>${q.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${o}</label>`).join('')}</div>`).join('')}<div id="qRes"></div>`,{acts:`<button class="btn acc" data-act="quizSubmit" data-id="${id}">Submit answers</button>`});
  renderHUD(); }

function composeModal(pid){ const list=S.prospects.filter(p=>p.stage!=='lost'); const p=pid?P(pid):null;
  showModal(`<h2>Compose email</h2><label for="emTo">To</label><select id="emTo" style="width:100%">${list.map(x=>`<option value="${x.id}" ${p&&p.id===x.id?'selected':''}>${esc(x.known.dm?x.dm.first+' '+x.dm.last+', ':'')}${esc(x.name)}</option>`).join('')}</select>
  <label for="emType" style="display:block;margin-top:10px">Purpose</label><select id="emType" style="width:100%"><option value="intro">Introduction (cold)</option><option value="follow">Follow-up / proposal recap</option><option value="thanks">Thank-you after a meeting or deal</option></select>
  <div id="emParts"></div>`,{acts:`<button class="btn acc" data-act="sendEmail">Send (10 min)</button>`});
  const upd=()=>{ const t=$('emType').value, x=P($('emTo').value); $('emParts').innerHTML=emailParts(t,x); };
  $('emType').onchange=upd; $('emTo').onchange=upd;
  if(p&&(p.stage==='proposal'||p.stage==='meeting'||p.stage==='qualified')) $('emType').value='follow'; if(p&&p.stage==='won') $('emType').value='thanks'; upd(); }
function emailParts(t,p){ const dm=p.known.dm?p.dm.first:'there'; const hook=p.known.hook?`I noticed ${p.name} ${p.hook}.`:`I work with ${INDUSTRIES[p.ind].label.toLowerCase()} businesses around ${p.city}.`;
  const S1={ intro:[['A',`Idea for ${p.name} + local families`],['C','Advertising opportunity'],['X','RE: Our conversation']], follow:[['A',`Cost-per-game breakdown for ${p.name}`],['C','Following up'],['X','FINAL NOTICE: spots closing']], thanks:[['A',`Thank you, ${dm}: next steps`],['C','Thanks'],['C','Invoice attached']] }[t];
  const B1={ intro:[['A',`Hi ${dm}, ${hook} Local businesses use the ${PUB.conf} game programs and team sites to reach parents and families in ${p.city}. I’m not sure it’s a fit for you, which is why I’d like to ask a couple of questions first.`],['C','Dear Business Owner, our company offers a wide range of advertising solutions including print, digital, and bundled packages at competitive rates. Please see the attached brochure.'],['D','We have quarter pages, half pages, full pages, back covers, yearbooks, banners, social media, newsletters, bundles, platinum packages and presenting partnerships, all with full color and glossy paper, and our readers love them…']],
    follow:[['A',`Hi ${dm}, as promised, here’s a one-page breakdown: the cost per home game and how we’d track response with a QR code to a landing page, so you’ll know what it produced.`],['C',`Hi ${dm}, just checking in to see if you had a chance to look at what I sent.`],['D','I’ve called you several times and haven’t heard back. I really need an answer on this.']],
    thanks:[['A',`Hi ${dm}, thanks for your time. Here’s a recap of what we agreed, the artwork deadline, and how I’ll report results during the season.`],['C','Thanks again!'],['C','Please find the invoice attached.']] }[t];
  const C1={ intro:[['A','Would Tuesday at 10 or Wednesday at 2 work for a 10-minute call?'],['C','Let me know if you’re interested.'],['X','Call me ASAP, spots are almost gone!']], follow:[['A',`Could we take 10 minutes ${fmtDate(addWork(S.date,2),{weekday:'long'})} at 10 to go through it?`],['C','Let me know what you think.'],['X','If I don’t hear back today, I’ll have to release your spot.']], thanks:[['A','I’ll check in after the first game with an early read.'],['C','Talk soon.'],['C','Let me know if you need anything.']] }[t];
  const grp=(n,arr,label)=>`<h3 style="margin-top:14px;font-size:18px">${label}</h3><div class="radios">${shuffle(arr).map(([g,txt])=>`<label><input type="radio" name="${n}" value="${g}"> ${esc(txt)}</label>`).join('')}</div>`;
  return grp('emS',S1,'Subject line')+grp('emB',B1,'Body')+`<label class="row" style="margin:6px 0"><input type="radio" name="emB" value="custom" style="min-height:auto"> Write my own body:</label><textarea id="emCustom" placeholder="Write a short, specific email…"></textarea>`+grp('emC',C1,'Call to action'); }
function emailCustomGrade(txt,p){ const t=txt.trim(), w=t.split(/\s+/).length; if(RX.fab.test(t)||RX.urgency.test(t)) return 'X'; let s=1; if(new RegExp(p.dm.first+'|'+p.name.split(' ')[0],'i').test(t)) s++; if(p.known.hook&&t.toLowerCase().includes(p.hook.split(' ').slice(-1)[0].toLowerCase())) s++; if(w>=25&&w<=150) s++; else s--; if(/\?/.test(t)) s++; if(RX.data.test(t)) s+=.5; return s>=4?'A':s>=3?'B':s>=2?'C':'D'; }

// ---------- actions ----------
const ACT = {
  go:(id,el)=>{ S.view=id; if(el&&el.dataset.phone){ ui.crmStage='due'; } render(); window.scrollTo(0,0); },
  closeModal:()=>closeModal(),
  endDay:()=>{ const pend=eventsOn(S.date).filter(e=>!e.done&&['meeting','coach'].includes(e.type)); if(pend.length&&!window._confirmEnd){ window._confirmEnd=true; toast(`You still have ${pend.length} appointment(s) today: ${pend.map(e=>e.title).join(', ')}. Press End day again to skip them.`,'bad'); setTimeout(()=>window._confirmEnd=false,6000); return; } window._confirmEnd=false; endDay(); },
  stayLate:()=>{ S.late=true; moraleAdd(-5); toast('Staying an extra hour. Family time takes a hit (morale −5).'); renderHUD(); },
  coffee:()=>{ if(!useTime(10)) return; moraleAdd(3); toast('Coffee break. Morale +3.','good'); render(); },
  openP:id=>{ ui.crmSel=id; S.view='crm'; closeModal(); render(); window.scrollTo(0,0); },
  selP:id=>{ ui.crmSel=id; render(); if(innerWidth<980) document.querySelector('.crm>div:last-child')?.scrollIntoView({behavior:'smooth'}); },
  crmStage:id=>{ ui.crmStage=id; ui.crmMode='list'; render(); },
  crmMode:id=>{ ui.crmMode=id; render(); },
  callMain:id=>{ closeModal(); startCall(id,'cold'); },
  callDirect:id=>{ closeModal(); const p=P(id); startCall(id, p&&p.stage==='proposal'?'followup':'direct'); },
  callFollow:id=>{ startCall(id,'followup'); },
  research:id=>{ const p=P(id); if(p.research>=2) return; if(!useTime(researchTime())) return; p.research++; stat('research'); addXP('prospecting',15);
    let found=[];
    if(p.research===1){ p.known.dm=true; p.known.hook=true; found=[`Decision-maker: ${p.dm.first} ${p.dm.last}, ${p.dm.title} (company website)`,`Recent news: ${p.name} ${p.hook}`,`Likely need: ${NEEDS[p.need].label.toLowerCase()} (unconfirmed: ask!)`]; if(['new'].includes(p.stage)) p.stage='researched'; }
    else { p.known.direct=Math.random()<.65||p.known.direct; found=[`Buyer style: ${PERS[p.dm.pers].label}. ${PERS[p.dm.pers].desc}`,`Receptionist: ${p.gk.name} (${GKT[p.gk.type].label.toLowerCase()})`,p.known.direct?`Direct line found: ${p.direct}`:'No direct line found.',`Budget hint: ${({S:'likely under $5K',M:'likely $3K–$12K',L:'possibly $8K+',XL:'$15K+ possible'})[p.size]}`,`Watch for: “${OBJ[p.objs[0]].name}”`]; }
    logP(p,'Researched: '+found.join(' · '));
    showModal(`<h2>Research: ${esc(p.name)}</h2><p class="muted">${researchTime()} minutes on their website, professional profiles and local news (simulated).</p><ul>${found.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p class="sim">Real-world habit: spend a few minutes finding three facts before you dial: who decides, what’s new, what they care about.</p>`,{acts:`<button class="btn acc" data-act="${p.known.direct&&p.research>=2?'callDirect':'callMain'}" data-id="${p.id}">Call now</button>`}); checkAll(); render(); },
  prep:id=>{ const p=P(id); const k=$('pkgSel').value; if(!useTime(30)) return; p.prepPkg=k; addXP('presenting',12); logP(p,`Prepared a pitch for ${PK(k).name}.`); toast(`Pitch prepared: ${PK(k).name}. Expect a bonus when you present it.`,'good'); render(); },
  sendProp:id=>{ const p=P(id); const k=PK($('pkgSel').value); const disc=clamp(+$('discIn').value||0,0,30); if(!useTime(20)) return;
    const price=Math.round(k.price*(1-disc/100)); p.prop={ pkg:k.id, price, d:S.date, decide:addWork(S.date,ri(3,6)), bonus:(disc?disc/200:0)+(p.known.need&&k.tags.includes(p.need)?.05:-.05), kind:p.stage==='won'?'upsell':'new' };
    p.stage='proposal'; stat('proposals'); if(disc) stat('discounts'); p.next={d:addWork(S.date,2),t:'Proposal follow-up'}; logP(p,`Sent proposal: ${k.name} at ${money(price)}${disc?` (${disc}% off)`:''}.`);
    toast(`Proposal sent to ${p.name}.${disc>15?' Frank will want to know why you went past 15%.':''}`, disc>15?'bad':'good'); if(disc>15) S.flagDiscount=(S.flagDiscount||0)+1; checkAll(); render(); },
  setNext:id=>{ const p=P(id); const d=$('nxD').value, t=$('nxT').value||'Follow-up'; if(!d) return; p.next={d,t}; addEvent({ d, time:600, type:'call', pid:p.id, title:`${t}: ${p.name}` }); logP(p,`Next action set: ${t} on ${fmtDate(d)}.`); toast('Next action saved to CRM and calendar.','good'); render(); },
  markNurture:id=>{ const p=P(id); p.stage='nurture'; p.next={d:addWork(S.date,25),t:'Re-engage'}; logP(p,'Moved to nurture.'); render(); },
  markLost:id=>{ const p=P(id); p.stage='lost'; p.lostUntil=addWork(S.date,40); p.next=null; logP(p,'Marked lost.'); render(); },
  keypad:()=>{ showModal(`<h2>Dial pad</h2><p class="muted">Dial any number from your CRM.</p><input id="kpIn" inputmode="tel" placeholder="561-555-…" style="width:100%;font:700 28px 'Barlow Condensed';text-align:center"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${['1','2','3','4','5','6','7','8','9','-','0','⌫'].map(k=>`<button class="btn" data-act="kp" data-id="${k}" style="font-size:22px">${k}</button>`).join('')}</div>`,{acts:`<button class="btn acc" data-act="kpDial">Dial</button>`}); },
  kp:k=>{ const i=$('kpIn'); i.value=k==='⌫'?i.value.slice(0,-1):i.value+k; },
  kpDial:()=>{ const n=$('kpIn').value.replace(/[^0-9]/g,''); const p=S.prospects.find(x=>x.phone.replace(/-/g,'')===n||(x.known.direct&&x.direct.replace(/-/g,'')===n)); if(!p){ toast('No one in your CRM has that number.','bad'); return; } closeModal(); const direct=p.direct.replace(/-/g,'')===n; startCall(p.id, direct?(p.stage==='proposal'?'followup':'direct'):'cold'); },
  say:i=>choose(+i),
  hangup:()=>{ $('phone').classList.add('hidden'); C=null; render(); },
  hangCompose:id=>{ $('phone').classList.add('hidden'); C=null; render(); composeModal(id); },
  meet:id=>{ const e=S.cal.find(x=>x.id===id); if(!e) return; if(!hasTime(75)){ toast('Not enough time left for the meeting.','bad'); return; } e.done=true; closeModal(); startCall(e.pid,'meeting'); },
  evCall:id=>{ const e=S.cal.find(x=>x.id===id); e.done=true; const p=P(e.pid); if(!p) return; startCall(p.id, p.stage==='proposal'?'followup':(p.known.direct?'direct':'cold')); },
  evDone:id=>{ const e=S.cal.find(x=>x.id===id); e.done=true; render(); },
  family:id=>{ const e=S.cal.find(x=>x.id===id); if(!useTime(120)) return; e.done=true; moraleAdd(12); toast('You made it. Your daughter saw you in the crowd. Morale +12.','good'); render(); },
  oneOnOne:id=>{ const e=S.cal.find(x=>x.id===id); if(!useTime(30)) return; e.done=true; oneOnOne(); render(); },
  askFrank:()=>{ if(!useTime(10)) return; showModal(`<h2>Frank’s advice</h2>${frankAdvice()}`); renderHUD(); },
  revOpen:id=>{ ui.revOpen=ui.revOpen===id?null:id; render(); },
  mailF:id=>{ ui.mailF=id; ui.mailSel=null; render(); },
  mailSel:id=>{ ui.mailSel=id; render(); },
  mailAct:(id,el)=>{ const e=S.emails.find(x=>x.id===id); const a=e.actions[+el.dataset.i]; e.used=true; MAILACT[a.a]&&MAILACT[a.a](a.v,e); render(); },
  compose:id=>composeModal(id||null),
  sendEmail:()=>{ const p=P($('emTo').value), t=$('emType').value; const gS=document.querySelector('input[name=emS]:checked')?.value, gB=document.querySelector('input[name=emB]:checked')?.value, gC=document.querySelector('input[name=emC]:checked')?.value;
    if(!gS||!gB||!gC){ toast('Choose a subject, body and call to action.','bad'); return; }
    let body=gB; if(gB==='custom'){ const txt=$('emCustom').value; if(txt.trim().length<10){ toast('Write your email body first.','bad'); return; } body=emailCustomGrade(txt,p); }
    if(!useTime(10)) return;
    const pts={A:1,B:.75,C:.35,D:.1,X:0}; const score=(pts[gS]+pts[body]+pts[gC])/3; const anyX=[gS,body,gC].includes('X');
    stat('emails'); p.lastTouch=S.date; logP(p,`Email sent (${t}). Quality ${Math.round(score*100)}/100.`);
    if(anyX){ S.stats.lies=(S.stats.lies||0)+1; p.trust-=8; }
    if(t==='intro'){ p.emailed++; if(['new','researched'].includes(p.stage)) p.stage='contacted'; if(Math.random()<.1+score*.35) queue(ri(1,3),'reply',{pid:p.id,score,subj:'Idea for '+p.name}); p.interest+=score*5; }
    else if(t==='follow'){ p.interest+=score*10-3; if(p.prop) p.prop.bonus=(p.prop.bonus||0)+score*.08; if(Math.random()<score*.4) queue(ri(1,2),'reply',{pid:p.id,score,subj:'Following up'}); }
    else { const c=S.contracts.find(x=>x.pid===p.id&&!x.done); if(c) c.sat=clamp(c.sat+score*10,0,100); p.trust+=score*6; }
    addXP('prospecting',Math.round(score*12));
    const fb=[gS==='A'?'✓ Specific subject line':gS==='X'?'✗ Deceptive subject (fake “RE:” or false urgency)':'✗ Generic subject: easy to ignore', body==='A'?'✓ Personalized, relevant body':body==='B'?'✓ Decent custom body':body==='X'?'✗ Body contains a fabricated claim or fake urgency':'✗ Body is generic or too long', gC==='A'?'✓ Specific, easy call to action':gC==='X'?'✗ Pressure tactic in the call to action':'✗ Vague call to action'];
    showModal(`<h2>Email sent</h2><p>Frank’s read on it: <b>${Math.round(score*100)}/100</b></p><ul>${fb.map(f=>`<li>${f}</li>`).join('')}</ul><p class="sim">Good B2B emails are short, specific to the recipient, honest, and end with one easy next step.</p>`); checkAll(); renderHUD(); },
  calM:id=>{ ui.calM=id||null; render(); },
  calSel:id=>{ ui.calSel=id; render(); },
  addEv:()=>{ const d=$('evD').value, t=+$('evT').value, pid=$('evP').value, title=$('evTitle').value.trim()||(pid?`Call ${P(pid).name}`:'Task'); if(!d||d<S.date){ toast('Pick today or a future date.','bad'); return; } addEvent({ d, time:t, type:pid?'call':'task', pid:pid||null, title }); if(pid){ P(pid).next={d,t:title}; } toast('Added to calendar.','good'); render(); },
  checkin:id=>{ const c=S.contracts.find(x=>x.id===id); startCall(c.pid,'checkin',{cid:id}); },
  upsell:id=>{ const c=S.contracts.find(x=>x.id===id); startCall(c.pid,'upsell',{cid:id}); },
  callRenew:id=>{ const c=S.contracts.find(x=>x.id===id); closeModal(); startCall(c.pid,'renew',{cid:id}); },
  recap:id=>{ const c=S.contracts.find(x=>x.id===id); if(!useTime(10)) return; c.lastRecap=S.date; c.sat=clamp(c.sat+10,0,100); c.touches++; stat('acctTouches'); addXP('accounts',20); logP(P(c.pid),'Sent a results recap: tear sheet, photos and tracked responses.'); toast('Recap sent: proof of performance builds renewals. Satisfaction +10.','good'); checkAll(); render(); },
  board:id=>{ ui.board=id; render(); },
  lesson:id=>lessonModal(id),
  quizSubmit:id=>{ const l=LESSONS.find(x=>x.id===id); let ok=0; l.quiz.forEach((q,i)=>{ const v=document.querySelector(`input[name=q${i}]:checked`); if(v&&+v.value===q.a) ok++; });
    const pass=ok===l.quiz.length; $('qRes').innerHTML=`<p class="sim" style="border-color:${pass?'var(--good)':'var(--bad)'}">${ok}/${l.quiz.length} correct. ${pass?'Passed!':'Review the lesson and try again (free).'} ${l.quiz.map((q,i)=>`<br>${i+1}: ${q.o[q.a]}`).join('')}</p>`;
    if(pass&&!S.lessons[id]){ S.lessons[id]=S.date; stat('lessons'); addXP('knowledge',60); addXP(l.sk,40); toast(`Lesson complete: ${l.t}`,'good'); checkAll(); } },
  saveSettings:()=>{ const st=S.settings; st.draw=Math.max(0,+$('sDraw').value||0); st.rate=clamp((+$('sRate').value||0)/100,0,1); st.mode=$('sMode').value; st.bonus=$('sBonus').checked; st.expenses=Math.max(0,+$('sExp').value||0); st.name=$('sName').value.trim()||st.name; st.co=$('sCo').value.trim()||st.co; st.diff=$('sDiff').value; st.hints=$('sHints').checked; save(); toast('Settings applied.','good'); render(); },
  saveSlot:id=>{ save(+id) ? toast(`Saved to slot ${+id+1}.`,'good') : toast('Saving is unavailable in this browser. Use the save code instead.','bad'); render(); },
  loadSlot:id=>{ if(loadSlot(+id)){ toast('Career loaded.','good'); render(); } },
  copyCode:()=>{ const c=exportCode(); navigator.clipboard?.writeText(c).then(()=>toast('Save code copied.','good'),()=>showModal(`<h2>Save code</h2><textarea style="min-height:160px">${c}</textarea>`)) ?? showModal(`<h2>Save code</h2><textarea style="min-height:160px">${c}</textarea>`); },
  quit:()=>{ if(S) save(); $('app').classList.add('hidden'); $('phone').classList.add('hidden'); $('title').classList.remove('hidden'); closeModal(); titlePanel(); },
  // title screen
  newGame:()=>{ titlePanel('new'); },
  startGame:()=>{ const slot=+$('tSlot').value; newState({ name:$('tName').value.trim(), co:$('tCo').value.trim(), draw:$('tDraw').value, rate:$('tRate').value, mode:$('tMode').value, diff:$('tDiff').value, hints:$('tHints').checked }); S.slot=slot; save(slot); launch(); },
  cont:id=>{ if(loadSlot(+id)) launch(); },
  importCode:()=>{ try{ importCode($('tCode').value); save(); launch(); }catch(e){ toast('That save code is not valid.','bad'); } },
  showImport:()=>titlePanel('import'),
  backTitle:()=>titlePanel(),
};
const MAILACT = {
  callDirect:v=>ACT.callDirect(v), callRenew:v=>ACT.callRenew(v), openP:v=>ACT.openP(v), go:v=>ACT.go(v),
  counterAccept:v=>{ const p=P(v); if(!p.prop) return; closeDeal(p,p.prop.pkg,p.prop.counter,p.prop.kind||'new',1); stat('discounts'); },
  counterTrade:v=>{ const p=P(v); if(!p.prop) return; const k=PK(p.prop.pkg); const pr=.45+(p.interest-50)/150+lvl('negotiation')*.03; if(Math.random()<pr){ closeDeal(p,k.id,Math.round(k.price*2*.9),'new',10); addXP('negotiation',30); toast('They took the two-season trade.','good'); } else { p.prop.decide=addWork(S.date,2); p.prop.price=p.prop.counter; addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: Proposal', body:'<p>Two seasons is too much commitment. My number stands.</p>', tag:'client', pid:p.id, actions:[{l:`Accept ${money(p.prop.counter)}`,a:'counterAccept',v:p.id},{l:'Hold price, explain value',a:'counterHold',v:p.id}] }); } },
  counterHold:v=>{ const p=P(v); if(!p.prop) return; const pr=.32+(p.trust-50)/150+(p.dm.pers==='driver'?-.12:.05); if(Math.random()<pr){ closeDeal(p,p.prop.pkg,p.prop.price,'new'); addXP('negotiation',35); } else { p.stage='nurture'; p.prop=null; p.next={d:addWork(S.date,20),t:'Re-engage'}; addEmail({ from:`${p.dm.first} ${p.dm.last}`, org:p.name, subj:'RE: Proposal', body:'<p>Then we’ll pass this year.</p>', tag:'client', pid:p.id }); stat('lost'); } },
  fixProof:v=>{ const c=S.contracts.find(x=>x.id===v); if(!useTime(15)) return; c.sat=clamp(c.sat+8,0,100); addXP('accounts',20); toast('Proof corrected before deadline. Client noticed. Satisfaction +8.','good'); },
  ignoreProof:v=>{ const c=S.contracts.find(x=>x.id===v); c.sat=clamp(c.sat-18,0,100); toast('The ad ran with the wrong number. Satisfaction −18.','bad'); },
};
function oneOnOne(){ const w=S.week; const revs=S.reviews.filter(r=>daysBetween(r.d,S.date)<7); const all=revs.flatMap(r=>r.notes);
  const by={}; all.forEach(n=>{ (by[n.s]=by[n.s]||[]).push(GRADE_PTS[n.g]); }); const ranked=Object.entries(by).map(([k,a])=>[k,a.reduce((x,y)=>x+y,0)/a.length]).sort((a,b)=>a[1]-b[1]);
  const weak=ranked[0], strong=ranked[ranked.length-1];
  const lesson={gk:'gk',gk2:'gk',vm:'cold',open:'cold',disc:'qual',pitch:'demo',obj:'obj',neg:'neg',close:'close',followup:'close',renew:'acct',checkin:'acct',meetopen:'qual'}[weak?.[0]];
  addXP('knowledge',25); moraleAdd(4);
  showModal(`<h2>Friday 1:1 with ${COACH.name}</h2><div class="kpis">${[['Dials',w.dials||0],['Conversations',w.dmConvos||0],['Meetings',w.meetings||0],['Proposals',w.proposals||0],['Closes',w.closes||0],['Revenue',kmoney(w.rev||0)]].map(([l,v])=>`<div class="kpi"><small>${l}</small><div class="num">${v}</div></div>`).join('')}</div>
  <p style="margin-top:12px"><b>Frank:</b> “${(w.dials||0)<25?'Activity is the foundation. I want at least 25 dials a week.':(w.dmConvos||0)<5?'You’re dialing but not connecting. Research names and use direct lines.':(w.proposals||0)<2?'Good conversations, but you need to convert them into proposals and meetings.':'Good week. Now tighten your follow-up so proposals close.'}”</p>
  ${weak?`<p><b>Strongest:</b> ${STAGE_NAME[strong[0]]} (${strong[1].toFixed(1)}/4). <b>Work on:</b> ${STAGE_NAME[weak[0]]} (${weak[1].toFixed(1)}/4).</p><p>${lesson?`Homework: Playbook lesson “${LESSONS.find(l=>l.id===lesson).t}.”`:''}</p>`:'<p>I didn’t hear many calls from you this week. Next week, I want to.</p>'}
  ${S.flagDiscount?`<p>“And you’ve gone past the discount limit ${S.flagDiscount} time(s). Trade concessions; don’t give them away.”</p>`:''}
  <p>Current assignment: <b>${S.asg.i<ASSIGN.length?asg().t:'none'}</b> (${Math.round(asgProg()*100)}%).</p>`); }
function frankAdvice(){ const due=S.prospects.filter(p=>p.next&&p.next.d<=S.date&&!['won','lost'].includes(p.stage)).length; const props=S.prospects.filter(p=>p.stage==='proposal').length; const w=S.prospects.filter(p=>!['won','lost'].includes(p.stage)).reduce((a,p)=>a+pipeValue(p)*pipeProb(p),0); const out=[];
  if(due) out.push(`You have <b>${due}</b> follow-ups overdue or due today. Those are the warmest calls you’ll make all day.`);
  if(w<quota()*1.5) out.push(`Your weighted pipeline is ${money(w)}, only ${(w/quota()).toFixed(1)}× quota. Fill the top of the funnel: research and dial new leads.`);
  if(props>=3) out.push(`${props} proposals are out. Follow up with something useful, like a cost-per-game breakdown or a tracking plan.`);
  if(!S.lessons.cpm) out.push('Study the CPM lesson. Analytical buyers will eat you alive if you can’t do the math.');
  const live=S.contracts.filter(c=>!c.done&&c.sat<55); if(live.length) out.push(`${live.length} client(s) are cooling off. Send a recap or call before renewal season.`);
  const sk=Object.keys(SKILLS).sort((a,b)=>lvl(a)-lvl(b))[0]; out.push(`Your weakest skill is ${SKILLS[sk].n}. ${pick(TIPS)}`);
  return `<ul>${out.map(x=>`<li style="margin:6px 0">${x}</li>`).join('')}</ul>`; }

// global click / input delegation
window.ACT_TEST=ACT; window.MAILACT_TEST=MAILACT;
document.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(!b) return; const a=ACT[b.dataset.act]; if(a){ e.preventDefault(); a(b.dataset.id,b); } });
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches('g.hot,[data-act]')&&e.target.tagName!=='BUTTON'){ e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click',{bubbles:true})); } if(e.key==='Escape'&&!$('modal').classList.contains('hidden')&&!S?.over) closeModal(); });
document.addEventListener('input',e=>{ const t=e.target;
  if(t.id==='crmQ'){ ui.crmQ=t.value; clearTimeout(window._sq); window._sq=setTimeout(()=>{ const pos=t.selectionStart; render(); const n=$('crmQ'); n.focus(); n.setSelectionRange(pos,pos); },250); }
  if(t.id==='pNotes'){ const p=P(t.dataset.id); if(p){ p.notes=t.value; clearTimeout(window._sn); window._sn=setTimeout(save,500); } }
});
document.addEventListener('change',e=>{ const t=e.target; if(t.id==='crmInd'){ ui.crmInd=t.value; render(); } if(t.id==='pkgSel'&&ui.crmSel){ $('fitBox').innerHTML=fitText(P(ui.crmSel),t.value); } });

// ---------- title screen ----------
function titleArt(){ return `<svg viewBox="0 0 560 300" style="width:100%;max-width:560px;margin-top:20px" role="img" aria-label="Stadium lights over a football field with a game-day program">
<defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04170f"/><stop offset="1" stop-color="#0d5c3a"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff7d1" stop-opacity=".9"/><stop offset="1" stop-color="#fff7d1" stop-opacity="0"/></radialGradient></defs>
<rect width="560" height="300" rx="18" fill="url(#tsky)"/>
${[70,490].map(x=>`<circle cx="${x}" cy="60" r="60" fill="url(#glow)"/><rect x="${x-3}" y="60" width="6" height="150" fill="#2a3a32"/><rect x="${x-28}" y="40" width="56" height="26" rx="3" fill="#2a3a32"/>${[0,1,2,3].map(i=>`<circle cx="${x-20+i*13}" cy="53" r="5" fill="#fff7d1"/>`).join('')}`).join('')}
<path d="M0 220 Q280 180 560 220 V300 H0Z" fill="#16804f"/><path d="M0 240 Q280 205 560 240" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M100 300 L180 212 M220 300 L250 206 M340 300 L310 206 M460 300 L380 212" stroke="#fff" stroke-width="2" opacity=".35"/>
<g transform="rotate(-7 300 150)"><rect x="218" y="62" width="150" height="196" rx="4" fill="#000" opacity=".3" transform="translate(6 8)"/><rect x="218" y="62" width="150" height="196" rx="4" fill="#fff"/><rect x="218" y="62" width="150" height="62" rx="4" fill="#ff5a1f"/>
<text x="293" y="88" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="20" fill="#fff">GAME DAY</text><text x="293" y="110" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="13" fill="#fff">OFFICIAL PROGRAM</text>
<ellipse cx="293" cy="160" rx="34" ry="21" fill="#7a4a2a"/><path d="M270 160 h46 M283 152 v16 M293 152 v16 M303 152 v16" stroke="#fff" stroke-width="2"/>
<rect x="230" y="196" width="60" height="26" fill="#e4ece3"/><rect x="296" y="196" width="60" height="26" fill="#e4ece3"/><rect x="230" y="226" width="126" height="22" fill="#ffc83d"/><text x="293" y="241" text-anchor="middle" font-family="Barlow" font-weight="700" font-size="10" fill="#04170f">YOUR AD HERE</text></g>
</svg>`; }
function titlePanel(mode){ const tp=$('tpanel'); const slots=[0,1,2].map(i=>[i,slotInfo(i)]);
  if(mode==='new') tp.innerHTML=`<h3>New career</h3><div class="fg"><div><label for="tName">Your name</label><input id="tName" value="Alex" maxlength="30"></div><div><label for="tCo">Employer name</label><input id="tCo" value="${CO_DEFAULT}"></div>
  <div><label for="tDraw">Annual draw ($)</label><input id="tDraw" type="number" value="60000"></div><div><label for="tRate">Commission (%)</label><input id="tRate" type="number" value="20"></div>
  <div><label for="tMode">Draw mode</label><select id="tMode"><option value="nonrec">Non-recoverable (default)</option><option value="rec">Recoverable</option><option value="monthly">Settled monthly</option></select></div>
  <div><label for="tDiff">Difficulty</label><select id="tDiff"><option value="easy">Easy</option><option value="normal" selected>Normal</option><option value="hard">Hard</option></select></div>
  <div><label for="tSlot">Save slot</label><select id="tSlot">${slots.map(([i,s])=>`<option value="${i}">Slot ${i+1}${s?' (overwrite)':''}</option>`).join('')}</select></div></div>
  <label class="row"><input id="tHints" type="checkbox" checked style="min-height:auto;width:auto"> Live coaching during calls</label>
  <div class="row" style="margin-top:14px"><button class="btn acc" data-act="startGame">Start my first day</button><button class="btn" data-act="backTitle" style="background:transparent;color:#fff">Back</button></div>
  <p class="sim">Unofficial training simulation. The employer name is used only as your in-game workplace; all products, prices, people, clients and policies are fictional or simulated.</p>`;
  else if(mode==='import') tp.innerHTML=`<h3>Load from save code</h3><textarea id="tCode" placeholder="Paste your save code" style="background:#04170f;color:#fff;min-height:140px"></textarea><div class="row" style="margin-top:10px"><button class="btn acc" data-act="importCode">Load</button><button class="btn" data-act="backTitle" style="background:transparent;color:#fff">Back</button></div>`;
  else tp.innerHTML=`<h3>Your career</h3>${slots.map(([i,s])=>`<div class="slot"><span>Slot ${i+1}: ${s?`<b>${esc(s.name)}</b> · ${s.rank} · ${fmtDate(s.date,{month:'short',day:'numeric',year:'numeric'})} · ${kmoney(s.ytd)} YTD${s.over?' · career over':''}`:'<span style="opacity:.6">empty</span>'}</span>${s?`<button class="btn sm acc" data-act="cont" data-id="${i}">Continue</button>`:''}</div>`).join('')}
  <div class="row" style="margin-top:16px"><button class="btn acc" data-act="newGame">New career</button><button class="btn" data-act="showImport" style="background:transparent;color:#fff">Load save code</button></div>
  <h3 style="margin-top:20px">How to play</h3><p>Each workday runs 8:30 AM to 5:30 PM of game time. Research prospects, dial through gatekeepers, run discovery, recommend packages, handle objections, negotiate and close. Then keep clients happy so they renew. End the day to advance time; paychecks and reviews land at month end.</p>
  <p class="sim">Pick a scripted response or type your own: your words are scored against real sales principles. Honesty matters: lies and fabricated claims can work in the moment and cost you later.</p>`; }
function launch(){ $('title').classList.add('hidden'); $('app').classList.remove('hidden'); closeModal(); render(); if(S.over) return; showBriefing(); }
window.launch=launch;

// ---------- boot ----------
function boot(d){ $('tsvg').innerHTML=titleArt(); if(d&&d.S&&d.S.settings){ S=d.S; fixState(); if(d.view==='game'){ launch(); return; } } titlePanel(); }
window.claude?.hot?.snapshot?.(()=>({ S, view:$('app').classList.contains('hidden')?'title':'game' }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data??{});
}
