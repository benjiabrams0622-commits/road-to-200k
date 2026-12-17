// ===== Static game data =====
// Everything here is FICTIONAL or SIMULATED unless a lesson marks it "Industry knowledge".
const CO_DEFAULT = 'Strategic Value Advertising';
const COACH = { name: 'Frank Moretti', title: 'Sales Manager (fictional character)' };
const PUB = { conf: 'Gold Coast Prep Conference', schools: ['Coral Mesa High', 'Pelican Point High', 'Seagrape Valley High', 'Banyan Shores High'] };

const FIRST = ['Mike','Sarah','Carlos','Jen','Tom','Lisa','Dave','Maria','Rob','Angela','Chris','Nicole','Steve','Rachel','Luis','Karen','Greg','Tanya','Paul','Denise','Andre','Megan','Victor','Holly','Darnell','Kim','Ray','Elena'];
const LAST = ['Alvarez','Brennan','Cho','Dawson','Esposito','Fitzgerald','Garza','Hollis','Iverson','Jacobs','Kowalski','Lindqvist','McAllister','Novak','Ortega','Petrakis','Quinlan','Rourke','Sandoval','Thibodeaux','Underwood','Vance','Whitaker','Yoder','Ambrose','Castellano'];
const GKN = ['Brenda','Kayla','Marcus','Tiffany','Jasmine','Doreen','Kyle','Ashley','Gloria','Trevor','Monique','Dylan'];
const CITIES = ['Boca Raton','Delray Beach','Boynton Beach','Deerfield Beach','Coral Springs','Pompano Beach','Lake Worth Beach','Parkland','Jupiter','West Palm Beach'];

// Simulated catalog. Prices, circulation and impressions are game assumptions.
const PKGS = [
  { id:'q_prog', name:'Football program — quarter page', type:'print', price:1295, imp:30000, circ:'2,500 copies × 6 home games', tags:['awareness','community','families'], rank:0, term:6 },
  { id:'h_prog', name:'Football program — half page', type:'print', price:2295, imp:30000, circ:'2,500 copies × 6 home games', tags:['awareness','community','families'], rank:0, term:6 },
  { id:'f_prog', name:'Football program — full page', type:'print', price:3995, imp:30000, circ:'2,500 copies × 6 home games', tags:['awareness','community','families','recruiting'], rank:0, term:6 },
  { id:'bc_prog', name:'Football program — back cover', type:'print', price:6995, imp:30000, circ:'2,500 copies × 6 home games, premium spot', tags:['awareness','community','families','recruiting'], rank:0, term:6 },
  { id:'yb_h', name:'Athletics yearbook — half page', type:'print', price:1795, imp:5000, circ:'1,600 keepsake copies', tags:['community','families'], rank:0, term:12 },
  { id:'yb_f', name:'Athletics yearbook — full page', type:'print', price:2995, imp:5000, circ:'1,600 keepsake copies', tags:['community','families','recruiting'], rank:0, term:12 },
  { id:'d_ban', name:'Digital — team site banner (season)', type:'digital', price:1950, imp:120000, circ:'Season-long rotation on 4 team sites', tags:['awareness','leads'], rank:0, term:6 },
  { id:'d_soc', name:'Digital — sponsored social + newsletter', type:'digital', price:2750, imp:150000, circ:'12 sponsored posts + 6 newsletter slots', tags:['leads','awareness','recruiting'], rank:0, term:6 },
  { id:'b_var', name:'Varsity bundle — ½ program + ½ yearbook + banner', type:'bundle', price:5495, imp:155000, circ:'Print + yearbook + digital', tags:['awareness','community','families','leads'], rank:0, term:12 },
  { id:'b_cha', name:'Championship bundle — full program + full yearbook + social + banner', type:'bundle', price:9800, imp:305000, circ:'Print + yearbook + social + digital', tags:['awareness','community','families','leads','recruiting'], rank:0, term:12 },
  { id:'c_plat', name:'Conference platinum — back covers at 4 schools + digital', type:'bundle', price:18500, imp:320000, circ:'4 schools × 2,500 copies × 6 games + digital', tags:['awareness','community','families','leads','recruiting'], rank:2, term:12 },
  { id:'s_pres', name:'Presenting partner — conference-wide print + digital, full year', type:'bundle', price:34000, imp:900000, circ:'All conference programs, yearbooks and digital', tags:['awareness','community','families','leads','recruiting'], rank:3, term:12 },
];

const NEEDS = {
  awareness: { label:'Brand awareness', say:'more people around town to know our name' },
  leads: { label:'New customers', say:'more new customers coming through the door' },
  recruiting: { label:'Recruiting', say:"help hiring — we can't find good people" },
  community: { label:'Community goodwill', say:'to be seen supporting the community' },
  families: { label:'Reach local families', say:'to reach parents and families in the area' },
};

const PERS = {
  skeptic: { label:'Analytical skeptic', pat:6, int:18, tr:28, likes:'data', desc:'Wants numbers and proof. Hates hype.' },
  driver: { label:'Aggressive negotiator', pat:4.5, int:22, tr:28, likes:'brief', desc:'Impatient and bottom-line. Pushes hard on price.' },
  friendly: { label:'Friendly owner', pat:9, int:32, tr:42, likes:'rapport', desc:'Warm and chatty, slow to commit, often has a partner.' },
  community: { label:'Hometown booster', pat:7, int:36, tr:38, likes:'community', desc:'Loves local pride and kids’ sports; budget is the worry.' },
};
const GKT = {
  impatient: { label:'Impatient receptionist', pass:.4 },
  protective: { label:'Protective gatekeeper', pass:.28 },
  helpful: { label:'Friendly receptionist', pass:.6 },
};
const DIFF = {
  easy: { label:'Easy', int:10, obj:-1, quota:.8, pass:.1 },
  normal: { label:'Normal', int:0, obj:0, quota:1, pass:0 },
  hard: { label:'Hard', int:-8, obj:1, quota:1.15, pass:-.08 },
};

const INDUSTRIES = {
  construction: { label:'Construction', names:['Coastal Ridge Builders','Sunline Concrete & Paving','Atlantic Crest Roofing','Palmetto Steel Erectors','Harborview Construction Group','Blue Heron Excavating','Keel & Beam Contractors'],
    titles:['Owner','President','VP of Operations'], needs:['recruiting','awareness','community'], bud:1.1,
    hooks:['is hiring apprentices and field crews','just finished renovating a school gym nearby','sponsors a Little League team','recently rebranded with a new logo','is expanding into commercial projects'], objs:['not_sports','print_dead','roi','price'] },
  automotive: { label:'Automotive', names:['Gulfstream Auto Group','Boca Collision Works','Sawgrass Tire & Service','Oceanside Imports','Pelican Auto Glass','Seaway Truck Center'],
    titles:['General Manager','Owner','Marketing Manager'], needs:['leads','awareness','families'], bud:1.2,
    hooks:['is running a back-to-school service special','just opened a second location','has an owner whose kid plays varsity baseball','is hiring certified technicians','advertises heavily on local radio'], objs:['agency','price','roi','print_dead'] },
  law: { label:'Law firm', names:['Delacroix & Pruitt Injury Law','Hartwell Family Law','Bayside Estate Planning','Morrow Defense Group','Kessler Workers’ Comp Attorneys','Linden & Shaw PA'],
    titles:['Managing Partner','Marketing Director','Founding Attorney'], needs:['awareness','leads','community'], bud:1.3,
    hooks:['focuses on personal injury and uses billboards','just added two new attorneys','has a partner who played football at a local high school','recently moved offices','sponsors a teen driving-safety event'], objs:['official','roi','agency','price'] },
  healthcare: { label:'Healthcare', names:['Palm Coast Orthopedics & Sports Medicine','Brightsmile Pediatric Dentistry','Coral Physical Therapy','Seabreeze Urgent Care','Lighthouse Family Chiropractic','Clearview Orthodontics'],
    titles:['Practice Administrator','Owner / Physician','Marketing Coordinator'], needs:['families','leads','community'], bud:1.15,
    hooks:['specializes in youth sports injuries','is opening a new pediatric office','is recruiting nurses and front-desk staff','offers summer sports physicals','was just voted a local favorite by readers of a community magazine'], objs:['agency','official','roi','think'] },
  realestate: { label:'Real estate', names:['Intracoastal Realty Partners','Keystone Home Team','Lantana Property Management','Mizner Lane Realty','Tidewater Homes Group','Royal Palm Relocation'],
    titles:['Broker / Owner','Team Lead','Marketing Director'], needs:['families','awareness','leads'], bud:1.0,
    hooks:['lists many homes in family neighborhoods near schools','has a broker who coached youth soccer','is recruiting new agents','just launched a relocation program','markets to first-time buyers'], objs:['print_dead','roi','price','think'] },
  restaurant: { label:'Restaurant', names:['Smoky Pelican BBQ','Nonna Rosa’s Pizzeria','Tide & Table Seafood','Gridiron Grill Sports Bar','Mango Street Tacos','Sunrise Bagel Co.'],
    titles:['Owner','General Manager','Owner / Chef'], needs:['leads','community','families'], bud:.55,
    hooks:['is a popular post-game hangout','launched catering for team banquets','just opened a second location','runs a show-your-ticket discount night','is fighting slow weeknight traffic'], objs:['no_budget','price','bad_exp','email'] },
  financial: { label:'Financial services', names:['Anchor Point Credit Union','Mercer Wealth Advisors','First Coastal Mortgage','Harbor Tax & Accounting','Seagate Insurance Agency','Banyan Community Bank'],
    titles:['VP of Marketing','Branch Manager','Founder / Advisor'], needs:['families','awareness','community'], bud:1.25,
    hooks:['launched a first-car loan for teens','offers student checking accounts','is opening a branch near a high school','hosts free financial-literacy workshops','is member-owned and community-focused'], objs:['official','think','agency','roi'] },
  home: { label:'Home services', names:['Cool Breeze HVAC','Sandpiper Plumbing','Evergreen Lawn & Pest','Bright Spark Electric','Shoreline Pools & Spas','Coquina Pressure Washing'],
    titles:['Owner','Operations Manager','Co-owner'], needs:['recruiting','leads','awareness'], bud:.8,
    hooks:['is hiring HVAC technicians','has a fleet of branded trucks around town','offers a seasonal tune-up special','is family-owned for three generations','just started offering financing'], objs:['print_dead','price','no_budget','not_sports'] },
  fitness: { label:'Fitness', names:['Ironclad Performance Gym','Riptide CrossTraining','Velocity Youth Athletics','Palm Pilates Studio','Summit 24 Fitness'],
    titles:['Owner','Head Coach / Owner','Membership Director'], needs:['families','leads','community'], bud:.6,
    hooks:['runs youth speed-and-agility camps','just opened a 24-hour location','sells family memberships','partners with a local travel soccer club','is launching a summer teen program'], objs:['no_budget','bad_exp','roi','email'] },
};
const PERS_OBJ = { skeptic:['roi','print_dead'], driver:['price','price'], friendly:['partner','think'], community:['no_budget','timing'] };

// ===== Objections =====
// g: A best practice · B solid · C weak · D damaging · X integrity problem (fabrication, lie, fake urgency)
const OBJ = {
  print_dead: { name:'Print is dead', say:['Honestly? Print is dead. Nobody reads programs anymore.','Print advertising is dead. Why would I pay for paper?'],
    kw:/keep|keepsake|captive|hands|at the game|famil|parent|digital|both|track|qr|code|shelf|whole season/i, o:[
    { g:'A', t:'Fair question — a lot of print has declined. What have you seen that makes you feel that way? The difference here is the program is in people’s hands at the game, a captive local audience, and families keep them. Many advertisers pair it with digital so they can track response. Want to see both?', fb:'Acknowledged, explored, then gave an honest distinction (captive audience, keepsake) and offered a measurable digital pairing.', tags:['data'] },
    { g:'B', t:'I hear that a lot. A lot of advertisers pair the program with our team-site banner so they get the keepsake and the clicks. Want to see that combo?', fb:'Reasonable pivot to a blend, but you skipped asking what’s behind their view.' },
    { g:'D', t:'Print definitely isn’t dead — you’re wrong about that.', fb:'Arguing makes buyers defend their position. Acknowledge first, then explore.' },
    { g:'X', t:'Our readers spend 45 minutes with every program and 98% remember the ads.', fb:'Never quote statistics you cannot source. Invented numbers create liability and destroy trust when checked.' } ] },
  roi: { name:'Prove the ROI', say:['How can you prove I’ll get a return on this?','What’s my ROI? Show me numbers or I’m out.'],
    kw:/track|code|qr|landing|measure|break.?even|worth to you|lifetime|per customer|reference|how many customers/i, o:[
    { g:'A', t:'I can’t promise a specific return, and I’d be wary of anyone who does. What I can do is make it measurable — a unique offer code or QR to a landing page — and work out how many new customers it takes to break even. What’s a new customer worth to you?', fb:'Honest about uncertainty, made it measurable, and asked a break-even question. That’s how pros handle ROI.', tags:['data'] },
    { g:'B', t:'Fair. I can send you a list of current advertisers you can call yourself and ask what they’ve seen.', fb:'References are honest social proof. Stronger if you also make results measurable.' },
    { g:'D', t:'You can’t really measure awareness. You just have to believe in it.', fb:'Dismisses a legitimate concern. Brand value is harder to measure, but you can still track response.' },
    { g:'X', t:'I guarantee you’ll make at least five times your money back.', fb:'Guaranteeing results you can’t control is a fabrication. It may close today and become a complaint tomorrow.' } ] },
  agency: { name:'We have an agency', say:['We already have a marketing agency. They handle all that.','Our agency does our advertising. Talk to them.'],
    kw:/loop|work with|coordinate|specs|creative|complement|alongside|local|communit|contact|cover/i, o:[
    { g:'A', t:'That’s great — they probably handle a lot for you. Does their plan include local community sponsorships? I’m happy to work with them directly: we send specs, they produce the ad so it stays on-brand. Who’s your contact there?', fb:'Positioned yourself as a complement, not a competitor, and asked for the next contact.' },
    { g:'B', t:'We’re not trying to replace them — this is a local channel most agencies don’t buy.', fb:'Correct positioning, but no question or next step.' },
    { g:'D', t:'Agencies just mark everything up. You’d save going direct with us.', fb:'Never trash the client’s partners — it insults their judgment.' },
    { g:'X', t:'Actually, your agency already signed off on this with us.', fb:'A flat lie. One phone call exposes it.' } ] },
  email: { name:'Send me an email', brush:true, say:['Just send me an email.','Send me something by email and I’ll look at it.'],
    kw:/question|focus|relevant|so i (can )?send|follow up|thursday|tuesday|wednesday|time/i, o:[
    { g:'A', t:'Happy to. So I send something relevant instead of a generic brochure — can I ask two quick questions about what you’re focused on this year?', fb:'Turned a brush-off into discovery, politely. Classic, effective.', fn:'toDisc' },
    { g:'B', t:'Sure — what’s the best address? And would it be okay if I followed up Thursday morning to see if it’s worth a conversation?', fb:'Accepted, but secured permission for a dated follow-up. Now actually send it.', fn:'emailLater' },
    { g:'C', t:'Okay, I’ll send it over.', fb:'Passive. “Send me an email” is usually a polite exit; you let it end with no next step.', fn:'endBrushed' },
    { g:'D', t:'Emails just get ignored — can’t we just talk now?', fb:'Pushy. You told them their request is a waste of time.', fn:'endBrushed' } ] },
  timing: { name:'Call me next quarter', brush:true, say:['Call me back next quarter.','Now’s not a good time. Try me in a few months.'],
    kw:/budget|busy|plan|summer|fall|season|options|bring|when/i, o:[
    { g:'A', t:'Happy to. So I call at the right time — is it budget timing or just a busy stretch? Fall programs get planned in summer, so if fall matters, a quick look now keeps your options open.', fb:'Clarified the real reason and gave a true, relevant timing fact.', fn:'timingA' },
    { g:'B', t:'Sure. I’ll put a note to call you in about six weeks. Anything I should bring when I do?', fb:'Respectful and secures a future touch. Log the follow-up in the CRM.', fn:'nurture' },
    { g:'C', t:'Okay, sorry to bother you.', fb:'Apologizing for calling frames your call as an interruption with no value.', fn:'endBrushed' },
    { g:'X', t:'By next quarter every spot will be sold out.', fb:'Fabricated scarcity. Only state inventory limits that are real.' } ] },
  price: { name:'Price is too high', say:['That’s way too expensive.','Your price is too high.'],
    kw:/compar|per game|per month|per (thousand|impression)|cpm|smaller|quarter|fit|budget|value|break.?even|range/i, o:[
    { g:'A', t:'I understand. Too high compared to what? Broken down, it’s about {perGame} per home game in front of the same local families all season. If it’s budget rather than value, a smaller placement may fit better.', fb:'Clarified the comparison, reframed cost per game, and offered a right-sized option without discounting.', tags:['data'] },
    { g:'B', t:'What range did you have in mind? Let’s find the placement that fits instead of forcing this one.', fb:'Good — asks for their number. Slightly early to give up on value.', fn:'smallPkg' },
    { g:'C', t:'I can knock 20% off right now if that helps.', fb:'Instant discount: you just told them your price wasn’t real, and you cut your commission 20%.', fn:'discount20' },
    { g:'D', t:'Honestly, that’s cheap for what you get.', fb:'Dismissive. Their budget reality is real to them.' },
    { g:'X', t:'That price goes up 30% tomorrow.', fb:'Fake urgency. If it isn’t true, never say it.' } ] },
  not_sports: { name:'Not into sports', say:['I’m not really into sports.','Sports? That’s not our thing.'],
    kw:/famil|parent|local|communit|customer|neighbor|audience|people|who/i, o:[
    { g:'A', t:'That’s fair — you don’t need to be. The audience is local parents and families; the games are just where they gather. Who are your best customers?', fb:'Separated the audience from the sport and asked about their customers.' },
    { g:'B', t:'Plenty of our advertisers aren’t sports fans — it’s about being seen supporting local kids.', fb:'Correct idea, no question back.' },
    { g:'D', t:'Come on, everyone loves sports!', fb:'Contradicts them and ignores what they said.' },
    { g:'X', t:'The program is really a community magazine read all over the county.', fb:'Overstates distribution. Describe the publication exactly as it is.' } ] },
  official: { name:'Is this official?', say:['How do I know this is an official publication and not some scam?','How do I know the school actually authorized this?'],
    kw:/letter|authoriz|copy|last (season|year)|call (the )?(school|athletic|ad)|verify|confirm|reference/i, o:[
    { g:'A', t:'You should ask that — businesses get burned by look-alikes. I’ll email the athletic department’s authorization letter and a copy of last season’s program, and you’re welcome to confirm with the AD’s office before you sign anything.', fb:'Offered verifiable proof and invited them to check. (Real world: only claim the agreements and documents your company actually has — ask your manager what you can send.)' },
    { g:'B', t:'Fair question. I can send you references from current advertisers you can call.', fb:'Helpful, but doesn’t address authorization directly.' },
    { g:'D', t:'Trust me, we’re totally legit.', fb:'“Trust me” is what scammers say. Offer proof instead.' },
    { g:'X', t:'We’re the only official partner of every high school in Florida.', fb:'A sweeping claim you can’t back up. Fabrication.' } ] },
  no_budget: { name:'No budget', say:['We don’t have any budget for this.','Our marketing budget is already spent for the year.'],
    kw:/when|next year|plan|calendar|smaller|quarter|sponsor|line|early/i, o:[
    { g:'A', t:'Understood — when do you set next year’s marketing budget? I’d rather get on your radar early than push you now.', fb:'Respected the constraint and positioned for the next budget cycle. Log the date!', fn:'nurture' },
    { g:'B', t:'Is it no budget at all, or no budget for something unproven? The quarter page is $1,295 — some businesses fund it from a community or sponsorship line.', fb:'Good clarifying question and a right-sized option.', fn:'smallPkg' },
    { g:'D', t:'Everyone says that.', fb:'Calling their objection fake is condescending.' },
    { g:'X', t:'You can just write it off — it’s basically free.', fb:'Never give tax advice. Advertising may be a deductible business expense, but it is not “free.” Refer them to their accountant.' } ] },
  think: { name:'I need to think about it', say:['I need to think about it.','Let me think it over.'],
    kw:/budget|placement|piece|concern|what part|calendar|thursday|wednesday|questions/i, o:[
    { g:'A', t:'Of course. Usually when someone wants to think it over, there’s one piece that isn’t sitting right — is it the budget, the placement, or whether it’ll work?', fb:'Surfaced the real objection behind the stall, gently.', fn:'revealReal' },
    { g:'B', t:'Sure. Can we put 10 minutes on the calendar Thursday so I can answer anything that comes up?', fb:'Secured a dated next step instead of an open-ended maybe.', fn:'bookMeet' },
    { g:'C', t:'Take your time — call me whenever.', fb:'You handed control of the timeline away. Most of these go silent.', fn:'softClose' },
    { g:'X', t:'If you don’t decide today, I can’t hold the spot.', fb:'Fake urgency (unless inventory truly is limited and you can prove it).' } ] },
  partner: { name:'Need my partner', say:['I’d have to run this by my partner.','My partner handles the money side. I can’t decide alone.'],
    kw:/matter|meet|three of us|together|both|summary|share|when will/i, o:[
    { g:'A', t:'Makes sense. What will matter most to them? Would it help if the three of us met for 15 minutes so I can answer their questions directly?', fb:'Identified the real decision-maker and asked to meet them.', fn:'bookMeet' },
    { g:'B', t:'Sure — I’ll send a one-page summary you can share. When will you two talk?', fb:'Helpful, and you asked for timing. Follow up right after that date.', fn:'softCloseGood' },
    { g:'D', t:'Can’t you just make the call yourself?', fb:'Disrespects their decision process.' },
    { g:'X', t:'Actually, I spoke with your partner and they liked it.', fb:'A lie that will be discovered the moment they talk.' } ] },
  bad_exp: { name:'Tried it, didn’t work', say:['We ran a program ad years ago and got nothing out of it.','Tried this before. Total waste.'],
    kw:/sorry|what (did|was)|how did you|different|offer|track|code|measure/i, o:[
    { g:'A', t:'I’m sorry that happened. What did you run, and how did you measure it? If we do this, I’d want a clear offer and a tracking code so you actually know.', fb:'Empathy, diagnosis, and a better design. Excellent.' },
    { g:'B', t:'Every publication’s different — this one has a strong local audience.', fb:'Plausible but vague; you didn’t learn what went wrong.' },
    { g:'D', t:'That was probably the ad you ran, not the program.', fb:'Blames the client. Even if partly true, say it as a question.' },
    { g:'X', t:'Ours is guaranteed to work, unlike those.', fb:'Guarantee = fabrication.' } ] },
};

const REACT = {
  A: { skeptic:['Okay. That’s a reasonable answer.','Fine. That’s more honest than most of these calls.'], driver:['Alright. Keep going.','Fine. Next.'], friendly:['Oh, I like that.','That makes a lot of sense, actually.'], community:['Now you’re talking.','I like that.'] },
  B: { skeptic:['Hm. Okay.','I suppose.'], driver:['Okay. What else.','Sure.'], friendly:['Sure, sure.','Okay!'], community:['Alright.','Okay, fair.'] },
  C: { skeptic:['…Right.','That doesn’t really answer it.'], driver:['You’re wasting my time.','That’s it?'], friendly:['Mm, okay…','Oh. Okay.'], community:['Huh.','Okay…'] },
  D: { skeptic:['I don’t appreciate that.','That’s not how I see it at all.'], driver:['Don’t tell me what I think.','Wow. No.'], friendly:['Oh… that’s a little pushy.','Hmm, I don’t love that.'], community:['That’s not very neighborly.','Easy there.'] },
  X: { skeptic:['Really? Hm. If that’s true, okay.','Interesting. You’ll put that in writing?'], driver:['Huh. Okay, that’s a big claim.','Is that so.'], friendly:['Oh wow, really?','That’s great!'], community:['Really? Wow.','No kidding.'] },
};

const RANKS = [
  { n:'Trainee', quota:12000 },
  { n:'Junior Sales Executive', quota:18000 },
  { n:'Sales Executive', quota:25000 },
  { n:'Senior Sales Executive', quota:32000 },
  { n:'Top Producer', quota:40000 },
  { n:'Sales Manager', quota:48000, stipend:1500, ovr:.03 },
  { n:'Sales Director', quota:60000, stipend:3000, ovr:.02 },
];
const MILESTONES = [[300000,60000],[400000,80000],[500000,100000],[750000,150000],[1000000,200000]];
const SEASON = [
  { m:.9, l:'New-year budgets; winter sports and yearbook planning' },
  { m:1, l:'Yearbook ad deadlines approaching' },
  { m:1.05, l:'Spring sports programs; yearbooks closing' },
  { m:1, l:'Spring sports; early fall planning' },
  { m:.9, l:'School year wrapping up' },
  { m:.82, l:'Summer slowdown; owners on vacation' },
  { m:1.15, l:'Fall football programs selling' },
  { m:1.3, l:'Peak season: football programs go to print' },
  { m:1.15, l:'Football in season; digital add-ons' },
  { m:1, l:'Mid-season; basketball planning' },
  { m:.9, l:'Holiday season; deals slow down' },
  { m:.75, l:'December: budgets frozen or use-it-or-lose-it' },
];
const ECON = [
  { n:'Expansion', m:1.15, d:'Local businesses are hiring and spending. Budgets are loosening.' },
  { n:'Stable', m:1, d:'Steady local economy. Normal buying behavior.' },
  { n:'Softening', m:.87, d:'Owners are cautious. Expect more budget objections.' },
  { n:'Downturn', m:.72, d:'Marketing budgets are being cut. Only strong value cases close.' },
];
const IND_NEWS = [
  { ind:'realestate', m:.82, t:'Mortgage rates jump; real-estate offices tighten budgets' },
  { ind:'realestate', m:1.15, t:'Spring housing market heats up; brokers want visibility' },
  { ind:'construction', m:1.18, t:'Construction labor shortage: contractors desperate to recruit' },
  { ind:'restaurant', m:.82, t:'Food costs spike; restaurants cut discretionary spend' },
  { ind:'automotive', m:1.15, t:'New inventory arrives; dealers push service and sales events' },
  { ind:'healthcare', m:1.12, t:'Youth sports injury clinics expanding across the county' },
  { ind:'financial', m:.88, t:'Banks freeze marketing pending a regulatory review' },
  { ind:'home', m:1.12, t:'Hot summer forecast: HVAC firms gearing up' },
];

const REPS = [
  { name:'Marcus Bell', sk:1.1 }, { name:'Tara Nguyen', sk:1.32 }, { name:'Jordan Reyes', sk:.9 },
  { name:'Priya Shah', sk:1.18 }, { name:'Kevin O’Donnell', sk:.74 },
];

const SKILLS = {
  prospecting: { n:'Prospecting', fx:'Faster research, better first impressions' },
  gatekeeping: { n:'Gatekeepers', fx:'+3% chance per level to reach the decision-maker' },
  discovery: { n:'Discovery & qualifying', fx:'Questions build more interest and trust' },
  presenting: { n:'Presenting', fx:'Better fit reactions to your recommendations' },
  objections: { n:'Objection handling', fx:'+5% effect per level when handling objections' },
  negotiation: { n:'Negotiation', fx:'Buyers ask for smaller discounts' },
  closing: { n:'Closing', fx:'+1.5% close probability per level' },
  accounts: { n:'Account management', fx:'Client satisfaction decays slower; better renewals' },
  knowledge: { n:'Industry knowledge', fx:'Unlocks data-driven options and coach insight' },
};
const SK_STAGE = { gk:'gatekeeping', gk2:'gatekeeping', vm:'gatekeeping', open:'prospecting', disc:'discovery', meetopen:'discovery', pitch:'presenting', obj:'objections', neg:'negotiation', close:'closing', followup:'closing', renew:'accounts', checkin:'accounts' };
const STAGE_NAME = { gk:'Gatekeeper', gk2:'Gatekeeper', vm:'Voicemail', open:'Opening', disc:'Discovery', meetopen:'Meeting opener', pitch:'Recommendation', obj:'Objections', neg:'Negotiation', close:'Closing', followup:'Follow-up', renew:'Renewal', checkin:'Account check-in' };

const PIPE = [
  ['new','New lead',.02],['researched','Researched',.03],['contacted','Attempted',.05],['connected','In conversation',.12],
  ['qualified','Qualified',.2],['meeting','Meeting set',.3],['proposal','Proposal out',.5],['nurture','Nurture',.05],['won','Client',1],['lost','Lost',0],
];

// ===== Playbook lessons =====
const LESSONS = [
  { id:'biz', t:'The sports publishing business', sk:'knowledge', body:`
<p><b>Industry knowledge.</b> School and league sports publications include <b>game-day programs</b> (handed out or sold at games), <b>media guides</b> (rosters and stats for press and fans) and <b>athletics yearbooks</b> (season keepsakes). Many are funded wholly or partly by local advertising, which lets schools and booster programs offset costs.</p>
<p>Local businesses buy for different reasons: <b>awareness</b> (be known around town), <b>goodwill</b> (be seen supporting kids), <b>reaching families</b> (dentists, orthodontists, realtors, banks), <b>recruiting</b> (trades, healthcare, restaurants) and <b>response</b> (an offer that drives visits).</p>
<p>The same placement is a different product to each buyer. Your job is to find which of those reasons matters to <i>this</i> buyer.</p>
<p class="sim"><b>Simulated in this game:</b> the ${PUB.conf}, its schools, the catalog, prices, circulation and impressions are all fictional. In real life, learn your company’s actual publications, agreements, print runs, deadlines and rate card from your manager.</p>`,
    quiz:[{q:'An HVAC company that can’t find technicians most likely values…',o:['Recruiting visibility','A coupon','The cheapest ad'],a:0},{q:'Which publication is typically kept for years?',o:['Weekly email','Athletics yearbook','Banner ad'],a:1}] },
  { id:'print', t:'Print vs. digital, honestly', sk:'objections', body:`
<p><b>Industry knowledge.</b> Print and digital do different jobs. Print strengths: a physical object in hand, a <b>captive audience</b> (fans at a game have time to read), long <b>shelf life</b> for keepsakes, and association with a trusted local institution. Print weakness: <b>attribution</b> is hard; you can’t count clicks.</p>
<p>Digital strengths: measurable impressions and clicks, targeting, frequency. Weaknesses: ad blindness, short attention, and lots of competition.</p>
<p>When someone says “print is dead,” don’t argue. Acknowledge that much print has declined, ask what they’ve seen, then explain what this specific print product does, and offer a print + digital blend with tracking.</p>
<p class="sim">Never invent readership statistics. If your company has audited or surveyed data, use it and cite it. If not, talk about what you can verify: print runs, distribution points, games and attendance figures from the school.</p>`,
    quiz:[{q:'The biggest weakness of print advertising is…',o:['Nobody sees it','Attribution is harder','It is always more expensive'],a:1},{q:'Best first move on “print is dead”?',o:['Correct them with a statistic','Acknowledge and ask what they’ve seen','Offer a discount'],a:1}] },
  { id:'cpm', t:'Impressions, reach, frequency and CPM', sk:'presenting', body:`
<p><b>Industry knowledge.</b> An <b>impression</b> is one view of an ad. <b>Reach</b> is how many different people saw it; <b>frequency</b> is how many times on average each person saw it. Impressions = reach × frequency.</p>
<p><b>CPM</b> (cost per mille) is the cost per 1,000 impressions: <b>CPM = cost ÷ impressions × 1,000</b>. A $2,000 ad with 50,000 impressions has a $40 CPM.</p>
<p>Print impressions are usually estimated: copies × issues × readers per copy (the “pass-along” rate). Treat pass-along as an assumption and say so.</p>
<p>CPM compares cost-efficiency, not quality. A program ad seen by a local parent sitting in the stands may be worth more than a cheap digital impression scrolled past in a second. Use CPM to be transparent, not to pretend everything is equal.</p>
<p class="sim">In the game, unlocking this lesson makes your data-driven pitch quote real CPM figures.</p>`,
    quiz:[{q:'A $1,500 ad delivers 30,000 impressions. CPM?',o:['$20','$50','$5'],a:1},{q:'Impressions equal…',o:['Reach × frequency','Reach ÷ frequency','Clicks × 1,000'],a:0}] },
  { id:'roi', t:'ROI, break-even and attribution', sk:'objections', body:`
<p><b>Industry knowledge.</b> <b>ROI = (gross profit generated − cost) ÷ cost.</b> Use gross profit, not revenue: a $500 sale with a $200 margin returns $200.</p>
<p><b>Break-even customers = ad cost ÷ profit per customer.</b> A $1,500 ad for a dentist whose new patient is worth about $600 in profit needs about three new patients. Ask the client what a customer is worth; include <b>lifetime value</b> when customers return for years.</p>
<p>Attribution tools: a unique offer code, a QR code to a dedicated landing page, a call-tracking number, or simply asking “How did you hear about us?” at intake.</p>
<p>Be honest: brand awareness and goodwill are real but hard to measure. Never guarantee a return. Promise to make it as measurable as possible.</p>`,
    quiz:[{q:'Ad costs $2,400; each customer brings $400 profit. Break-even customers?',o:['4','6','10'],a:1},{q:'ROI should be calculated on…',o:['Revenue','Gross profit','Impressions'],a:1}] },
  { id:'demo', t:'Audience and demographics', sk:'presenting', body:`
<p><b>Industry knowledge.</b> High school sports audiences typically include <b>parents and grandparents</b>, students, alumni and local residents. That skews toward local households with kids: ideal for pediatric dentists, orthodontists, family doctors, sports medicine, realtors, credit unions, car dealers, restaurants near the field, and employers recruiting locally.</p>
<p>Match the message to the audience: a credit union promotes teen checking, a contractor says “now hiring,” a pizzeria offers a post-game deal with a code.</p>
<p>Demographics (age, income, location) tell you <i>who</i>; psychographics (local pride, family priorities) tell you <i>why they’ll pay attention</i>.</p>
<p class="sim">Ask your company what audience data it really has, and never present an estimate as a measured fact.</p>`,
    quiz:[{q:'Which business fits a high-school program audience best?',o:['A pediatric dentist','A cruise line in Alaska','A national B2B software firm'],a:0}] },
  { id:'cold', t:'Cold calling and openers', sk:'prospecting', body:`
<p><b>Industry knowledge.</b> The goal of a cold call is a <b>conversation</b> and a <b>next step</b>, not a sale on the first dial. Research first: three facts in a few minutes (who decides, what’s new, what they care about).</p>
<p>A strong opener: <b>who you are, why you’re calling them specifically, and permission</b>. “Hi Dana, this is Alex with ___. I’ll be upfront, this is a sales call. I saw you’re hiring technicians; can I take 30 seconds to explain why I called, and you tell me if it’s worth continuing?”</p>
<p>Avoid “How are you today?” from a stranger; it signals a script. Avoid hype and fake urgency. Expect most calls to end in voicemail or a no; volume and consistency matter.</p>`,
    quiz:[{q:'The main goal of a first cold call is…',o:['Close the deal','Earn a conversation and a next step','Read the full rate card'],a:1},{q:'Strongest opener element?',o:['A personalized reason for calling','A joke','“How are you today?”'],a:0}] },
  { id:'gk', t:'Getting past gatekeepers', sk:'gatekeeping', body:`
<p><b>Industry knowledge.</b> Receptionists and assistants protect their boss’s time; that’s their job. Treat them as allies: use their name, be brief, sound like you belong, and <b>ask for help</b> (“I’m hoping you can point me to the right person”).</p>
<p>Know the decision-maker’s name before you call. Give an honest, short reason when asked. Try direct lines, email introductions, and calling slightly before or after office hours.</p>
<p><b>Never lie</b> (“they’re expecting my call”, “it’s personal”). It can work once; then the gatekeeper remembers, and the decision-maker starts out distrusting you.</p>`,
    quiz:[{q:'Best approach to a protective gatekeeper?',o:['Say it’s personal','Be honest, brief and ask for help','Demand to be transferred'],a:1}] },
  { id:'qual', t:'Decision-makers and qualifying', sk:'discovery', body:`
<p><b>Industry knowledge.</b> <b>BANT</b> is a simple qualifying frame: <b>Budget</b> (can they afford it, roughly what range?), <b>Authority</b> (who decides, who influences?), <b>Need</b> (what problem or goal?), <b>Timeline</b> (when do they decide and when would it run?).</p>
<p>Ask need first; budget questions land better once there’s rapport. Ask “Besides yourself, who else would be involved?” instead of “Are you the decision-maker?”.</p>
<p>Disqualifying is a skill: a prospect with no need and no budget should go to nurture, so your time goes to winnable deals.</p>`,
    quiz:[{q:'BANT stands for…',o:['Budget, Authority, Need, Timeline','Brand, Audience, Network, Target','Buy, Ask, Negotiate, Trade'],a:0},{q:'Best way to find who decides?',o:['“Are you the decision-maker?”','“Besides yourself, who else would be involved?”','Ask the gatekeeper to decide'],a:1}] },
  { id:'obj', t:'Handling objections (LAER)', sk:'objections', body:`
<p><b>Industry knowledge.</b> <b>LAER:</b> <b>Listen</b> fully, <b>Acknowledge</b> (“That’s fair”), <b>Explore</b> with a question (“Compared to what?”), then <b>Respond</b> with honest information and check if it helped.</p>
<p>Tell brush-offs (“send me an email”, “call me next quarter”) from real objections (price, ROI, trust). Brush-offs need a reason to keep talking; real objections need answers.</p>
<p>“I need to think about it” usually hides a specific concern. Ask which piece isn’t sitting right.</p>
<p>Ethical line: overcome objections with <b>truth and relevance</b>. Fabricated stats, guarantees and fake deadlines may close one deal and cost you the account, the reference and your reputation.</p>`,
    quiz:[{q:'In LAER, the step after Acknowledge is…',o:['Respond','Explore','Close'],a:1},{q:'“Send me an email” is usually…',o:['A buying signal','A brush-off','A price objection'],a:1}] },
  { id:'neg', t:'Negotiation: trade, don’t give', sk:'negotiation', body:`
<p><b>Industry knowledge.</b> Never give a concession for free. Trade it: a discount for a longer commitment, prepayment, a bigger package or a referral. “If you commit to both seasons, I can do 10% on both.”</p>
<p>Discount math: on a $5,000 deal at 20% commission, a 20% discount cuts your commission from $1,000 to $800 and teaches the client your prices aren’t real.</p>
<p>Know your walk-away point and your authority limit. Holding your price with a clear reason, then asking “What would make this a clear yes?”, often works better than splitting the difference.</p>
<p class="sim">Simulated policy: in this game you can discount up to 15% on your own; more requires manager approval and draws a coaching note. Learn your real company’s discount authority.</p>`,
    quiz:[{q:'Best response to “Give me 20% off”?',o:['Agree to keep the deal','Trade: discount for a longer commitment','Hang up'],a:1}] },
  { id:'close', t:'Closing and follow-up', sk:'closing', body:`
<p><b>Industry knowledge.</b> Closing is asking clearly for a decision once you’ve earned it: summarize their need, the solution and the price, then ask (“Shall I send the agreement so we can reserve your spot?”).</p>
<p>If they aren’t ready, set a <b>dated next step</b> (“Let’s review Thursday at 10”) instead of “call me whenever.” Follow up with something of value each time: a cost-per-game breakdown, a sample ad, a tracking plan; never just “checking in.”</p>
<p>Most deals take multiple touches. A consistent cadence, logged in your CRM, separates top producers from everyone else.</p>`,
    quiz:[{q:'Best follow-up message?',o:['“Just checking in”','A useful breakdown with a specific time to talk','“Final notice”'],a:1}] },
  { id:'acct', t:'Account management and retention', sk:'accounts', body:`
<p><b>Industry knowledge.</b> Keeping a client is generally much cheaper than finding a new one. Retention comes from <b>proof of performance</b> (tear sheets, photos of the ad in the program, digital reports, offer-code counts), regular check-ins, and fixing problems fast.</p>
<p>Renewal conversations start with results, not invoices: review what worked, what to change, then propose. Satisfied clients are your best source of <b>upsells</b> and <b>referrals</b>.</p>
<p>Overpromising at the sale creates disappointed clients at renewal. Honest expectations are a retention strategy.</p>`,
    quiz:[{q:'A renewal call should start with…',o:['The invoice','Results and what to change','A price increase'],a:1}] },
  { id:'crm', t:'CRM and pipeline management', sk:'knowledge', body:`
<p><b>Industry knowledge.</b> A CRM is your memory. Log every touch, and every open opportunity should have a <b>next action with a date</b>. Stages should mean something specific (e.g., Qualified = need, budget, authority and timeline known).</p>
<p><b>Weighted pipeline</b> = each deal’s value × its probability of closing. A common rule of thumb is to carry pipeline worth about <b>three times</b> your quota, because many deals won’t close.</p>
<p>Review your pipeline daily: what’s due today, what’s gone stale, what can move forward.</p>`,
    quiz:[{q:'Weighted pipeline value is…',o:['Sum of all deal values','Deal value × close probability','Number of leads'],a:1},{q:'Every open deal should have…',o:['A discount','A next action with a date','A signed contract'],a:1}] },
  { id:'psych', t:'B2B sales psychology, ethically', sk:'closing', body:`
<p><b>Industry knowledge.</b> Business buyers fear looking foolish to a partner or boss more than they crave a bargain. Reduce their <b>risk</b>: verifiable proof, clear terms, a measurable plan.</p>
<p>Principles from persuasion research: <b>reciprocity</b> (give value first), <b>social proof</b> (real references), <b>consistency</b> (connect to goals they stated), <b>scarcity</b> (only when it’s real), <b>liking</b> (genuine rapport). Used honestly, they help buyers decide; faked, they become manipulation.</p>
<p>Different personalities buy differently: analytical buyers want data, drivers want brevity and control, amiable buyers want trust and consensus, expressive buyers want vision and recognition.</p>`,
    quiz:[{q:'Using scarcity ethically means…',o:['Always say spots are limited','Only mention limits that are real','Never mention deadlines'],a:1},{q:'An analytical buyer responds best to…',o:['Data and specifics','Hype','Small talk'],a:0}] },
];

// ===== Coach assignments (progressive) =====
const ASSIGN = [
  { t:'Warm up the phones', d:'Research 3 prospects and make 10 dials.', p:s=>Math.min(1,(dd(s,'research')/3+dd(s,'dials')/10)/2), sk:'prospecting', cash:0 },
  { t:'Get past 3 gatekeepers', d:'Reach the decision-maker through a receptionist 3 times. No lies.', p:s=>dd(s,'gkPast')/3, sk:'gatekeeping', cash:0 },
  { t:'Real conversations', d:'Have 4 conversations with decision-makers.', p:s=>dd(s,'dmConvos')/4, sk:'prospecting', cash:0 },
  { t:'Fully qualify a prospect', d:'Ask about need, budget, authority and timeline in a single call.', p:s=>dd(s,'bantCalls')/1, sk:'discovery', cash:0 },
  { t:'Book 2 meetings', d:'Get two prospects to commit to a meeting.', p:s=>dd(s,'meetings')/2, sk:'discovery', cash:100 },
  { t:'Close your first deal', d:'Win any contract.', p:s=>dd(s,'closes')/1, sk:'closing', cash:150 },
  { t:'Handle “Print is dead”', d:'Answer the “print is dead” objection with an A-grade response.', p:s=>dd(s,'printDeadA')/1, sk:'objections', cash:0 },
  { t:'Full price', d:'Close a deal without discounting.', p:s=>dd(s,'fullPrice')/1, sk:'negotiation', cash:150 },
  { t:'Fill the pipeline', d:'Send 4 proposals.', p:s=>dd(s,'proposals')/4, sk:'closing', cash:0 },
  { t:'Take care of clients', d:'Make 3 client check-ins or performance recaps.', p:s=>dd(s,'acctTouches')/3, sk:'accounts', cash:100 },
  { t:'Diversify', d:'Close deals in 3 different industries (career total).', p:s=>Object.keys(s.stats.industries).length/3, sk:'presenting', cash:200 },
  { t:'Go big', d:'Land a single deal worth $9,800 or more.', p:s=>dd(s,'bigDeals')/1, sk:'presenting', cash:250 },
  { t:'Retain and grow', d:'Renew or upsell an existing client.', p:s=>(dd(s,'renewals')+dd(s,'upsells'))/1, sk:'accounts', cash:200 },
  { t:'Make quota', d:'Hit 100% of a monthly quota.', p:s=>dd(s,'quotaHits')/1, sk:'closing', cash:300 },
  { t:'Platinum partner', d:'Land a Conference platinum or Presenting partner deal.', p:s=>dd(s,'platinum')/1, sk:'negotiation', cash:500 },
  { t:'Six-figure month', d:'Book $100,000 in a single month.', p:s=>s.cur.sales/100000, sk:'closing', cash:1000 },
];
function dd(s,k){ return (s.stats[k]||0) - ((s.asg.base||{})[k]||0); }

// ===== Achievements =====
const ACH = [
  { id:'dial', t:'First dial', d:'Make your first call.', c:s=>s.stats.dials>=1 },
  { id:'convo', t:'Someone picked up', d:'Talk to a decision-maker.', c:s=>s.stats.dmConvos>=1 },
  { id:'meet', t:'On the calendar', d:'Book a meeting.', c:s=>s.stats.meetings>=1 },
  { id:'close1', t:'Ink on paper', d:'Close your first deal.', c:s=>s.stats.closes>=1 },
  { id:'gk10', t:'Gatekeeper whisperer', d:'Get past 10 gatekeepers.', c:s=>s.stats.gkPast>=10 },
  { id:'bant5', t:'Qualified', d:'Fully qualify 5 prospects.', c:s=>s.stats.bantCalls>=5 },
  { id:'big', t:'Five figures', d:'Close a single deal of $10,000+.', c:s=>s.stats.maxDeal>=10000 },
  { id:'full5', t:'Price holder', d:'Close 5 deals at full price.', c:s=>s.stats.fullPrice>=5 },
  { id:'hat', t:'Hat trick', d:'Close 3 deals in one week.', c:s=>s.week.closes>=3 },
  { id:'quota', t:'Quota crusher', d:'Hit 100% of monthly quota.', c:s=>s.stats.quotaHits>=1 },
  { id:'q125', t:'Overachiever', d:'Hit 125% of monthly quota.', c:s=>s.stats.q125>=1 },
  { id:'clean', t:'Clean hands', d:'Have 30 decision-maker conversations with zero integrity flags.', c:s=>s.stats.dmConvos>=30&&s.stats.lies===0 },
  { id:'study', t:'Student of the game', d:'Complete every Playbook lesson.', c:s=>Object.keys(s.lessons).length>=LESSONS.length },
  { id:'renew', t:'They came back', d:'Renew a client.', c:s=>s.stats.renewals>=1 },
  { id:'upsell', t:'Room to grow', d:'Upsell a client.', c:s=>s.stats.upsells>=1 },
  { id:'ref', t:'Word of mouth', d:'Receive a referral from a happy client.', c:s=>s.stats.referrals>=1 },
  { id:'k100', t:'$100K club', d:'Sell $100,000 lifetime.', c:s=>s.life.sales>=100000 },
  { id:'k300', t:'Draw covered', d:'Sell $300,000 in one year.', c:s=>s.ytd.sales>=300000 },
  { id:'k500', t:'Six-figure earner', d:'Sell $500,000 in one year ($100K comp).', c:s=>s.ytd.sales>=500000 },
  { id:'mil', t:'Road to $200K complete', d:'Sell $1,000,000 in one year.', c:s=>s.ytd.sales>=1000000 },
  { id:'promo', t:'Moving up', d:'Earn your first promotion.', c:s=>s.rank>=1 },
  { id:'mgr', t:'Leader', d:'Reach Sales Manager.', c:s=>s.rank>=5 },
  { id:'dir', t:'The corner office', d:'Reach Sales Director.', c:s=>s.rank>=6 },
  { id:'top', t:'Top of the board', d:'Finish a month #1 on the leaderboard.', c:s=>s.stats.boardWins>=1 },
];

const TIPS = [
  'Research before you dial: knowing the decision-maker’s name roughly doubles your odds with a gatekeeper here.',
  'Every open deal needs a dated next action. Check the CRM “Due” filter every morning.',
  'Ask about need before budget. Budget questions land better after rapport.',
  'When someone says “send me an email,” ask two questions first so the email is relevant.',
  'Trade concessions: a discount should buy you a longer commitment or a bigger package.',
  'Renewals start with results. Send performance recaps before the renewal window opens.',
  'Football program season (July–September) is your harvest. Build pipeline in spring.',
  'A meeting with the real decision-maker is worth more than three calls with an influencer.',
  'CPM = cost ÷ impressions × 1,000. Know it cold for analytical buyers.',
  'Never guarantee results. Promise measurement instead.',
];
