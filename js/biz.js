// The business plan: strategy, daily tactics, seasons, regular clients, machines, weekly targets and manager rules.
// Every effect is an entry in Biz.fx() and reaches the simulation through Biz.x (multipliers) and Biz.sum (points).
const FXN = { demand: 'Customers', ops: 'Team output', cost: 'Supply cost', price: 'Your price', tire: 'Tiredness', patience: 'Patience', tol: 'Price people accept', sat: 'Satisfaction', aw: 'Awareness a night' };
const MULT = ['demand', 'ops', 'cost', 'price', 'tire', 'patience'];
const STRATS = {
  even: { n: 'No fixed strategy', about: 'Do a bit of everything. No strengths, no weak spots.', fx: {}, tip: 'Fine while you are finding your feet.' },
  low: { n: 'Low prices, big volume', about: 'Win on price and buy in bulk.', fx: { demand: 1.2, cost: .88, tol: -.03, sat: -2 }, tip: 'Needs a big operations team and a good stockroom.' },
  prem: { n: 'Premium quality', about: 'Fewer customers who gladly pay more.', fx: { tol: .13, sat: 6, demand: .92, ops: .95 }, tip: 'Raise your price and use premium materials.' },
  fast: { n: 'Fastest in town', about: 'Quick service above everything else.', fx: { ops: 1.14, demand: 1.06, patience: 1.15, sat: 1, cost: 1.04, tire: 1.12 }, tip: 'Watch the team\'s energy. A break room helps.' },
  local: { n: 'Community favourite', about: 'Known by name, trusted by neighbours.', fx: { aw: .7, sat: 4, demand: 1.04, cost: 1.04 }, tip: 'Pairs well with careful service and local customers.' },
  green: { n: 'Kind to the planet', about: 'Recycled materials and less waste.', fx: { tol: .07, aw: .5, sat: 2, cost: 1.1 }, tip: 'Works best with professionals, who pay for it.' }
};
const RANKS = [['Just started', .5, 0], ['Getting known', .75, 5], ['Well practised', 1, 12], ['Best in town', 1.25, 25]];
const TACTICS = {
  flash: { n: 'Flash sale', c: 20, fx: { demand: 1.3, price: .93 }, about: 'Crowds at a lower price. Have stock and people ready.' },
  bundle: { n: 'Bundle offer', c: 15, fx: { price: 1.12, ops: .95 }, about: 'Each customer buys more. Orders take a little longer.' },
  samples: { n: 'Free samples', c: 35, fx: { demand: 1.08, aw: 3 }, about: 'More people learn your name tonight.' },
  over: { n: 'Paid overtime', c: 35, fx: { ops: 1.22, tire: 1.5 }, about: 'More orders done today, tired people tomorrow.' },
  check: { n: 'Double-check every order', c: 5, fx: { sat: 10, ops: .9 }, about: 'Slower, but reputation climbs.' },
  express: { n: 'Express counter', c: 10, fx: { patience: 1.4, sat: 2, ops: .97 }, about: 'People wait longer before giving up.' },
  haggle: { n: 'Supplier round', c: 0, fx: { cost: .88 }, now: { me: -15 }, about: 'You spend the morning bargaining, which costs you energy.' },
  lunch: { n: 'Team lunch', c: 25, fx: {}, now: { morale: 5, energy: 6 }, about: 'Everyone feels better straight away.' },
  drill: { n: 'Morning training', c: 20, fx: { ops: .95 }, now: { skill: .12 }, about: 'Everyone learns something. A slower start today.' },
  calls: { n: 'Call your regular clients', c: 0, fx: { demand: 1.03 }, now: { client: 8, me: -5 }, about: 'Clients feel looked after and a few bring friends.' }
};
// A 30-day year that repeats, so every season can be planned for.
const SEASONS = [
  { k: 'wed', a: 7, b: 9, n: 'Wedding season', fx: { demand: 1.18 }, tip: 'More customers, happy to pay. Good days for bundles.' },
  { k: 'rain', a: 13, b: 16, n: 'Monsoon week', fx: { demand: .88, cost: 1.06 }, tip: 'Quiet streets and dearer supplies. Buy ahead, train the team, lean on regular clients.' },
  { k: 'lamp', a: 21, b: 25, n: 'Diwali rush', fx: { demand: 1.35 }, tip: 'The biggest days of the year. Fill your stock, rest the team first and plan overtime.' },
  { k: 'stock', a: 28, b: 30, n: 'Year-end clearance', fx: { cost: .86 }, tip: 'Suppliers clear their shelves. The best time to fill a warehouse.' }
];
const MACHINES = {
  pack: ['Die-cutting machine', 'Print press', 'Automatic gluer'], cafe: ['Second espresso machine', 'Fresh bean roaster', 'Portion dispenser'], bike: ['Lift and stand set', 'Wheel truing rig', 'Parts washer'],
  studio: ['Build server', 'Test phone rack', 'Automation toolkit'], fashion: ['Industrial sewing machine', 'Steam press', 'Cutting table']
};
const MACH = [{ c: 2600, stage: 1, fx: { ops: 1.12 }, about: 'Your team gets more done.' }, { c: 2200, stage: 1, fx: { sat: 4, tol: .04 }, about: 'Better finish, so customers pay a little more.' }, { c: 3200, stage: 2, fx: { cost: .9 }, about: 'Less waste on every order.' }];
const REG = { pack: ['Sweet Crumb Bakery', 'Threadline Clothing', 'Wellkind Pharmacy', 'Leaf and Pot Nursery', 'Tiny Tusker Toys', 'Saffron Table Foods', 'Clay Lane Pottery', 'Bright Bulb Electricals'], any: ['Riverside Hotel', 'Lakeview College', 'Sunrise Offices', 'Blue Door Studio', 'Harbour Clinic', 'Maple Street School', 'Corner Theatre', 'Hilltop Library'] };
const TERMS = { 0: 'Pays the same day', 3: 'Pays after 3 days', 7: 'Pays after 7 days' };
const WEEK = { safe: ['Steady week', 1, .03, 'Match your recent sales.'], grow: ['Growth week', 1.12, .08, 'Sell 12% more than lately.'], bold: ['Bold week', 1.3, .18, 'Sell 30% more. Miss it and the team is disappointed.'] };
const RULES = {
  rest: ['ppl', 'Send tired people home', 'One person under 35 energy gets a paid day off each morning.'], praise: ['ppl', 'Look after unhappy people', 'Whoever has the lowest morale gets a kind word each morning.'],
  chase: ['fin', 'Chase late payments', 'Every overdue client gets a call each morning.'], repay: ['fin', 'Repay loans when cash is healthy', 'Pays the loan down once you hold five days of costs on top.'],
  service: ['ops', 'Keep machines serviced', 'Services any machine that falls below 55% condition.'], ads: ['mkt', 'Fill quiet days with campaigns', 'Runs a small campaign when your team has time to spare.']
};
const pctx = x => `${x >= 1 ? '+' : '−'}${Math.abs(Math.round((x - 1) * 100))}%`;

const Biz = {
  tab: 'day', note: '', sure: 0,
  init() {
    const d = { strat: 'even', stratDay: 0, tacs: null, tacUsed: {}, mach: {}, clients: [], inv: [], pros: null, prosDay: 0, wk: null, rules: {}, weeksWon: 0 };
    for (const k in d) if (S[k] === undefined) S[k] = d[k];
    if (!S.pros) this.prospects();
  },
  // --- effects
  plan: () => S.phase === 'night' ? S.day + 1 : S.day, // the day a decision made now applies to
  season(day = this.plan()) { const d = (day - 1) % 30 + 1; return SEASONS.find(s => d >= s.a && d <= s.b) || null; },
  rank() { const n = S.strat === 'even' ? 0 : S.day - S.stratDay; let i = 0; RANKS.forEach((r, j) => { if (n >= r[2]) i = j; }); return i; },
  scale: (k, v, f) => MULT.includes(k) ? 1 + (v - 1) * f : v * f,
  fx() {
    const l = [], put = (label, fx, f = 1) => { for (const k in fx) l.push([label, k, this.scale(k, fx[k], f)]); };
    if (!S.mach) return l;
    if (S.strat !== 'even') { const f = RANKS[this.rank()][1]; for (const k in STRATS[S.strat].fx) { const v = STRATS[S.strat].fx[k], good = ['cost', 'tire'].includes(k) ? v < 1 : MULT.includes(k) ? v > 1 : v > 0; l.push(['strat', k, this.scale(k, v, good ? f : 1)]); } } // practice improves the strengths, the weak spots stay
    if (S.phase === 'day' && S.tacs?.day === S.day) S.tacs.ids.forEach((id, i) => put('tactic', TACTICS[id].fx, S.tacs.f[i]));
    const s = this.season(); if (s) put('season', s.fx); if (S.real) put('lines', Real.fx());
    for (const i in S.mach) { const m = S.mach[i]; if (!m.down) put('machine', MACH[i].fx, m.c >= 50 ? 1 : .5); }
    return l;
  },
  x(k, from) { const g = !from || from === 'big' ? Big.tot().x[k] ?? 1 : 1; return from === 'big' ? g : g * this.fx().reduce((a, f) => f[1] === k && (!from || f[0] === from) ? a * f[2] : a, 1); },
  sum(k, from) { const g = !from || from === 'big' ? Big.tot().s[k] || 0 : 0; return from === 'big' ? g : g + this.fx().reduce((a, f) => f[1] === k && (!from || f[0] === from) ? a + f[2] : a, 0); },
  // --- strategy
  setStrat(k) { if (k === S.strat) return; const c = this.stratCost(); if (c && !spend(c, 'New strategy', 'other')) return; S.strat = k; S.stratDay = S.day; log(`New strategy: ${STRATS[k].n.toLowerCase()}.`, 'good'); },
  stratCost: () => S.strat === 'even' ? 0 : G.k(150),
  // --- tactics
  slots: () => S.stage >= 3 ? 3 : 2,
  picked() { const d = this.plan(); return S.tacs?.day === d ? S.tacs : { day: d, ids: [], f: [], paid: [] }; },
  power(id) { return S.tacUsed[id] === this.plan() - 1 ? .5 : 1; }, // the same trick two days running works half as well
  tacCost: id => TACTICS[id].c ? G.k(TACTICS[id].c) : 0,
  tactic(id) {
    const p = this.picked(), i = p.ids.indexOf(id);
    if (i > -1) { if (S.phase !== 'night') return; const c = p.paid[i]; if (c) { S.cash += c; S.led.exp.tactics -= c; } p.ids.splice(i, 1); p.f.splice(i, 1); p.paid.splice(i, 1); S.tacs = p; return; }
    if (p.ids.length >= this.slots()) return; const c = this.tacCost(id), f = this.power(id); if (c && !spend(c, TACTICS[id].n, 'tactics')) return;
    p.ids.push(id); p.f.push(f); p.paid.push(c); S.tacs = p; if (S.phase === 'day') this.kick(id, f);
  },
  kick(id, f) { // effects that happen at once
    const n = TACTICS[id].now || {}; S.tacUsed[id] = S.day; if (n.morale) G.morale(n.morale * f); if (n.energy) G.energy(n.energy * f); if (n.skill) S.staff.forEach(p => G.skill(p.id, n.skill * f)); if (n.client) S.clients.forEach(c => c.mood = clamp(c.mood + n.client * f, 0, 100)); if (n.me) S.staff.filter(p => p.founder).forEach(p => G.energy(n.me, p.id));
  },
  // --- regular clients
  room: () => Math.min(5, S.stage + 1),
  worth: c => T().price * c.rate * (1 + S.done.length * .08),
  load: () => S.clients.reduce((a, c) => a + c.q, 0),
  prospects() {
    const used = S.clients.map(c => c.n), names = [...(REG[S.type] || []), ...(S.type === 'pack' ? [] : REG.any)].filter(n => !used.includes(n)).sort(() => Math.random() - .5);
    S.prosDay = S.day; S.pros = names.slice(0, 2).map((n, i) => { const t = S.real ? Real.newTerms() : pick([0, 3, 3, 7]); return { id: S.nid++, n, q: Math.max(2, Math.round(T().base * rnd(.07, .17) * (1 + (S.stage - 1) * .35))), terms: t, rate: +(rnd(.8, .92) + Math.min(t, 15) * (S.real ? .008 : .014)).toFixed(2) }; });
  },
  sign(id) { const p = S.pros?.find(p => p.id === id); if (!p || S.clients.length >= this.room()) return; S.pros = S.pros.filter(x => x !== p); S.clients.push({ ...p, mood: 62, left: S.phase === 'day' ? p.q : 0, got: 0, since: S.day, paid: 0, ask: 0 }); log(`${p.n} is now a regular client: ${p.q} orders a day.`, 'good'); },
  ask(id, what) {
    const c = S.clients.find(c => c.id === id); if (!c || c.ask === S.day) return; c.ask = S.day; const yes = p => chance(clamp(p + (Mod.has('charm') ? .12 : 0), .05, .95));
    if (what === 'more') { if (yes((c.mood - 35) / 60)) { const n = Math.max(1, Math.round(c.q * .25)); c.q += n; this.note = `${c.n} will take ${n} more order${n === 1 ? '' : 's'} a day.`; } else { c.mood -= 4; this.note = `${c.n} does not need more right now.`; } }
    if (what === 'price') { if (yes((c.mood - 40) / 55)) { c.rate = +(c.rate * 1.06).toFixed(3); c.mood -= 8; this.note = `${c.n} accepts a 6% higher price.`; } else { c.mood -= 12; this.note = `${c.n} refuses, and is a little annoyed.`; } }
    if (what === 'sooner') { if (yes((c.mood - 40) / 55)) { c.terms = S.real ? (c.terms > 3 ? Math.round(c.terms * .6) : 0) : c.terms === 7 ? 3 : 0; c.mood -= 7; this.note = `${c.n} agrees. ${Real.terms(c.terms)}.`; } else { c.mood -= 8; this.note = `${c.n} wants to keep the payment terms.`; } }
    if (what === 'gift') { if (!spend(G.k(35), 'Client gift', 'clients')) { c.ask = 0; return; } c.mood = clamp(c.mood + 10, 0, 100); this.note = `${c.n} loved the gift.`; }
    c.mood = clamp(c.mood, 0, 100);
  },
  drop(id) { const c = S.clients.find(c => c.id === id); if (!c) return; if (this.sure !== id) { this.sure = id; this.note = `Stop supplying ${c.n}? It costs you a little reputation. Press again to confirm.`; return; } this.sure = 0; S.clients = S.clients.filter(x => x !== c); G.rep(-2); this.note = `You no longer supply ${c.n}. Unpaid bills are still due.`; },
  owed: () => S.inv.reduce((a, i) => a + i.amt, 0),
  late: () => S.inv.filter(i => i.due < Biz.plan()),
  pay(i) { S.inv = S.inv.filter(x => x !== i); book('regular clients', i.amt); S.total += i.amt; const c = S.clients.find(c => c.id === i.c); if (c) c.paid += i.amt; },
  chase(id) { const i = S.inv.find(i => i.id === id); if (!i || i.called === S.day) return false; i.called = S.day; const c = S.clients.find(c => c.id === i.c); if (chance(.6 + Math.min(.3, S.pow.fin * .15))) { this.pay(i); bus.emit('money', i.amt); this.note = `${i.n} paid ${money(i.amt)}.`; if (c) c.mood = clamp(c.mood - 2, 0, 100); return true; } if (c) c.mood = clamp(c.mood - 5, 0, 100); this.note = `${i.n} promises to pay soon.`; return false; },
  sellBill(id) { const i = S.inv.find(i => i.id === id); if (!i) return; i.amt = Math.round(i.amt * .9); this.pay(i); bus.emit('money', i.amt); this.note = `The bank paid you ${money(i.amt)} for ${i.n}'s bill.`; }, // cash today for a tenth less
  work() { return S.clients.find(c => c.left > 0) || null; }, // the next client order to make, used by the clock
  // --- machines
  mname: i => MACHINES[S.type][i],
  svc: i => Math.round(MACH[i].c * .045), fix: i => Math.round(MACH[i].c * (S.insured ? .1 : .26)),
  machine(i, what) {
    const m = S.mach[i];
    if (what === 'buy') { if (m || S.stage < MACH[i].stage || !spend(MACH[i].c, this.mname(i), 'build')) return; S.mach[i] = { c: 100, down: false }; log(`${this.mname(i)} is up and running.`, 'good'); }
    if (what === 'service' && m && !m.down && m.c < 98 && spend(this.svc(i), 'Service', 'maintenance')) m.c = 100;
    if (what === 'fix' && m?.down && spend(this.fix(i), 'Repair', 'maintenance')) { m.down = false; m.c = 85; }
  },
  // --- weekly target
  sales: b => Object.entries(b.rev).reduce((a, [k, v]) => ['funding', 'mission rewards', 'goal rewards', 'weekly bonus', 'other businesses', 'other income', 'branch sales', 'franchise fees'].includes(k) ? a : a + v, 0),
  base() { const r = S.books.slice(-7); return r.length ? r.reduce((a, b) => a + this.sales(b), 0) / r.length : T().base * .5 * T().price; },
  weekOf(k) { const t = Math.round(this.base() * 7 * WEEK[k][1]); return { k, target: t, reward: Math.round(t * WEEK[k][2] / 10) * 10 }; },
  week(k) { if (S.wk) return; S.wk = { ...this.weekOf(k), to: this.plan() + 6, got: 0 }; log(`Target set: ${money(S.wk.target)} of sales by the end of day ${S.wk.to}.`, 'good'); },
  // --- the daily cycle
  staffed: r => S.staff.some(p => p.role === r && here(p)),
  startDay() {
    if (S.tacs?.day === S.day) S.tacs.ids.forEach((id, i) => this.kick(id, S.tacs.f[i]));
    S.clients.forEach(c => { c.left = c.q; });
    if (!S.pros || S.day - S.prosDay >= 3) this.prospects();
    const s = this.season(), was = this.season(S.day - 1); if (s && s !== was) log(`${s.n} starts today. ${s.tip}`, 'good'); if (s?.k === 'rain' && chance(.6)) S.weather = 'rain';
    const next = this.season(S.day + 3); if (next && next !== this.season(S.day + 2) && next !== s) log(`${next.n} starts in 3 days. ${next.tip}`, 'day');
    for (const i in S.mach) { const m = S.mach[i]; if (m.down) continue; m.c = clamp(m.c - rnd(2, 5) * (S.hours === 'long' ? 1.4 : 1), 0, 100); if (m.c < 45 && chance(.16 + (45 - m.c) / 120)) { m.down = true; log(`The ${this.mname(i).toLowerCase()} has broken down. Repair it in your business plan.`, 'bad'); } }
    this.auto();
  },
  auto() {
    const on = k => S.rules[k] && this.staffed(RULES[k][0]), said = [];
    if (on('rest')) { const p = S.staff.filter(p => !p.founder && here(p) && p.energy < 35).sort((a, b) => a.energy - b.energy)[0]; if (p && S.staff.filter(q => q.role === p.role && here(q)).length > 1) { p.away = S.day; p.energy = 100; said.push(`${p.first} has a day off`); } }
    if (on('praise')) { const p = S.staff.filter(p => !p.founder && here(p) && p.morale < 60).sort((a, b) => a.morale - b.morale)[0]; if (p) { act.praise(p.id); said.push(`${p.first} got a kind word`); } }
    if (on('chase')) { const n = this.late().filter(i => this.chase(i.id)).length; if (n) said.push(`${n} late payment${n === 1 ? '' : 's'} came in`); this.note = ''; }
    if (on('repay') && S.loan > 0) { const r = S.books.slice(-5), day = r.length ? r.reduce((a, b) => a + sum(b.exp), 0) / r.length : wages() + rent(), free = S.cash - day * 5; if (free > 100) { const n = Math.min(S.loan, Math.floor(free)); act.loan(-n); said.push(`${money(n)} of the loan is repaid`); } }
    if (on('service')) for (const i in S.mach) if (!S.mach[i].down && S.mach[i].c < 55 && S.cash > this.svc(i) * 4) { this.machine(i, 'service'); said.push(`the ${this.mname(i).toLowerCase()} was serviced`); }
    if (on('ads') && !S.camps.length && capacity() > (totalDemand() + this.load()) * 1.15) { const k = ['social', 'flyers'].find(k => S.cash > campCost(CAMPAIGNS[k]) * 6); if (k) { act.campaign(k); said.push(`${CAMPAIGNS[k].name.toLowerCase()} started`); } }
    if (said.length) log(`Your managers: ${said.join(', ')}.`, 'day');
  },
  endDay() {
    S.clients.slice().forEach(c => {
      const done = c.q - c.left, amt = done * this.worth(c), got = c.q ? done / c.q : 1; c.got = done; Prod.spread(done, amt);
      if (amt > 0) { const i = { id: S.nid++, c: c.id, n: c.n, amt, due: S.day + c.terms }; if (c.terms) S.inv.push(i); else { S.inv.push(i); this.pay(i); } }
      if (c.since === S.day) { c.left = 0; return; } c.mood = clamp(c.mood + (got > .97 ? 2.5 + (70 - c.mood) * .04 : -16 * (1 - got)), 0, 100); c.left = 0;
      if (c.mood < 15) { S.clients = S.clients.filter(x => x !== c); G.rep(-3); log(`${c.n} has left. Too many of their orders arrived late.`, 'bad'); }
    });
    S.inv.filter(i => i.due <= S.day && i.due + 9 > S.day).forEach(i => { if (S.inv.includes(i) && chance(i.due === S.day ? .74 + Math.min(.2, S.pow.fin * .1) : .35)) this.pay(i); });
    S.inv.filter(i => i.due + 9 <= S.day).forEach(i => { S.inv = S.inv.filter(x => x !== i); log(`${i.n} never paid ${money(i.amt)}. You have written it off.`, 'bad'); });
    if (S.wk) { S.wk.got += this.sales(S.led); if (S.day >= S.wk.to) { const w = S.wk, ok = w.got >= w.target; S.wk = null; if (ok) { book('weekly bonus', w.reward); S.weeksWon++; G.morale(4); log(`Weekly target reached. Bonus ${money(w.reward)}.`, 'good'); } else { if (w.k === 'bold') G.morale(-4); log(`Weekly target missed: ${money(w.got)} of ${money(w.target)}.`, 'bad'); } } }
  },
  hot() { return Object.values(S.mach).some(m => m.down) || this.late().length > 0 || S.clients.some(c => c.mood < 35) || (S.phase === 'night' && this.picked().ids.length === 0); },
  // --- screens
  b: (id, t, o = {}) => `<button class="btn ${o.c || ''}" data-a="bz" data-id="${id}" ${o.off ? 'disabled' : ''}>${t}</button>`,
  tags(fx, f = 1, now) {
    const l = Object.entries(fx).map(([k, v]) => { const m = MULT.includes(k), good = ['cost', 'tire', 'bo'].includes(k) ? v < 1 : m ? v > 1 : v > 0, w = this.scale(k, v, f); return `<span class="tag ${good ? 'up' : 'dn'}">${FXN[k]} ${m ? pctx(w) : k === 'tol' || k === 'bm' ? `${w > 0 ? '+' : '−'}${Math.abs(+(w * 100).toFixed(1))}%` : `${w > 0 ? '+' : '−'}${Math.abs(+w.toFixed(2))}`}</span>`; });
    const n = now || {}; if (n.morale) l.push(`<span class="tag up">Morale +${+(n.morale * f).toFixed(1)}</span>`); if (n.energy) l.push(`<span class="tag up">Energy +${+(n.energy * f).toFixed(1)}</span>`); if (n.skill) l.push(`<span class="tag up">Skill +${+(n.skill * f).toFixed(2)} each</span>`); if (n.client) l.push(`<span class="tag up">Client mood +${+(n.client * f).toFixed(1)}</span>`); if (n.me) l.push(`<span class="tag dn">Your energy −${-n.me}</span>`); return `<div class="tags">${l.join('')}</div>`;
  },
  act(x) {
    const [a, id, c] = String(x).split('|'); this.note = ''; if (a !== 'drop') this.sure = 0;
    if (a === 'tab') this.tab = id; if (a === 'tac') this.tactic(id); if (a === 'strat') this.setStrat(id); if (a === 'week') this.week(id); if (a === 'sign') this.sign(+id); if (a === 'ask') this.ask(+c, id); if (a === 'drop') this.drop(+id); if (a === 'chase') this.chase(+id); if (a === 'bill') this.sellBill(+id); if (a === 'mach') this.machine(c, id); if (a === 'rule') S.rules[id] = !S.rules[id];
  },
  html() {
    const tabs = [['day', S.phase === 'night' ? 'Tomorrow' : 'Today'], ['strat', 'Strategy'], ['clients', 'Clients'], ['mach', 'Machines'], ['rules', 'Managers'], ['tale', 'Your story']];
    return `<div class="card dash biz" role="dialog" aria-modal="true" aria-labelledby="mt"><header style="background:#7a3fb0"><h2 id="mt" tabindex="-1">Business plan</h2><span class="mc">${money(S.cash)}</span><button class="ic" data-a="mclose" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div><div class="seg fn" role="group" aria-label="Section">${tabs.map(([k, n]) => `<button data-a="bz" data-id="tab|${k}" aria-pressed="${this.tab === k}">${n}</button>`).join('')}</div>${this.note ? `<p class="tip" role="status">${esc2(this.note)}</p>` : ''}${this['v_' + this.tab]()}</div></div>`;
  },
  forecast() { // expected orders against what the team can make, with tomorrow's chosen tactics counted
    const p = this.picked(), m = k => S.phase === 'day' ? 1 : p.ids.reduce((a, id, i) => a * (TACTICS[id].fx[k] ? this.scale(k, TACTICS[id].fx[k], p.f[i]) : 1), 1);
    const want = Math.round(totalDemand() * m('demand') + this.load()), can = Math.round(capacity() * m('ops')), r = want / Math.max(1, can), top = Math.max(want, can, 1);
    return `<div class="fc"><div><span>Orders expected</span><i class="bar"><u style="width:${want / top * 100}%;background:#257de0"></u></i><b>${want}</b></div><div><span>Your team can make</span><i class="bar"><u style="width:${can / top * 100}%;background:${r > 1 ? 'var(--bad)' : 'var(--good)'}"></u></i><b>${can}</b></div><p class="note">${r > 1 ? 'More orders than your team can handle. Overtime helps. A flash sale would make it worse.' : r > .85 ? 'A full day. A bundle offer earns more without bringing in extra people.' : 'Your team has time to spare. A good day for a flash sale, free samples or training.'}</p></div>`;
  },
  v_day() {
    const d = this.plan(), p = this.picked(), n = this.slots() - p.ids.length, s = this.season(d), first = Math.floor((d - 1) / 30) * 30, cells = [...Array(30).keys()].map(i => { const x = this.season(first + i + 1); return `<i class="${x ? 'se-' + x.k : ''} ${first + i + 1 === d ? 'now' : ''}" title="Day ${first + i + 1}${x ? ', ' + x.n : ''}">${first + i + 1}</i>`; }).join('');
    const up = SEASONS.map(x => { let a = first + x.a; if (first + x.b < d) a += 30; return { ...x, in: a - d }; }).sort((a, b) => a.in - b.in), w = S.wk;
    return `<p class="hl">Day ${d}${s ? `: ${s.n}` : ''}</p><p class="hs">${s ? s.tip : `${up[0].n} starts in ${up[0].in} day${up[0].in === 1 ? '' : 's'}. ${up[0].tip}`}</p>
      ${this.forecast()}<h3>${n ? `Pick your tactics, ${n} left` : 'Your tactics are set'}</h3><p class="note">Each one lasts a single day. The same tactic two days running works half as well.${S.stage < 3 ? ` You get a third choice as a ${STAGES[2].name.toLowerCase()}.` : ''}</p>
      <div class="tacs">${Object.entries(TACTICS).map(([k, t]) => { const i = p.ids.indexOf(k), on = i > -1, f = on ? p.f[i] : this.power(k), c = this.tacCost(k), off = on ? S.phase !== 'night' : !n || S.cash < c || (k === 'calls' && !S.clients.length); return `<button data-a="bz" data-id="tac|${k}" aria-pressed="${on}" ${off ? 'disabled' : ''}><b>${t.n}</b><span>${k === 'calls' && !S.clients.length ? 'You need a regular client first.' : t.about}</span>${this.tags(t.fx, f, t.now)}<em>${on ? S.phase === 'night' ? 'Chosen. Press to undo' : 'Running today' : `${c ? money(c) : 'Free'}${f < 1 ? ', half strength today' : ''}`}</em></button>`; }).join('')}</div>
      <h3>Weekly target</h3>${w ? `<p>${WEEK[w.k][0]}: ${money(w.got + (S.phase === 'day' ? this.sales(S.led) : 0))} of ${money(w.target)} in sales, until the end of day ${w.to}.</p><div class="bar" style="height:12px;margin:8px 0"><u style="width:${clamp((w.got + (S.phase === 'day' ? this.sales(S.led) : 0)) / w.target, 0, 1) * 100}%"></u></div><p class="note">Bonus ${money(w.reward)}.</p>` : `<div class="wks">${Object.keys(WEEK).map(k => { const x = this.weekOf(k); return `<div><b>${WEEK[k][0]}</b><p>${WEEK[k][3]} ${money(x.target)} in 7 days.</p>${this.b('week|' + k, `Go for ${money(x.reward)}`)}</div>`; }).join('')}</div>`}
      <h3>The next 30 days</h3><div class="cal">${cells}</div>${up.map(x => `<div class="kv"><span><i class="key1 se-${x.k}"></i>${x.n}, ${x.in <= 0 ? 'now' : `in ${x.in} day${x.in === 1 ? '' : 's'}`}</span>${this.tags(x.fx)}</div>`).join('')}`.replace('The next 30 days', `Days ${first + 1} to ${first + 30}`);
  },
  v_strat() {
    const r = this.rank(), cost = this.stratCost(), nx = RANKS[r + 1];
    return `<p class="hl">${STRATS[S.strat].n}</p><p class="hs">${S.strat === 'even' ? 'Choosing how you compete makes every other decision easier. Your first choice is free.' : `${RANKS[r][0]}. ${nx ? `In ${nx[2] - (S.day - S.stratDay)} day${nx[2] - (S.day - S.stratDay) === 1 ? '' : 's'} its strengths grow to ${nx[1] * 100}%.` : 'Its strengths are at 125%, as high as they go.'}`}</p>
      <div class="tacs two2">${Object.entries(STRATS).map(([k, s]) => { const on = k === S.strat; return `<button data-a="bz" data-id="strat|${k}" aria-pressed="${on}" ${on || S.cash < cost ? 'disabled' : ''}><b>${s.n}</b><span>${s.about} ${s.tip}</span>${this.tags(s.fx)}<em>${on ? 'Your strategy' : cost ? `Switch for ${money(cost)}` : 'Choose'}</em></button>`; }).join('')}</div><p class="note">Strengths start at 50% and grow with practice: 75% after 5 days, 100% after 12 and 125% after 25. Weak spots apply in full from day one. Switching starts the practice again.</p>`;
  },
  v_clients() {
    const free = Math.round(capacity() - totalDemand() - this.load()), l = S.inv.slice().sort((a, b) => a.due - b.due);
    return `<p class="hl">${S.clients.length ? `${S.clients.length} regular client${S.clients.length === 1 ? '' : 's'}, ${this.load()} orders a day` : 'No regular clients yet'}</p><p class="hs">Regular clients order every day at an agreed price. Your team makes their orders between other customers. ${free >= 0 ? `You have time for about ${free} more orders a day.` : `You are already ${-free} orders a day over what your team can make.`}</p>
      ${S.clients.map(c => { const used = c.ask === S.day; return `<section class="cl"><div class="kv"><b>${esc2(c.n)}</b><span>${c.q} orders a day at ${money(this.worth(c))}</span></div><div class="cm"><span>Mood ${Math.round(c.mood)} of 100</span><i class="bar"><u style="width:${c.mood}%;background:${c.mood < 35 ? 'var(--bad)' : 'var(--good)'}"></u></i><span>${Real.terms(c.terms)}</span></div><p class="note">${S.phase === 'day' ? `${c.q - c.left} of ${c.q} made today.` : `${c.got} of ${c.q} made on the last day.`} Paid you ${money(c.paid)} so far.${used ? ' You have already spoken today.' : ''}</p><div class="btns">${this.b(`ask|more|${c.id}`, 'Ask for more orders', { c: 'alt', off: used })}${this.b(`ask|price|${c.id}`, 'Raise their price 6%', { c: 'alt', off: used })}${c.terms ? this.b(`ask|sooner|${c.id}`, 'Ask to be paid sooner', { c: 'alt', off: used }) : ''}${this.b(`ask|gift|${c.id}`, `Send a gift, ${money(G.k(35))}`, { c: 'alt', off: used || S.cash < G.k(35) })}${this.b(`drop|${c.id}`, this.sure === c.id ? 'Yes, stop' : 'Stop supplying', { c: 'no' })}</div></section>`; }).join('')}
      <h3>Looking for a supplier</h3>${S.pros?.length ? S.pros.map(p => `<div class="row"><div><b>${esc2(p.n)}</b><p>${p.q} orders a day at ${money(this.worth(p))} each. ${Real.terms(p.terms)}. Leaves about ${money((this.worth(p) - unitCost()) * p.q)} a day after supplies.</p></div>${this.b('sign|' + p.id, 'Sign', { off: S.clients.length >= this.room() })}</div>`).join('') : '<p class="note">Nobody new is asking. Fresh enquiries come every three days.</p>'}<p class="note">You can hold ${this.room()} regular clients at your size.</p>
      <h3>Money owed to you${l.length ? `: ${money(this.owed())}` : ''}</h3>${l.length ? l.map(i => { const n = this.plan() - i.due; return `<div class="row"><div><b>${esc2(i.n)}</b><p class="${n > 0 ? 'bad' : ''}">${money(i.amt)}, ${n > 0 ? `${n} day${n === 1 ? '' : 's'} late` : n === 0 ? 'due today' : `due on day ${i.due}`}</p></div>${n > 0 ? this.b('chase|' + i.id, i.called === S.day ? 'Called today' : 'Chase payment', { c: 'alt', off: i.called === S.day }) : ''}${n > 5 ? '' : this.b('bill|' + i.id, `Get ${money(i.amt * .9)} now`, { c: 'alt' })}</div>`; }).join('') : '<p class="note">Nothing outstanding.</p>'}${l.length ? '<p class="note">Your bank will buy a bill for 10% less than it is worth, if it is not more than five days late.</p>' : ''}<p class="note">Sales on credit count as income when the money arrives. Finance people get you paid faster.</p>`;
  },
  v_mach() {
    const own = Object.values(S.mach), low = own.filter(m => m.down || m.c < 50).length;
    return `<p class="hl">${!own.length ? 'No machines yet' : low ? `${low} machine${low === 1 ? '' : 's'} need${low === 1 ? 's' : ''} attention` : 'Machines are running well'}</p><p class="hs">Machines wear a little every day. Below 50% they work at half effect and can break down.</p>${MACH.map((d, i) => { const m = S.mach[i], lock = S.stage < d.stage; return `<div class="row"><div><b>${this.mname(i)}</b><p>${lock ? `Unlocks when you are a ${STAGES[d.stage - 1].name.toLowerCase()}.` : d.about}</p>${this.tags(d.fx, m && (m.down ? 0 : m.c < 50 ? .5 : 1) || 1)}${m ? `<div class="cm"><span class="${m.down ? 'bad' : ''}">${m.down ? 'Broken down, no effect' : `Condition ${Math.round(m.c)}%`}</span><i class="bar"><u style="width:${m.down ? 0 : m.c}%;background:${m.c < 50 ? 'var(--bad)' : 'var(--good)'}"></u></i></div>` : ''}</div>${lock ? '' : !m ? this.b(`mach|buy|${i}`, money(d.c), { off: S.cash < d.c }) : m.down ? this.b(`mach|fix|${i}`, `Repair, ${money(this.fix(i))}`, { off: S.cash < this.fix(i) }) : this.b(`mach|service|${i}`, `Service, ${money(this.svc(i))}`, { c: 'alt', off: m.c >= 98 || S.cash < this.svc(i) })}</div>`; }).join('')}<p class="note">${S.insured ? 'Your insurance covers most of each repair.' : 'Equipment insurance, in Finance, makes repairs much cheaper.'}</p>`;
  },
  v_tale: () => Life.v_tale(),
  v_rules() {
    return `<p class="hl">Let your managers handle it</p><p class="hs">Turn on what you do not want to do by hand. Each job needs someone at work in that department.</p>${Object.entries(RULES).map(([k, [r, n, t]]) => { const ok = this.staffed(r); return `<button class="sw" role="switch" aria-checked="${!!S.rules[k]}" data-a="bz" data-id="rule|${k}"><i></i><div><b>${n}</b><p>${t} ${ok ? '' : `<span class="bad">Waiting for a teammate in ${ {ppl: 'the people team'}[r] || ROLES[r].name.toLowerCase()}.</span>`}</p></div></button>`; }).join('')}`;
  }
};

// Situations that come from the choices above.
EVENTS.push(
  { id: 'clientupset', dept: 'ops', w: 6, when: () => S.clients?.some(c => c.mood < 48), ctx: () => ({ id: S.clients.filter(c => c.mood < 48)[0].id }), title: 'A client is losing patience', text: c => `${S.clients.find(x => x.id === c.id)?.n || 'A client'} calls. Their orders keep arriving late and they are looking at other suppliers.`,
    choices: c => { const m = n => { const x = S.clients.find(x => x.id === c.id); if (x) x.mood = clamp(x.mood + n, 0, 100); }, k = G.k(90); return [{ t: `Visit with an apology and a ${money(k)} credit`, h: 'Mends the relationship', cost: k, do: () => { G.cash(-k, 'Client credit', 'clients'); m(24); return 'They appreciate you coming in person.'; } }, { t: 'Promise to do better', h: 'Free, but they have heard it before', do: () => { if (chance(.5)) { m(10); return 'They give you one more chance.'; } m(-6); return 'They sound unconvinced.'; } }, { t: 'Agree on a smaller daily order', h: 'Less income, easier to keep up', do: () => { const x = S.clients.find(x => x.id === c.id); if (x) x.q = Math.max(1, Math.round(x.q * .7)); m(12); return 'A smaller order you can always deliver suits you both.'; } }]; } },
  { id: 'machnoise', dept: 'ops', w: 4, when: () => Object.values(S.mach || {}).some(m => !m.down && m.c < 75), ctx: () => ({ i: Object.keys(S.mach).find(i => !S.mach[i].down && S.mach[i].c < 75) }), title: 'A machine sounds wrong', text: c => `The ${Biz.mname(c.i).toLowerCase()} is making a grinding noise in the middle of a busy morning.`,
    choices: c => [{ t: 'Stop and service it now', h: 'Slower today, safe afterwards', do: () => { S.mach[c.i].c = 95; G.cash(-Biz.svc(c.i), 'Service', 'maintenance'); G.mod('ops', .85, 0, 'Machine being serviced'); return 'A worn belt. Glad you stopped.'; } }, { t: 'Keep it running', h: 'It might be nothing', do: () => { if (chance(.45)) { S.mach[c.i].down = true; return 'It stops with a loud bang. Now it needs a proper repair.'; } S.mach[c.i].c = Math.max(5, S.mach[c.i].c - 10); return 'The noise fades. This time.'; } }] },
  { id: 'festorder', dept: 'mkt', w: 7, when: () => { const s = Biz.season(S.day + 4); return s && ['lamp', 'wed'].includes(s.k) && !Biz.season(S.day); }, ctx: () => { const n = Math.round(G.capacity() * rnd(.6, 1)); return { n, pay: Math.round(n * G.price() * 1.25) }; }, title: 'An early festive order', text: c => `A family firm wants ${c.n} orders ready within 5 days, before the season starts. They offer ${money(c.pay)}.`,
    choices: c => [{ t: 'Take the order', h: 'Good money, busy days', do: () => { S.contracts.push({ name: 'Festive order', left: c.n, n: c.n, due: S.day + 5, pay: c.pay }); return 'Signed. Finish it before the rush starts.'; } }, { t: 'Ask for 15% more', h: 'They may walk away', do: () => { if (chance(.5)) { S.contracts.push({ name: 'Festive order', left: c.n, n: c.n, due: S.day + 5, pay: Math.round(c.pay * 1.15) }); return 'They grumble, then agree.'; } return 'They found someone cheaper.'; } }, { t: 'Say you are full', h: 'Keep the team fresh', do: () => { G.morale(3); return 'The team is relieved.'; } }] },
  { id: 'stratlow', dept: 'fin', w: 4, when: () => S.strat === 'low', title: 'A price war starts', text: () => 'Budget Bazaar has cut its prices below yours and put up a sign saying so.', choices: () => [{ t: 'Match them for 3 days', h: 'Keep customers, earn less', do: () => { G.mod('demand', 1.12, 3, 'Price war'); G.cash(-G.k(120), 'Price matching', 'marketing'); return 'Your regulars stay put, and so do a few of theirs.'; } }, { t: 'Hold your price and talk value', h: 'Some will leave for a while', do: () => { G.mod('demand', .93, 2, 'Price war'); G.rep(3); return 'A few leave. Those who stay respect it.'; } }] },
  { id: 'stratprem', dept: 'mkt', w: 4, when: () => S.strat === 'prem', title: 'A magazine wants a photo', text: () => 'A design magazine is writing about beautifully made things. They want to visit today, while you are busy.', choices: () => [{ t: 'Give them the full tour', h: 'Slower today, great publicity', do: () => { G.mod('ops', .85, 0, 'Magazine visit'); G.aware(7); G.rep(4); return 'The photographer could not stop taking pictures.'; } }, { t: 'Send samples instead', h: 'A little publicity', do: () => { G.cash(-G.k(40), 'Samples', 'marketing'); G.aware(3); return 'They print one small photo.'; } }] },
  { id: 'stratfast', dept: 'ops', w: 4, when: () => S.strat === 'fast', ctx: () => ({ pay: G.k(320) }), title: 'Needed tonight', text: c => `A shop two streets away has run out of everything. They offer ${money(c.pay)} if you can deliver before closing.`, choices: c => [{ t: 'Everybody on it', h: 'Good money, tired team', do: () => { G.cash(c.pay, 'Express job'); G.energy(-14); G.rep(2); return 'Delivered with four minutes to spare.'; } }, { t: 'Not today', h: 'Protect the team', do: () => { G.morale(2); return 'They understand.'; } }] },
  { id: 'stratlocal', dept: 'mkt', w: 4, when: () => S.strat === 'local', title: 'The street fair needs help', text: () => 'The neighbourhood is short of a sponsor for its street fair. Everyone is looking at you.', choices: () => { const k = G.k(130); return [{ t: `Sponsor it for ${money(k)}`, h: 'The whole street will know', cost: k, do: () => { G.cash(-k, 'Street fair', 'marketing'); G.aware(6); G.rep(5); return 'Your name is on every banner.'; } }, { t: 'Lend two people for the day', h: 'Slower today, goodwill', do: () => { G.mod('ops', .85, 0, 'Helping at the fair'); G.rep(4); return 'They come back tired and proud.'; } }, { t: 'Not this year', h: 'People will remember', do: () => { G.rep(-3); return 'The organiser nods politely.'; } }]; } },
  { id: 'stratgreen', dept: 'lab', w: 4, when: () => S.strat === 'green', title: 'Somebody checks your claims', text: () => 'A journalist asks where your recycled materials come from. They want paperwork.', choices: () => { const k = G.k(110); return [{ t: `Pay ${money(k)} for a proper certificate`, h: 'Settles it for good', cost: k, do: () => { G.cash(-k, 'Certificate'); G.rep(7); return 'You frame it by the door.'; } }, { t: 'Explain honestly what you do', h: 'Depends on the journalist', do: () => { if (chance(.6)) { G.rep(4); G.aware(2); return 'They like the honesty and say so.'; } G.rep(-4); return 'The article asks more questions than it answers.'; } }]; } },
  { id: 'monsoon', dept: 'ops', w: 6, when: () => Biz.season(S.day)?.k === 'rain', title: 'Water in the stockroom', text: () => 'Heavy rain has found a way in, and your materials are on the floor.', choices: () => { const k = G.k(80); return [{ t: `Call someone to fix it, ${money(k)}`, h: 'Saves the stock', cost: k, do: () => { G.cash(-k, 'Roof repair', 'maintenance'); return 'Dry again within the hour.'; } }, { t: 'Everyone moves boxes', h: 'Free, tiring', do: () => { G.energy(-10); G.stock(-.05); return 'Wet shoes, mostly dry stock.'; } }, { t: 'Hope it stops', h: 'Risky', do: () => { if (chance(.4)) return 'The rain stops in time.'; G.stock(-.35); return 'A third of your materials are ruined.'; } }]; } }
);
