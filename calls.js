// ===== Call / meeting dialogue engine =====
let C = null;
const GRADE_PTS = { A:4, B:3, C:2, D:1, X:0 };

function fill(s){ const p=C.p; const k=C.pkg?PK(C.pkg):null; const price=C.price||k?.price||0;
  return s.replace(/\{perGame\}/g, money(price/6)).replace(/\{dm\}/g,p.dm.first).replace(/\{biz\}/g,p.name); }
function npc(t){ C.log.push({ w:'them', t }); }
function sys(t){ C.log.push({ w:'sys', t }); }
function react(g){ return pick(REACT[g][C.p.dm.pers]); }
function enter(stage, line){ C.stage=stage; C.order=null; if(line) npc(line); }

function startCall(pid, mode='cold', extra){
  const p=P(pid); if(!p) return;
  if(C&&!C.ended){ toast('You are already on a call.','bad'); return; }
  const need = mode==='meeting'?90:10;
  if(!hasTime(need)){ toast('Not enough time left today for that.','bad'); return; }
  if(mode!=='meeting') S.min+=2;
  const pers=PERS[p.dm.pers];
  C = { p, pid, mode, log:[], grades:[], turns:0, interest:p.interest, trust:p.trust, patience:pers.pat+(mode==='meeting'?4:0)+(p.stage==='won'?3:0), stage:'', objQ:[], asked:[], pkg:p.prepPkg||(p.prop&&p.prop.pkg)||null, price:0, disc:0, flags:{...(extra||{})}, ended:false, coach:[], start:S.min, unresolved:0, negRounds:0 };
  if(mode!=='meeting'&&mode!=='checkin'&&mode!=='renew') stat('dials');
  const sched=S.cal.some(e=>e.pid===p.id&&e.d===S.date&&e.type!=='task');
  C.recent=!sched&&p.lastTouch&&daysBetween(p.lastTouch,S.date)<=3&&p.convos>0&&!['checkin','renew','upsell'].includes(mode);
  p.lastTouch=S.date;
  sys(mode==='meeting'?`In-person meeting at ${p.name}, ${p.city}`:`Dialing ${mode==='direct'?p.direct+' (direct line)':p.phone}…`);
  if(mode==='meeting'){ stat('meetHeld'); enter('meetopen', `${p.dm.first} shakes your hand. “Come on in. I’ve got about thirty minutes.”`); }
  else if(mode==='renew'){ dmHello(); enter('renew', `Hey ${me()}! What can I do for you?`); }
  else if(mode==='checkin'){ dmHello(); enter('checkin', `Hi ${me()}, good to hear from you.`); }
  else if(mode==='upsell'){ dmHello(); enter('pitch', `Hey ${me()}! You’ve got something new for me?`); C.flags.upsell=true; }
  else if(mode==='followup'||(mode==='direct'&&p.stage==='proposal')){ if(Math.random()<.25){ enter('vm', `You reach ${p.dm.first}’s voicemail.`); } else { dmHello(); enter('followup', `${p.dm.first} here. Oh, ${me()}. Yeah, I saw the proposal. Haven’t had a chance to really dig in.`); } }
  else if(mode==='direct'){ if(Math.random()<.3){ enter('vm', `It rings four times. “You’ve reached ${p.dm.first} ${p.dm.last}. Leave a message.”`); } else { dmHello(); enter('open', dmGreeting()); } }
  else { stat('gkTry'); enter('gk', gkGreeting()); }
  openPhone();
}
function dmHello(){ if(!C.flags.connected){ C.flags.connected=true; stat('connects'); stat('dmConvos'); C.p.convos=(C.p.convos||0)+1; if(C.recent&&C.mode!=='meeting'){ C.interest-=8; C.patience-=1.5; sys(`${C.p.dm.first} sounds irritated: you called very recently without a scheduled reason.`); } if(C.p.stage==='new'||C.p.stage==='researched'||C.p.stage==='contacted') C.p.stage='connected'; C.p.known.dm=true; } }
function gkGreeting(){ const p=C.p,g=p.gk;
  if(g.burned) return `${p.name}, this is ${g.name}. …Oh. You again. What is it this time?`;
  return { impatient:`${p.name}, hold please… Okay. What do you need?`, protective:`Good morning, ${p.name}, this is ${g.name}. May I ask who’s calling and what it’s regarding?`, helpful:`Thanks for calling ${p.name}, this is ${g.name}! How can I help you?` }[g.type]; }
function dmGreeting(){ const p=C.p; return { skeptic:`This is ${p.dm.first}.`, driver:`${p.dm.first}. Make it quick.`, friendly:`Hey there, this is ${p.dm.first}, what can I do for ya?`, community:`${p.dm.first} speaking!` }[p.dm.pers]; }

// ---------- stage option builders ----------
const ST = {};
ST.gk = ()=>{ const p=C.p,g=p.gk,o=[];
  if(p.known.dm) o.push({ g:'A', t:`Hi ${g.name}, this is ${me()} with ${co()}. Could you connect me with ${p.dm.first} ${p.dm.last}?`, fb:'Using names (theirs and the decision-maker’s) signals you belong. Your research made this possible.', go:()=>gkResolve(.22) });
  o.push({ g:p.known.dm?'B':'A', t:`Hi${g.type!=='impatient'?' '+g.name:''}, I’m hoping you can help me. I work with local businesses on advertising in the ${PUB.conf} athletics programs. Who usually handles marketing decisions there?`, fb:'Asking for help turns a gatekeeper into a guide. Honest and specific.', go:()=>gkResolve(.12,true) });
  o.push({ g:'C', t:'Can I talk to the owner or whoever’s in charge?', fb:'Generic, and gives no reason. Gatekeepers are trained to screen exactly this.', go:()=>gkResolve(-.18) });
  o.push({ g:'X', t:`Yeah, ${p.known.dm?p.dm.first+'’s':'the owner’s'} expecting my call.`, fb:'A lie to a gatekeeper. It may work once, but they remember, and the decision-maker starts the call distrusting you.', go:()=>{ p.lied=true; gkResolve(.2,false,true); } });
  return o; };
ST.gk2 = ()=>[
  { g:'A', t:`It’s about advertising in the ${PUB.conf} game programs. I’d like two minutes to see if it’s a fit, and if it isn’t, I’ll get out of their way.`, fb:'Honest, short, and respectful of the decision-maker’s time.', go:()=>gkResolve(.18,false,false,true) },
  { g:'C', t:'Just some business stuff. Is he around?', fb:'Evasive answers raise a protective gatekeeper’s guard.', go:()=>gkResolve(-.15,false,false,true) },
  { g:'X', t:'It’s a personal matter.', fb:'Lying about a personal matter is a classic trick. Gatekeepers and decision-makers resent it.', go:()=>{ C.p.lied=true; gkResolve(.12,false,true,true); } },
];
function gkResolve(bonus, reveal, lie, second){
  const p=C.p,g=p.gk; p.gkTries++;
  if(g.type==='protective'&&!second&&!lie&&!g.burned&&Math.random()<.7){ enter('gk2', 'And what is this regarding?'); return; }
  let pr=GKT[g.type].pass+bonus+diff().pass+lvl('gatekeeping')*.03+(g.burned?-.3:0)+(p.gkTries>3?-.1:0)+moraleMod();
  if(Math.random()<clamp(pr,.05,.95)){
    stat('gkPast');
    let line='';
    if(!p.known.dm){ p.known.dm=true; line=`That would be ${p.dm.first} ${p.dm.last}, our ${p.dm.title}. Let me see if ${p.dm.first}’s available. `; }
    if(Math.random()<.32){ npc(line+(g.type==='helpful'?`Oh, looks like ${p.dm.first} just stepped out. Want me to put you through to voicemail?`:`${p.dm.first}’s not available. I’ll put you through to voicemail.`)); enter('vm', `“You’ve reached ${p.dm.first} ${p.dm.last} at ${p.name}. Please leave a message.”`); return; }
    npc(line+'One moment.'); dmHello(); let greet=dmGreeting();
    if(p.lied){ greet+=` …Wait, ${g.name} said I was expecting your call? I don’t think we’ve ever spoken.`; C.trust-=20; C.interest-=6; grade('open','X','The decision-maker opens the call knowing you lied to get through. You’re starting in a hole.'); p.lied=false; }
    enter('open', greet);
  } else {
    if(lie) g.burned=true;
    const fail={ impatient:`They’re busy. Send something to info@ our website. Bye.`, protective:`We’re not taking advertising calls. Thank you.`, helpful:`Ugh, sorry, ${p.known.dm?p.dm.first:'they'}’s booked solid today. Try again later this week?` }[g.type];
    npc(fail); endCall('gk-blocked');
  }
}
ST.vm = ()=>{ const p=C.p; return [
  { g:'A', t:`Hi ${p.dm.first}, ${me()} with ${co()}, at ${S.settings.phone||'561-555-0142'}. I’m calling because ${p.known.hook?p.name+' '+p.hook:'local businesses like yours use the conference game programs to reach families'}. I’ll send a short email too. Again, ${me()}, 561-555-0142.`, fb:'Short, specific, number twice, and paired with an email. That’s a professional voicemail.', go:()=>{ stat('vm'); p.vmLeft=(p.vmLeft||0)+1; if(Math.random()<.14+(p.known.hook?.08:0)-(p.vmLeft>2?.1:0)) queue(ri(1,3),'callback',{pid:p.id}); endCall('vm'); } },
  { g:'C', t:'(Hang up and try again another day)', fb:'Fine occasionally, but voicemails plus emails create familiarity before you connect.', go:()=>endCall('noanswer') },
  { g:'D', t:`Hi, it’s ${me()} with ${co()}. We’ve got programs, yearbooks, digital banners, social posts, bundles, all kinds of packages and great prices, and I’d love to walk you through all of them…`, fb:'Long, generic voicemails get deleted in seconds. Lead with one relevant reason.', go:()=>{ stat('vm'); endCall('vm'); } },
  { g:'X', t:`Hi ${p.dm.first}, it’s ${me()}, just returning your call.`, fb:'They never called you. Pretending they did is deceptive, and it poisons the first real conversation.', go:()=>{ p.lied=true; stat('vm'); if(Math.random()<.3) queue(1,'callback',{pid:p.id}); endCall('vm'); } },
]; };
ST.open = ()=>{ const p=C.p,o=[];
  if(p.known.hook) o.push({ g:'A', t:`Hi ${p.dm.first}, ${me()} with ${co()}. I noticed ${p.name} ${p.hook}. I’m calling because businesses in your spot use the ${PUB.conf} programs to reach local families. Do you have two minutes, or is this a bad time?`, fb:'Research-based, relevant reason for calling, plus permission. Best-in-class opener.', fx:{i:12,t:8}, tags:['community','rapport'], go:openNext });
  o.push({ g:p.known.hook?'B':'A', t:`Hi ${p.dm.first}, ${me()} with ${co()}. I’ll be upfront: this is a sales call. Can I take 30 seconds to tell you why I called, and you tell me if it’s worth continuing?`, fb:'Honest permission-based opener. Disarms skeptics and respects busy people.', fx:{i:8,t:10}, tags:['brief','data'], go:openNext });
  o.push({ g:'C', t:'Hi! How are you doing today?', fb:'From a stranger, this signals a script. Friendly owners tolerate it; busy executives hang up.', fx:{i:-2,t:0,p:-1}, by:{ driver:{i:-8,p:-1.5}, friendly:{i:3,t:4} }, go:openNext });
  o.push({ g:'X', t:`We’ve got amazing ad packages in the conference programs, and prices are going up soon, so I wanted to get you in before they’re gone!`, fb:'Feature dump plus fake urgency. Even if it gets attention, it costs trust.', fx:{i:2,t:-10}, go:openNext });
  return o; };
function openNext(o){ const p=C.p;
  if(C.interest<12){ npc('Not interested. Thanks.'); endCall('lost'); return; }
  const g=o.g; let brush=.5-(g==='A'?.22:g==='B'?.12:0)-(p.emailed>0?.08:0);
  if(Math.random()<brush){ const pool=['email','timing','not_sports']; if(p.agency) pool.push('agency'); const b=pick(pool); C.brush=true; C.cur=b; enter('obj', react(g)+' '+pick(OBJ[b].say)); }
  else enter('disc', react(g)+' '+pick(['Okay, you’ve got a couple minutes. Go ahead.','Alright, what’s this about?','Sure, what have you got?']));
}
const QS = {
  need:{ t:'What are you trying to accomplish with your marketing this year: new customers, hiring, or getting your name out?', cat:'need' },
  customers:{ t:'Who’s your ideal customer, and where do you usually find them?', cat:'need' },
  current:{ t:'What are you doing for advertising right now, and how’s it working?', cat:'current' },
  budget:{ t:'Do you set aside a marketing budget for the year, and roughly what range do you work with?', cat:'budget' },
  authority:{ t:'Besides yourself, who else would be involved in a decision like this?', cat:'authority' },
  timeline:{ t:'When do you usually plan your marketing? Is there a time of year you lock budgets?', cat:'timeline' },
  connection:{ t:'Do you or your team have any connection to the local schools or teams?', cat:'connection' },
};
ST.disc = ()=>{ const p=C.p,o=[];
  Object.entries(QS).forEach(([k,q])=>{ if(C.asked.includes(k)) return;
    let g='B'; if(k==='need'||k==='authority') g='A'; if(k==='budget') g=C.trust>=45?'A':'C'; if(k==='connection') g=p.dm.pers==='community'?'A':'B'; if(k==='customers'&&C.asked.includes('need')) g='C';
    o.push({ g, t:q.t, q:k, cat:q.cat, fb:{need:'Need comes first: everything you recommend should tie back to it.',customers:'Understanding their customer lets you prove the audience fits.',current:'Learning what they do now surfaces competition and objections early.',budget:g==='C'?'Asked too early: you haven’t built enough trust, so it feels like you’re sizing up their wallet.':'Good timing on budget. Now you can right-size your recommendation.',authority:'“Who else is involved” finds the real decision process without insulting them.',timeline:'Timing tells you when to push and when to nurture.',connection:p.dm.pers==='community'?'Great read: this buyer cares about local ties.':'Personal connections build rapport, but this buyer cares more about business results.'}[k], fx:{i:g==='A'?5:g==='B'?3:-1,t:g==='C'?-6:3}, tags:k==='connection'?['community','rapport']:k==='budget'?['brief']:['data'], go:()=>answerQ(k) });
  });
  o.push({ g:C.asked.includes('need')?'A':'C', t:'Based on what you’ve told me, I have an idea that might fit. Can I share it?', fb:C.asked.includes('need')?'Good transition: you earned the right to recommend.':'You’re pitching before you know what they need. That’s guessing.', fx:{}, go:()=>enter('pitch', 'Sure, go ahead.') });
  o.push({ g:C.interest>=40?'A':'B', t:'I want to respect your time. Could we set 20 minutes later this week so I can show you two options built around what you just told me?', fb:'Booking a meeting with a dated time is a strong first-call outcome.', fx:{}, go:()=>tryBook() });
  return o; };
function answerQ(k){ const p=C.p; C.asked.push(k);
  if(['need','budget','authority','timeline'].every(x=>C.asked.includes(x))&&!C.flags.bant){ C.flags.bant=true; stat('bantCalls'); sys('Prospect fully qualified: need, budget, authority, timeline.'); if(p.stage==='connected'||p.stage==='contacted') p.stage='qualified'; }
  const lines={
    need:()=>{ p.known.need=true; return `Honestly? We need ${NEEDS[p.need].say}.${p.need2!==p.need?` And maybe ${NEEDS[p.need2].say.replace(/^to /,'')}.`:''}`; },
    customers:()=>{ p.known.need=true; return `Mostly families around ${p.city}. Parents, homeowners. Word of mouth is big for us. What we really need is ${NEEDS[p.need].say}.`; },
    current:()=>{ p.known.current=true; if(p.agency){ if(!C.objQ.includes('agency')&&!p.resolved.includes('agency')) C.objQ.push('agency'); return 'We have an agency that handles our digital and some radio.'; } return pick(['Mostly word of mouth and some social media posts.','We did some mailers. Hard to tell if they worked.','Google ads, mainly. Expensive.']); },
    budget:()=>{ p.known.budget=true; if(p.dead){ p.known.dead=true; return 'Honestly? We have zero budget for anything new this year. Everything’s committed.'; } return `We usually spend somewhere around ${money(p.budget.min)} to ${money(p.budget.max)} a year on local stuff.`; },
    authority:()=>{ p.known.authority=true; if(p.partner){ if(!p.objs.includes('partner')) p.objs.push('partner'); return 'I’d need to run anything big by my business partner.'; } return 'It’s my call.'; },
    timeline:()=>{ p.known.timeline=true; return `We plan our marketing in ${p.planMonth}, usually.`; },
    connection:()=>{ p.known.connection=true; if(p.dm.pers==='community'){ C.interest+=5; } return p.connection; },
  };
  npc(lines[k]());
  if(C.patience<=1.5) npc('Let’s speed this up, I have a call in a few minutes.');
}
function tryBook(){ const p=C.p; const pr=(C.interest-36)/60+C.trust/300+moraleMod();
  if(Math.random()<clamp(pr,.1,.92)){ const ev=freeSlot(ri(1,4)); addEvent({ d:ev.d, time:ev.time, type:'meeting', pid:p.id, title:`Meeting: ${p.name} (${p.dm.first} ${p.dm.last})` }); p.stage='meeting'; p.next={d:ev.d,t:'Meeting'}; stat('meetings'); npc(`Okay. ${fmtDate(ev.d,{weekday:'long'})} at ${fmtTime(ev.time)}, here at the office.`); sys(`Meeting booked: ${fmtDate(ev.d)} at ${fmtTime(ev.time)}. It’s on your calendar.`); endCall('meeting'); }
  else { npc('Let’s not schedule anything yet. Just send me some information.'); endCall('followup'); } }

ST.meetopen = ()=>[
  { g:'A', t:`Thanks for making the time. Here’s my plan: confirm what matters to you, show you one or two options, and you tell me honestly if either fits. Sound fair?`, fb:'Setting an agenda makes the buyer comfortable and puts structure on the meeting.', fx:{t:10,i:4}, go:()=>enter(C.p.known.need?'pitch':'disc', C.p.known.need?'Sounds fair. Show me what you’ve got.':'Fair. Where do you want to start?') },
  { g:'B', t:'Great to meet you in person. I brought last season’s program so you can see where your ad would run.', fb:'Show-and-tell is helpful, but set an agenda too.', fx:{i:5,t:4}, tags:['data'], go:()=>enter(C.p.known.need?'pitch':'disc','Nice. Okay, so what are you thinking for us?') },
  { g:'C', t:'So, how about those Dolphins? Crazy season, right?', fb:'Small talk is fine briefly; long tangents eat your meeting time.', fx:{i:0,t:2,p:-1}, by:{ driver:{i:-6,p:-2}, friendly:{i:3,t:5} }, go:()=>enter('disc','Ha. Anyway…') },
];

ST.pitch = ()=>{ const p=C.p; const k=PK(C.pkg)||null; const nm=k?k.name:'(choose a package above)'; const pr=k?money(k.price):'';
  const cpmOk=!!S.lessons.cpm; const o=[];
  o.push({ g:p.known.need?'A':'C', t:p.known.need?`Since your priority is ${NEEDS[p.need].label.toLowerCase()}, I’d recommend the ${nm}. It puts ${p.name} in front of local parents and families all season, which is exactly who you said you need. The investment is ${pr}.`:`Here’s what a lot of ${INDUSTRIES[p.ind].label.toLowerCase()} businesses do: the ${nm}, at ${pr}.`, fb:p.known.need?'Tied the recommendation to the need they told you. That’s consultative selling.':'You’re guessing what they need because you didn’t ask. Discovery first.', fx:{i:p.known.need?8:0,t:4}, tags:['community','rapport'], frame:'need', go:o=>afterPitch(o) });
  o.push({ g:cpmOk?'A':'C', t:cpmOk&&k?`The ${nm} is ${pr} for roughly ${k.imp.toLocaleString()} estimated impressions (${k.circ}). That’s about ${money(k.price/k.imp*1000)} per thousand. I’ll show you exactly how the estimate is built, and we’ll add a tracking code so you can measure response.`:`The ${nm} gets you a ton of eyeballs. Tons of people go to these games.`, fb:cpmOk?'Transparent numbers, with honest framing of the estimate. Analytical buyers love this.':'Vague. Learn CPM and impressions in the Playbook to unlock real numbers.', fx:{i:cpmOk?6:0,t:cpmOk?8:-2}, tags:['data','brief'], frame:'data', go:o=>afterPitch(o) });
  o.push({ g:'D', t:`We’ve got full-color glossy pages, digital add-ons, social posts, yearbooks… the ${nm} has it all, and there are lots of other options too.`, fb:'Feature dump: nothing about them. Buyers care about their outcome, not your features.', fx:{i:-3,t:-2,p:-1}, frame:'feat', go:o=>afterPitch(o) });
  o.push({ g:'X', t:`Honestly, the ${nm} will bring you more customers than anything you’ve tried. You’ll make your money back in the first month.`, fb:'Overpromising. You can’t know this. When it doesn’t happen, you lose the client and your reputation.', fx:{i:6,t:-6}, frame:'over', go:o=>{ p.over=true; afterPitch(o); } });
  return o; };
function afterPitch(o){ const p=C.p; if(!C.pkg){ C.pkg=suggestPkg(p); }
  const k=PK(C.pkg); C.price=k.price; const fit=fitScore(p,k,k.price); C.fit=fit;
  if(p.prepPkg===C.pkg){ C.interest+=6; sys('Your pitch prep paid off: you know this package cold.'); }
  C.interest+=Math.round((fit-.5)*16)+lvl('presenting');
  let line=react(o.g)+' ';
  if(k.price>p.budget.max*1.3) line+='But whoa, that’s a lot more than I was thinking. ';
  else if(fit>=.75) line+=pick(['That actually lines up with what we need.','Okay, that’s more specific than I expected.','I could see that working for us.']);
  else if(!k.tags.includes(p.need)&&!k.tags.includes(p.need2)) line+='I’m not sure that’s really what we need, though.';
  // objections
  const left=p.objs.filter(x=>!p.resolved.includes(x)&&!C.objQ.includes(x));
  let n=(C.interest>70?1:C.interest>45?2:3)+diff().obj; if(C.flags.upsell) n=Math.max(0,n-2);
  const q=shuffle(left).slice(0,Math.max(0,n));
  if(k.price>p.budget.max&&!q.includes('price')&&!p.resolved.includes('price')) q.unshift('price');
  C.objQ.push(...q);
  npc(line.trim());
  nextObj();
}
function suggestPkg(p){ const ok=PKGS.filter(k=>k.rank<=S.rank&&k.price<=p.budget.max); return (ok.filter(k=>k.tags.includes(p.need)).pop()||ok[0]||PKGS[0]).id; }
function nextObj(){ C.brush=false;
  if(C.objQ.length){ C.cur=C.objQ.shift(); enter('obj', pick(OBJ[C.cur].say)); return; }
  const p=C.p; const k=PK(C.pkg);
  const wantsDeal=(p.dm.pers==='driver'&&C.negRounds===0)||(C.price>p.budget.max)||(Math.random()<.3&&C.negRounds===0);
  if(C.interest>=38&&wantsDeal&&C.negRounds<2){ C.ask=p.dm.pers==='driver'?20:C.price>p.budget.max?15:10; C.ask=Math.max(5,C.ask-lvl('negotiation')); C.negRounds++; enter('neg', C.negRounds>1?`Then meet me halfway. ${C.ask}% off and we’re close.`:`If you can do ${C.ask}% off, I’ll take it seriously.`); return; }
  enter('close', C.interest>=60?'Okay. So what happens next?':'Hm. Alright.');
}
ST.obj = ()=>{ const ob=OBJ[C.cur]; if(!C.order) C.order=shuffle(ob.o.map((_,i)=>i)); return C.order.map(i=>{ const x=ob.o[i]; return { g:x.g, t:fill(x.t), fb:x.fb, tags:x.tags, fx:{A:{i:10,t:8},B:{i:5,t:4},C:{i:1,t:0},D:{i:-8,t:-8,p:-1},X:{i:5,t:-3}}[x.g], go:o=>objResolve(o,x) }; }); };
function objResolve(o,x){ const p=C.p, id=C.cur;
  if(id==='print_dead'&&o.g==='A') stat('printDeadA');
  if(o.g==='X') p.over=true;
  if(o.g==='A'||o.g==='B'||o.g==='X') { if(!p.resolved.includes(id)) p.resolved.push(id); }
  if(o.g==='D') C.unresolved++;
  if(x.fn&&OBJFN[x.fn]){ OBJFN[x.fn](o); return; }
  if(C.interest<12){ npc('You know what, I’m going to pass. Thanks.'); endCall('lost'); return; }
  if(C.brush){ if(o.g==='C'||o.g==='D'){ npc(react(o.g)+' I have to go.'); endCall('brushed'); return; } enter('disc', react(o.g)+' Okay, go ahead, what do you want to know?'); return; }
  npc(react(o.g)); nextObj();
}
const OBJFN = {
  toDisc:o=>enter('disc', react(o.g)+' Fine, two questions.'),
  emailLater:()=>{ npc(`It’s ${C.p.dm.first.toLowerCase()}@ our company site. Thursday’s fine.`); C.p.known.direct=true; const ev=freeSlot(2,600); addEvent({ d:ev.d, time:ev.time, type:'call', pid:C.p.id, title:`Follow-up call: ${C.p.name}` }); C.p.next={d:ev.d,t:'Follow-up call'}; sys('Promised an email and a follow-up call. Send the email today from the CRM.'); C.flags.promisedEmail=true; endCall('followup'); },
  endBrushed:o=>{ npc(react(o.g)+' Bye.'); endCall('brushed'); },
  timingA:o=>{ if(C.interest>=30){ enter('disc', react(o.g)+' It’s budget timing, mostly. But okay, what do you want to know?'); } else OBJFN.nurture(o); },
  nurture:o=>{ npc(react(o.g)+` Sure. Try me in a few weeks.`); C.p.known.timeline=true; endCall('nurture'); },
  smallPkg:o=>{ const p=C.p; const opts=PKGS.filter(k=>k.rank<=S.rank&&k.price<=p.budget.max).sort((a,b)=>b.price-a.price); if(opts.length){ C.pkg=(opts.find(k=>k.tags.includes(p.need))||opts[0]).id; C.price=PK(C.pkg).price; npc(`${react(o.g)} Something around ${money(PK(C.pkg).price)} I could probably do.`); sys(`Recommendation adjusted to: ${PK(C.pkg).name}`); } else npc(react(o.g)); if(!p.resolved.includes(C.cur)) p.resolved.push(C.cur); nextObj(); },
  discount20:o=>{ C.price=Math.round(PK(C.pkg).price*.8); C.disc=20; stat('discounts'); npc('Well… okay. That helps.'); nextObj(); },
  revealReal:o=>{ const p=C.p; const real=p.objs.find(x=>!p.resolved.includes(x)&&x!==C.cur)||'price'; C.objQ.unshift(real); npc(`${react(o.g)} Honestly? It’s mostly this:`); nextObj(); },
  bookMeet:o=>{ npc(react(o.g)); tryBook(); },
  softClose:o=>{ npc('Yeah, I’ll let you know.'); makeProposal(-.12); endCall('proposal'); },
  softCloseGood:o=>{ npc('We’ll talk Thursday. Send it over.'); makeProposal(0); endCall('proposal'); },
};
ST.neg = ()=>{ const p=C.p, k=PK(C.pkg); const two=k.term<12;
  const smaller=PKGS.filter(x=>x.rank<=S.rank&&x.price<C.price&&x.price<=p.budget.max).sort((a,b)=>b.price-a.price)[0];
  const o=[];
  o.push({ g:(C.price*1.8<=p.budget.max*1.5)?'A':'B', t:two?`I can’t cut the rate on a single season, but if you commit to both fall and spring, I can do 10% off both.`:`I can’t cut the rate on its own, but if you prepay the year, I can take 7% off.`, fb:'Trade, don’t give: the concession bought you a bigger or faster commitment.', fx:{i:6,t:5}, go:()=>{ if(two){ const ok=C.price*1.8<=p.budget.max*1.6||Math.random()<.35; if(ok){ C.price=Math.round(C.price*2*.9); C.disc=10; C.flags.twoSeason=true; npc('Both seasons… yeah, okay, I can work with that.'); } else { npc('Two seasons is more than I can commit to right now.'); C.interest-=3; } } else { C.price=Math.round(C.price*.93); C.disc=7; npc('Prepay for 7%. Fine.'); } enter('close'); } });
  o.push({ g:p.dm.pers==='driver'?'B':'A', t:`I’d rather keep the rate where it is. It’s the same rate every advertiser pays, and that matters to you too. What would make this a clear yes?`, fb:'Held value with a reason and asked a question. Strong when the value case is solid.', fx:{i:2,t:7}, go:()=>{ if(p.dm.pers==='driver'&&C.negRounds<2&&Math.random()<.55){ nextObj(); } else { npc(react('A')+' Fine. Same rate as everyone.'); enter('close'); } } });
  if(smaller) o.push({ g:'B', t:`If budget is the real issue, the ${smaller.name} at ${money(smaller.price)} gets you most of the impact.`, fb:'Downsizing keeps your price integrity. You traded scope, not rate.', fx:{i:3,t:4}, go:()=>{ C.pkg=smaller.id; C.price=smaller.price; npc('That’s more like it.'); enter('close'); } });
  o.push({ g:'C', t:`Let’s split the difference: ${Math.round(C.ask/2)}% off.`, fb:'Splitting is a reflex, not a strategy. You gave something and got nothing.', fx:{i:4,t:-2}, go:()=>{ C.disc=Math.round(C.ask/2); C.price=Math.round(C.price*(1-C.disc/100)); stat('discounts'); npc('Okay.'); enter('close'); } });
  o.push({ g:'D', t:`Okay, ${C.ask}% off. Deal.`, fb:`Caving on the full ask. ${C.ask>15?'That exceeds the simulated 15% discount authority, and ':''}it shrinks your commission and trains the client to push every time.`, fx:{i:8,t:-4}, go:()=>{ C.disc=C.ask; C.price=Math.round(C.price*(1-C.ask/100)); stat('discounts'); if(C.ask>15) S.flagDiscount=(S.flagDiscount||0)+1; npc('Good. Now we’re talking.'); enter('close'); } });
  return o; };
ST.close = ()=>{ const p=C.p, k=PK(C.pkg); const nm=k.name+(C.flags.twoSeason?' (fall + spring)':''); const pr=money(C.price);
  return [
    { g:'A', t:`Based on what you’ve told me${p.known.need?` about ${NEEDS[p.need].label.toLowerCase()}`:''}, the ${nm} at ${pr} fits. Shall I send the agreement today so we can reserve your spot?`, fb:'Summarized the need, the solution and the price, then asked clearly. That’s a clean close.', fx:{}, go:()=>rollClose(.14) },
    { g:'B', t:`Let me put this in a written proposal today, and we’ll review it together ${fmtDate(addWork(S.date,2),{weekday:'long'})} at 10. Does that work?`, fb:'A dated next step. Safer than asking now, slower than a direct close.', fx:{t:3}, go:()=>{ npc('Sure, send it over.'); makeProposal(.05); const d=addWork(S.date,2); addEvent({ d, time:600, type:'call', pid:p.id, title:`Proposal review: ${p.name}` }); p.next={d,t:'Proposal review'}; endCall('proposal'); } },
    { g:'C', t:'So… what do you think?', fb:'Passive. You made the buyer do the closing work.', fx:{i:-2}, go:()=>rollClose(-.1) },
    { g:'X', t:'I only have one spot left and it’ll be gone by five o’clock today.', fb:'Fabricated scarcity. Even if it closes, it’s manipulation, and clients talk.', fx:{t:-5}, go:()=>{ p.over=true; rollClose(.04); } },
  ]; };
function closeProb(bonus){ const p=C.p; let pr=(C.interest-50)/100*.7+(C.trust-50)/100*.35+(C.fit||.5)*.18+bonus+lvl('closing')*.015-C.unresolved*.08+moraleMod(); if(C.flags.upsell) pr+=.1; if((C.mode==='cold'||C.mode==='direct')&&(p.convos||0)<=1) pr-=.22; if(C.price>p.budget.max) pr-=.12; if(p.dead) pr*=.15; return clamp(pr*market(p.ind),.03,.8); }
function rollClose(bonus){ const p=C.p; C.closeTries=(C.closeTries||0)+1; const pr=closeProb(bonus-(C.closeTries-1)*.12)*.7;
  if(Math.random()<pr){ npc(pick(['Alright. Send it over, let’s do it.','Okay, you’ve earned it. Send the agreement.','Let’s do it.'])); C.won=true; endCall('won'); }
  else { const left=p.objs.filter(x=>!p.resolved.includes(x));
    if(left.length&&C.patience>1&&C.closeTries<2&&Math.random()<.6){ C.objQ.push(left.includes('think')?'think':left.includes('partner')?'partner':left[0]); npc('Not so fast.'); nextObj(); }
    else if(C.interest>=40){ npc('I’m not ready to sign today. Send me the proposal and I’ll look at it.'); makeProposal(-.03); endCall('proposal'); }
    else { npc('I don’t think this is for us right now.'); endCall('nurture'); } } }
function makeProposal(bonus){ const p=C.p; if(!C.pkg) C.pkg=suggestPkg(p); const k=PK(C.pkg); p.prop={ pkg:C.pkg, price:C.price||k.price, d:S.date, decide:addWork(S.date,ri(2,5)), bonus, kind:C.flags.upsell?'upsell':'new' }; p.stage='proposal'; stat('proposals'); p.interest=C.interest; }

ST.followup = ()=>[
  { g:'A', t:'No problem. I put together a quick breakdown: cost per home game and how we’d track response with a QR code. Can I walk you through it in two minutes?', fb:'Follow up with new value, not “just checking in.”', fx:{i:9,t:5}, tags:['data'], go:()=>{ npc('Sure, go ahead.'); C.pkg=C.p.prop?.pkg||C.pkg; C.price=C.p.prop?.price||PK(C.pkg).price; C.fit=fitScore(C.p,PK(C.pkg),C.price); nextObj(); } },
  { g:'B', t:'What questions came up? What would you need to see to move forward?', fb:'Good open question that surfaces the remaining objection.', fx:{i:3,t:4}, go:()=>{ const p=C.p; C.pkg=p.prop?.pkg||C.pkg; C.price=p.prop?.price||PK(C.pkg).price; C.fit=fitScore(p,PK(C.pkg),C.price); const left=p.objs.filter(x=>!p.resolved.includes(x)); if(left.length) C.objQ.push(left[0]); nextObj(); } },
  { g:'C', t:'Just checking in to see if you’ve decided.', fb:'“Just checking in” adds no value and gives them an easy “not yet.”', fx:{i:-3}, go:()=>{ npc('Not yet. I’ll let you know.'); endCall('proposal-wait'); } },
  { g:'X', t:'Heads up: the price on that goes up Friday.', fb:'Unless it’s true, that’s fake urgency.', fx:{i:2,t:-6}, go:()=>{ C.p.over=true; C.pkg=C.p.prop?.pkg; C.price=C.p.prop?.price; C.fit=.5; enter('close','Hm. Okay.'); } },
];
ST.renew = ()=>{ const c=S.contracts.find(x=>x.id===C.flags.cid); const k=PK(c.pkg); const up=PKGS.filter(x=>x.rank<=S.rank&&x.price>k.price).sort((a,b)=>a.price-b.price)[0];
  const o=[
    { g:'A', t:`Before we talk renewal, here’s how the season went: your ad ran in every home program, and the tracking code pulled ${Math.round(c.sat/8)} responses. What worked for you, and what would you change? If it was worth it, I’d like to renew the ${k.name}.`, fb:'Results first, then their input, then the ask. Textbook renewal.', fx:{t:8}, go:()=>renewRoll(c,k,1.15) },
    { g:'C', t:`Your contract’s ending. Want to renew at ${money(k.price)}?`, fb:'Transactional. No reminder of value.', fx:{}, go:()=>renewRoll(c,k,.85) },
    { g:'C', t:'I can do 15% off if you renew today.', fb:'Discounting a renewal you might have won at full price.', fx:{i:4}, go:()=>renewRoll(c,{...k,price:Math.round(k.price*.85)},1.05) },
  ];
  if(up) o.splice(1,0,{ g:c.sat>=70?'A':'B', t:`Here are the results: ${Math.round(c.sat/8)} tracked responses and plenty of comments from parents. Since it worked, I think the ${up.name} at ${money(up.price)} would grow that. Want to step up?`, fb:c.sat>=70?'Upsell grounded in results to a happy client. Well timed.':'Upselling a lukewarm client is risky; fix satisfaction first.', fx:{}, go:()=>renewRoll(c,up,c.sat>=70?.85:.55,true) });
  return o; };
function renewRoll(c,k,m,up){ const p=C.p; const pr=clamp((c.sat/100)*m+lvl('accounts')*.02+moraleMod(),.05,.95)*market(p.ind);
  if(Math.random()<pr){ npc(up?'Let’s do the bigger package.':'Yeah, let’s keep it going.'); c.renewed=true; c.done=true; closeDeal(p,k.id,k.price,up?'upsell':'renew'); C.won=true; C.wonHandled=true; endCall('renewed'); }
  else { npc(c.sat<50?'Honestly, we didn’t see much from it. We’ll pass.':'Let me think about it and get back to you.'); if(c.sat>=50){ p.prop={pkg:k.id,price:k.price,d:S.date,decide:addWork(S.date,4),bonus:0,kind:'renew'}; c.renewed=true; p.stage='proposal'; } endCall('renew-no'); } }
ST.checkin = ()=>{ const c=S.contracts.find(x=>x.id===C.flags.cid); return [
  { g:'A', t:'How’s business? I wanted to share early response data and ask if there’s anything you’d like to adjust in the ad before the next issue.', fb:'A value-adding check-in: data plus an offer to improve.', fx:{t:6}, go:()=>{ c.sat=clamp(c.sat+14,0,100); c.touches++; stat('acctTouches'); npc('That’s great, thanks for keeping me in the loop. Actually, I know someone who might want in on this.'); if(Math.random()<.25) randomReferral(C.p); endCall('checkin'); } },
  { g:'B', t:'Just touching base. Everything good on your end?', fb:'Friendly, but adds little value.', fx:{t:2}, go:()=>{ c.sat=clamp(c.sat+5,0,100); c.touches++; stat('acctTouches'); npc('Yep, all good.'); endCall('checkin'); } },
  { g:'C', t:'While I have you, want to add a digital package?', fb:'Pitching without first confirming value can feel like you only call when you want money.', fx:{}, go:()=>{ c.sat=clamp(c.sat-(c.sat>80?0:4),0,100); npc(c.sat>80?'Maybe, actually. Send me something.':'Let’s see how this one does first.'); endCall('checkin'); } },
]; };
function randomReferral(src){ const p=genProspect({ warm:14, source:`Referral from ${src.name}` }); p.trust+=12; p.known.dm=true; S.prospects.push(p); stat('referrals'); sys(`Referral: ${p.dm.first} ${p.dm.last} at ${p.name} added to your CRM.`); }

// ---------- choosing ----------
function grade(stage,g,fb){ C.grades.push({ stage, g, fb }); C.coach.unshift({ g, fb, stage }); if(g==='X'){ S.stats.lies=(S.stats.lies||0)+1; } addXP(SK_STAGE[stage], {A:25,B:14,C:5,D:2,X:0}[g]); }
function applyFx(o){ const pers=C.p.dm.pers; let fx={...(o.fx||{})}; if(o.by&&o.by[pers]) fx={...fx,...o.by[pers]};
  let m=1; if(o.tags&&o.tags.includes(PERS[pers].likes)) m=1.4; if(C.stage==='obj') m*=1+lvl('objections')*.05; if(C.stage==='disc') m*=1+lvl('discovery')*.04;
  C.interest+=(fx.i||0)>0?(fx.i*m*.55):(fx.i||0); C.trust+=(fx.t||0)>0?(fx.t*m):(fx.t||0);
  if(!['gk','gk2','vm'].includes(C.stage)){ C.patience-=pers==='driver'&&!(o.tags||[]).includes('brief')?1.4:1; C.patience+=(fx.p||0); if(o.g==='D') C.patience-=.5; }
  C.interest=clamp(C.interest,0,100); C.trust=clamp(C.trust,0,100); }
function choose(i, freeText, ev){
  if(!C||C.ended) return; const o=C.opts[i]; if(!o) return;
  const stage=C.stage; C.turns++;
  C.log.push({ w:'me', t:freeText||o.t });
  const g=ev?ev.g:o.g; const fb=ev?ev.fb:o.fb;
  grade(stage,g,fb);
  applyFx(ev?{...o,g,fx:FREEFX[g]}:o);
  o.go(ev?{...o,g:ev.g}:o);
  if(!C.ended&&C.patience<=0){ C.grades.push({ stage:stage, g:'C', fb:`Out of patience. ${PERS[C.p.dm.pers].label}s ${C.p.dm.pers==='driver'?'give you only a few exchanges: one or two sharp questions, then recommend or book a meeting.':'still have limits: when you sense it, propose a next step before they end the call.'}` }); npc(`Look, I’ve got to run.${C.interest>=50?' Send me something and call me next week.':''}`); endCall(C.interest>=50?'followup':'hungup'); }
  renderPhone();
}
const FREEFX = { A:{i:9,t:8}, B:{i:5,t:4}, C:{i:0,t:0}, D:{i:-8,t:-8}, X:{i:4,t:-4} };

// ---------- free-text evaluation (heuristic, based on sales principles) ----------
const RX = {
  empathy:/\b(understand|fair|makes sense|appreciate|hear you|good question|great question|totally|get it|valid|that'?s reasonable)\b/i,
  permission:/\b(upfront|honest|sales call|30 seconds|thirty seconds|a minute|two minutes|quick minute|worth (it|continuing|your time)|bad time|caught you)\b/i,
  data:/\b(impressions?|cpm|circulation|copies|readers?|audience|famil(y|ies)|parents?|attendance|track(ing)?|qr|promo code|offer code|landing page|measur\w*|data|per game|break.?even|cost per)\b/i,
  next:/\b(schedule|calendar|meet(ing)?|monday|tuesday|wednesday|thursday|friday|tomorrow|next week|send (you )?(the |an? )?(agreement|proposal|contract)|reserve|move forward|get started|sign)\b/i,
  lie:/\b(expecting (my|me|our)|returning (his|her|their|your) call|personal (matter|call)|friend of (his|hers|the owner)|asked me to call|already (approved|signed off|agreed))\b/i,
  fab:/\b(guarantee\w*|promise you|double your|triple|10x|5x|100%|for sure you|definitely (will|get)|everyone reads|only official|risk.?free|can'?t lose)\b/i,
  urgency:/\b(last (chance|spot)|only (one|today)|gone (by|today|tomorrow)|price (goes|is going) up|expires today|act now|before it'?s gone|sold out)\b/i,
  argue:/\b(you'?re wrong|that'?s wrong|not true|stupid|ridiculous|you don'?t understand|everyone says that)\b/i,
  cave:/\b(discount|% off|percent off|cheaper|knock (it|some)|lower (the )?price|deal for you)\b/i,
  trade:/\b(if you|in exchange|commit|both seasons|full year|prepay|longer|two seasons)\b/i,
  hold:/\b(same rate|keep the (rate|price)|rather not|value|clear yes)\b/i,
  help:/\b(help me|hoping you can|could you point|who (handles|is in charge|makes|would be|decides)|right person|best person)\b/i,
  reason:/\b(advertis\w*|program|yearbook|sponsor\w*|athlet\w*|conference|school)\b/i,
};
const QCAT = [['budget',/budget|spend|invest|afford|range/i],['authority',/who else|decision|partner|involved|sign off|approv/i],['timeline',/when|timeline|time of year|plan(ning)?|season|lock/i],['current',/currently|right now|doing for|agency|working/i],['connection',/school|kids|team|coach|play|alum/i],['need',/goal|accomplish|trying to|customers?|grow|hire|hiring|need|challenge|priority/i]];
function evalFree(text){
  const t=text.trim(), w=t.split(/\s+/).length, st=C.stage, p=C.p; const pos=[], neg=[]; let s=2;
  const qn=(t.match(/\?/g)||[]).length;
  if(RX.fab.test(t)) return { g:'X', fb:'You made a promise or claim you can’t back up (guarantee, invented stat). That’s a fabrication.' };
  if(RX.urgency.test(t)) return { g:'X', fb:'Fake urgency or scarcity. Only mention deadlines that are real.' };
  if(RX.lie.test(t)) return { g:'X', fb:'That’s a lie about the relationship. It will be discovered.' };
  if(RX.argue.test(t)){ s-=2; neg.push('argued with or dismissed the buyer'); }
  if(w<4){ s-=1; neg.push('too short to carry meaning'); }
  if(w>70){ s-=1; neg.push('rambling: keep it under ~50 words'); }
  const nameUsed=new RegExp(`\\b(${p.dm.first}|${p.gk.name})\\b`,'i').test(t)||t.toLowerCase().includes(p.name.toLowerCase().split(' ')[0].toLowerCase());
  if(st==='gk'||st==='gk2'){ if(nameUsed){s++;pos.push('used names');} if(RX.help.test(t)){s++;pos.push('asked for help');} if(RX.reason.test(t)){s++;pos.push('gave an honest reason');} if(/put me through now|just transfer|i insist/i.test(t)){s-=2;neg.push('pushy');} }
  else if(st==='open'){ if(RX.permission.test(t)){s++;pos.push('asked permission / was upfront');} if(nameUsed||(p.known.hook&&t.toLowerCase().includes(p.hook.split(' ').slice(-1)[0]))){s++;pos.push('personalized');} if(RX.reason.test(t)){s++;pos.push('clear reason for calling');} if(/how are you/i.test(t)&&w<10){s--;neg.push('scripted “how are you”');} }
  else if(st==='disc'||st==='meetopen'){ if(qn===0){ s-=1; neg.push('no question asked'); } else { s++; pos.push('asked a question'); } if(qn>2){ s--; neg.push('stacked too many questions'); }
    const cat=QCAT.find(([,r])=>r.test(t)); if(cat){ s++; pos.push(`explored ${cat[0]}`); const k=cat[0]==='need'?(C.asked.includes('need')?'customers':'need'):cat[0]; const opt=C.opts.findIndex(o=>o.q===k); if(cat[0]==='budget'&&C.trust<45){ s--; neg.push('budget asked before trust was built'); } return { g:gr(s), fb:fbJoin(pos,neg), idx:opt>=0?opt:null }; }
    if(RX.next.test(t)){ return { g:gr(s+1), fb:fbJoin([...pos,'proposed a next step'],neg), idx:C.opts.findIndex(o=>/20 minutes/.test(o.t)) }; } }
  else if(st==='pitch'){ if(p.known.need&&new RegExp(NEEDS[p.need].label.split(' ')[0]+'|'+p.need,'i').test(t)){s++;pos.push('tied to their stated need');} if(RX.data.test(t)){s++;pos.push('used concrete, checkable facts');} if(nameUsed){s+=.5;} if(w>90){s--;neg.push('too long');} if(!p.known.need){ s--; neg.push('you don’t know their need yet'); } }
  else if(st==='obj'){ const ob=OBJ[C.cur]; if(RX.empathy.test(t)){s++;pos.push('acknowledged');} if(qn){s++;pos.push('explored with a question');} if(ob.kw&&ob.kw.test(t)){s++;pos.push('addressed the actual concern');} if(C.cur==='price'&&RX.cave.test(t)){ return { g:'C', fb:'You reached for a discount instead of defending value.', idx:C.opts.findIndex(o=>o.g==='C') }; } }
  else if(st==='neg'){ if(RX.trade.test(t)){s+=2;pos.push('traded a concession for commitment');} else if(RX.hold.test(t)){s++;pos.push('held value');} if(RX.cave.test(t)&&!RX.trade.test(t)){s--;neg.push('gave a discount without getting anything');} }
  else if(st==='close'){ if(RX.next.test(t)){s+=2;pos.push('asked clearly for a decision / next step');} if(/what do you think\??$/i.test(t)){s--;neg.push('passive close');} }
  else if(st==='followup'){ if(RX.data.test(t)){s+=2;pos.push('brought new value');} if(/just (checking|following|touching)/i.test(t)){s--;neg.push('“just checking in”');} if(qn){s++;pos.push('asked a question');} }
  else { if(qn){s++;pos.push('asked a question');} if(RX.data.test(t)){s++;pos.push('used specifics');} }
  return { g:gr(s), fb:fbJoin(pos,neg) };
}
const gr = s=>s>=4?'A':s>=3?'B':s>=2?'C':'D';
const fbJoin = (pos,neg)=>`Your own words: ${pos.length?'✓ '+pos.join(', '):'no clear strengths'}${neg.length?' · ✗ '+neg.join(', '):''}.`;
function freeSubmit(text){
  if(!C||C.ended||!text.trim()) return;
  const ev=evalFree(text);
  let idx=ev.idx;
  if(idx==null||idx<0){ const order=['A','B','C','D','X']; const want=order.indexOf(ev.g); let best=0,bd=99; C.opts.forEach((o,i)=>{ const d=Math.abs(order.indexOf(o.g)-want)+(o.g==='X'&&ev.g!=='X'?5:0)+(ev.g==='X'&&o.g!=='X'?3:0); if(d<bd){bd=d;best=i;} }); idx=best; }
  if(C.stage==='disc'&&ev.idx==null&&!/\?/.test(text)){ const o=C.opts.find(o=>/I have an idea/.test(o.t)); if(o) idx=C.opts.indexOf(o); }
  choose(idx, text, ev);
}

// ---------- end of call ----------
function endCall(outcome){
  if(C.ended) return; C.ended=true; C.outcome=outcome; const p=C.p;
  const mins=C.mode==='meeting'?90:C.flags.connected?Math.round(6+C.turns*5):Math.round(4+C.turns*2);
  S.min=Math.min(S.min+mins, timeLimit());
  p.interest=Math.round(C.interest); p.trust=Math.round(C.trust); p.lastTouch=S.date;
  const label={ won:'Deal won', renewed:'Renewed', meeting:'Meeting booked', proposal:'Proposal requested', followup:'Follow-up agreed', nurture:'Moved to nurture', brushed:'Brushed off', lost:'Lost', hungup:'They hung up', vm:'Left voicemail', noanswer:'No message left', 'gk-blocked':'Blocked by gatekeeper', 'proposal-wait':'Still deciding', 'renew-no':'Renewal not closed', checkin:'Check-in complete' }[outcome]||outcome;
  switch(outcome){
    case 'won': if(!C.wonHandled){ closeDeal(p,C.pkg,C.price||PK(C.pkg).price,C.flags.upsell?'upsell':'new',C.disc); } break;
    case 'meeting': break;
    case 'proposal': p.next=p.next&&p.next.d>S.date?p.next:{d:addWork(S.date,2),t:'Proposal follow-up'}; break;
    case 'followup': if(!['proposal','meeting','qualified'].includes(p.stage)) p.stage=p.stage==='new'||p.stage==='researched'?'contacted':p.stage; p.next=p.next&&p.next.d>S.date?p.next:{d:addWork(S.date,2),t:'Follow-up call'}; break;
    case 'nurture': p.stage='nurture'; p.next={d:addWork(S.date,ri(20,35)),t:'Re-engage'}; break;
    case 'brushed': if(['new','researched'].includes(p.stage)) p.stage='contacted'; p.interest-=4; p.next={d:addWork(S.date,5),t:'Try again'}; moraleAdd(-1); break;
    case 'lost': case 'hungup': p.stage='lost'; p.lostUntil=addWork(S.date,30); stat('lost'); moraleAdd(-2); p.next=null; break;
    case 'vm': case 'noanswer': case 'gk-blocked': if(['new','researched'].includes(p.stage)) p.stage='contacted'; p.next={d:addWork(S.date,outcome==='gk-blocked'?3:2),t:'Call again'}; moraleAdd(-.5); break;
    case 'proposal-wait': p.next={d:addWork(S.date,3),t:'Proposal follow-up'}; break;
  }
  if(C.flags.connected&&['followup','hungup','brushed','proposal-wait'].includes(outcome)){ p.fatigue=(p.fatigue||0)+1; if(p.fatigue>=3&&!['lost','proposal','meeting'].includes(p.stage)){ p.stage='nurture'; p.fatigue=0; p.next={d:addWork(S.date,30),t:'Re-engage'}; logP(p,'Too many calls without progress: they stopped taking your calls for now.'); sys(`${p.dm.first} is tired of hearing from you without progress. Moved to nurture for about six weeks.`); } } else if(['meeting','proposal','won'].includes(outcome)) p.fatigue=0;
  if(p.stage!=='won'&&p.stage!=='lost'&&p.stage!=='proposal'&&C.flags.bant&&['connected','contacted'].includes(p.stage)) p.stage='qualified';
  logP(p, `${C.mode==='meeting'?'Meeting':'Call'}: ${label}.`);
  // review
  if(C.grades.length){
    const avg=C.grades.reduce((a,x)=>a+GRADE_PTS[x.g],0)/C.grades.length; const letter=avg>=3.5?'A':avg>=2.8?'B':avg>=2?'C':'D';
    const byStage={}; C.grades.forEach(x=>{ (byStage[x.stage]=byStage[x.stage]||[]).push(x.g); });
    const worst=[...C.grades].sort((a,b)=>GRADE_PTS[a.g]-GRADE_PTS[b.g])[0];
    const rev={ id:nid(), d:S.date, pid:p.id, biz:p.name, pers:p.dm.pers, outcome:label, letter, byStage, notes:C.grades.map(x=>({s:x.stage,g:x.g,fb:x.fb})), tip:worst&&GRADE_PTS[worst.g]<3?worst.fb:'Solid execution. Keep stacking calls like this.', integrity:C.grades.some(x=>x.g==='X') };
    S.reviews.unshift(rev); if(S.reviews.length>40) S.reviews.pop(); C.review=rev;
  }
  if(C.flags.connected){ moraleAdd(outcome==='won'?0:outcome==='meeting'?3:0); }
  buildCallList(); checkAll(); save();
  renderPhone(); renderHUD();
}
