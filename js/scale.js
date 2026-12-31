// The company beyond the first building: branches, supply, brand, research, leadership and investors.
// Lasting effects are listed by Big.fx() and join Biz.fx(), so one set of formulas runs the whole game.
Object.assign(FXN, { bs: 'Branch sales', bo: 'Cost of new branches', bm: 'Branch margin', hq: 'Branches you can manage', brand: 'Brand strength', mor: 'Team morale', learn: 'Skill gained a day' });
MULT.push('bs', 'bo');
STAGES.push(
  { name: 'National company', rev: 900000, br: 12, cty: 4 },
  { name: 'Household name', rev: 4000000, br: 40, brd: 55 },
  { name: 'Multinational', rev: 18000000, br: 90, abr: 2 },
  { name: 'Global giant', rev: 90000000, br: 220, brd: 80 }
);
// k: [name, stage, how rich the market is, most branches it can hold, abroad]
const MARKETS = {
  pune: ['Pune', 3, .95, 6], jaipur: ['Jaipur', 3, .85, 6], ahmd: ['Ahmedabad', 3, .95, 8], blr: ['Bengaluru', 4, 1.15, 12], hyd: ['Hyderabad', 4, 1.05, 10], chn: ['Chennai', 4, 1, 10], kol: ['Kolkata', 5, .95, 14], del: ['Delhi', 5, 1.2, 26], mum: ['Mumbai', 5, 1.3, 26], town: ['Smaller towns', 6, .75, 90],
  dub: ['Dubai', 7, 1.5, 20, 1], sin: ['Singapore', 7, 1.6, 16, 1], uk: ['United Kingdom', 7, 1.7, 40, 1], ger: ['Germany', 8, 1.8, 50, 1], usa: ['United States', 8, 2, 120, 1]
};
// Upgrades with levels. lv: [name, cost, stage, running cost a day]; fx is per level, or one entry for each level.
const TRACKS = {
  hq: { n: 'Head office', tab: 'grow', about: 'Every branch needs managing. Go over your limit and all branches sell less.', lv: [['Office above the shop', 3500, 3, 50], ['Office building', 28000, 5, 350], ['Company tower', 130000, 6, 1200], ['City campus', 800000, 7, 6000], ['World headquarters', 5000000, 8, 20000]], fx: [{ hq: 8 }, { hq: 20 }, { hq: 50 }, { hq: 130 }, { hq: 300 }] },
  fac: { n: 'Factories', tab: 'grow', about: 'Make what your branches sell instead of buying it in.', lv: [['Small workshop', 18000, 4, 120], ['Factory', 90000, 5, 500], ['Large plant', 450000, 6, 2200], ['Factory network', 2500000, 8, 9000]], fx: { bm: .035, cost: .96 } },
  wh: { n: 'Warehouses', tab: 'ops', about: 'Stock sits close to your branches.', lv: [['Regional warehouse', 9000, 4, 80], ['Three warehouses', 50000, 5, 350], ['Automated warehouses', 300000, 7, 1500]], fx: { bm: .015, bs: 1.04 } },
  fleet: { n: 'Delivery fleet', tab: 'ops', about: 'Faster deliveries to customers and branches.', lv: [['Two delivery vans', 3000, 3, 40], ['Van fleet', 16000, 4, 150], ['Truck fleet', 120000, 6, 800], ['Own freight line', 900000, 8, 4000]], fx: { bs: 1.05, patience: 1.05 } },
  auto: { n: 'Automation', tab: 'ops', about: 'The same team finishes more orders on your main site.', lv: [['Smart tools', 4000, 3, 30], ['Conveyor system', 24000, 4, 120], ['Robot arms', 140000, 6, 600], ['Fully automatic floor', 800000, 8, 3000]], fx: { ops: 1.14 } },
  qs: { n: 'Quality system', tab: 'ops', about: 'Fewer mistakes everywhere.', lv: [['Checklists', 1200, 2, 15], ['Quality certificate', 12000, 4, 80], ['Quality department', 120000, 6, 600]], fx: { sat: 2, brand: 2 } },
  acad: { n: 'Training academy', tab: 'team', about: 'Everybody learns faster and works better.', lv: [['Training room', 2500, 2, 30], ['Company academy', 25000, 4, 150], ['Management school', 200000, 6, 900]], fx: { learn: .02, ops: 1.03 } },
  ben: { n: 'Benefits', tab: 'team', about: 'People stay longer when they are looked after.', lv: [['Health cover', 1500, 2, 30], ['Family benefits', 12000, 4, 120], ['Share scheme', 120000, 6, 700]], fx: { mor: 4 } },
  lead: { n: 'Leadership team', tab: 'team', about: 'Directors run what you no longer have time for.', lv: [['Operations director', 6000, 3, 110], ['Marketing director', 20000, 4, 250], ['Finance director', 60000, 5, 500], ['International director', 300000, 7, 2000]], fx: [{ hq: 5, ops: 1.04 }, { brand: 4, bs: 1.04 }, { hq: 10, bm: .01 }, { hq: 30, bs: 1.06 }] },
  look: { n: 'Brand identity', tab: 'mkt', about: 'Your logo, colours and packaging.', lv: [['Professional logo', 800, 2, 5], ['Brand guidebook', 6000, 3, 30], ['Signature look', 60000, 5, 200], ['World-famous icon', 700000, 7, 1500]], fx: { brand: 7, tol: .015 } },
  loyal: { n: 'Loyalty programme', tab: 'mkt', about: 'Gives customers a reason to come back.', lv: [['Stamp card', 700, 2, 15], ['Phone app', 8000, 3, 70], ['Member tiers', 80000, 5, 400], ['One card everywhere', 600000, 7, 2000]], fx: { demand: 1.04, bs: 1.05 } },
  star: { n: 'Brand ambassador', tab: 'mkt', about: 'A familiar face speaks for you.', lv: [['Local hero', 1800, 3, 50], ['Regional actor', 18000, 4, 250], ['Sports star', 150000, 6, 1500], ['Film star', 900000, 8, 7000]], fx: { brand: 4, aw: .4 } },
  cause: { n: 'Community fund', tab: 'mkt', about: 'Give something back, and people remember.', lv: [['Support a local school', 1000, 2, 20], ['Scholarship fund', 20000, 4, 200], ['National foundation', 250000, 6, 1500]], fx: { brand: 3, sat: 1 } }
};
// Research: [name, cost, lab work, stage, effect, about]
const PROGS = {
  test: ['Quality testing', 1500, 4, 2, { sat: 4 }, 'Every product is tried out before it is sold.'], bud: ['Budget range', 4000, 6, 3, { demand: 1.08, bs: 1.08 }, 'A simpler version for customers who watch every rupee.'], lux: ['Luxury range', 6000, 8, 3, { tol: .05, bs: 1.08 }, 'Beautifully made, and priced to match.'],
  own: ['Your own materials', 12000, 10, 3, { cost: .93, bm: .02 }, 'Develop materials that cost less to make.'], pat: ['Patent your best idea', 20000, 12, 4, { tol: .04, bs: 1.1 }, 'Nobody else is allowed to copy it.'], kit: ['Standard branch design', 25000, 12, 4, { bo: .85 }, 'Every new branch opens from the same plan.'],
  exp: ['Export approval', 60000, 15, 6, { brand: 3 }, 'Lets you open branches abroad.'], smart: ['Smart products', 200000, 22, 7, { bs: 1.18, tol: .04 }, 'Products that order their own refills.'], next: ['Future lab', 1200000, 32, 8, { bs: 1.2, brand: 5 }, 'Ideas nobody has thought of yet.']
};
const PROMISE = { none: ['No promise yet', {}, [], ''], rel: ['Always reliable', { sat: 3 }, ['fast', 'low'], 'Right first time, every time.'], sty: ['Beautifully made', { tol: .03 }, ['prem'], 'People show it to their friends.'], fri: ['Friendly to everyone', { demand: 1.05 }, ['local', 'low'], 'A warm welcome, always.'], cle: ['Clever ideas', { bs: 1.06 }, ['green', 'fast'], 'Always a step ahead.'] };
const BUDGET = [['None', 0, 0, 0], ['Low', .01, 5, .3], ['Medium', .03, 10, .7], ['High', .06, 16, 1.2]];
const SECT = {
  grow: [['over', 'Next stage'], ['sell', 'Ways to sell'], ['net', 'Branches'], ['sup', 'Head office'], ['comp', 'Companies'], ['val', 'Investors']],
  lab: [['dev', 'New products'], ['range', 'Your range'], ['res', 'Research']], mkt: [['camp', 'Campaigns'], ['brand', 'Brand'], ['loyal', 'Loyalty']],
  ops: [['run', 'Every day'], ['sys', 'Systems']], team: [['ppl', 'People'], ['co', 'Company']]
};
const pl = (n, w, m = w + 's') => `${Math.round(n).toLocaleString('en-IN')} ${Math.round(n) === 1 ? w : m}`;

const Big = {
  sec: {}, note: '', c: null, sure: '',
  init() {
    const b = S.big ||= {}, d = { lv: {}, net: {}, ver: {}, star: null, prog: null, rd: 0, done: [], promise: 'none', budget: 0, eq: null, deals: [], dealDay: 0, vals: [], mood: 1, ipo: 0, raised: -99, auto: false };
    for (const k in d) if (b[k] === undefined) b[k] = d[k]; this.c = null; this.note = ''; this.sec = {};
    if (b.eq === null) b.eq = Math.min(30, this.target()); this.c = null;
  },
  at(p) { return this.sec[p] || SECT[p]?.[0][0]; },
  lv: k => S.big.lv[k] || 0,
  // --- effects
  fx() {
    if (this.c?.b === S.big) return this.c.l; if (!S.big) return []; const l = [], put = fx => { for (const k in fx) l.push(['big', k, fx[k]]); }, b = S.big;
    for (const k in TRACKS) for (let i = 0; i < this.lv(k); i++) put(Array.isArray(TRACKS[k].fx) ? TRACKS[k].fx[i] : TRACKS[k].fx);
    b.done.forEach(k => put(PROGS[k][4])); put(PROMISE[b.promise][1]); if (b.budget) put({ aw: BUDGET[b.budget][3] });
    const v = this.versions(); if (v) put({ demand: 1 + v * .015, bs: 1 + v * .03 }); if (b.star !== null) put({ demand: 1.05, bs: 1.04 });
    const e = (b.eq || 20) - 20; put({ demand: 1 + e * .003, tol: e * .001 }); this.c = { b, l }; return l;
  },
  tot() { const l = this.fx(), c = this.c; if (!c) return { x: {}, s: {} }; if (!c.t) { c.t = { x: {}, s: {} }; l.forEach(([, k, v]) => { if (MULT.includes(k)) c.t.x[k] = (c.t.x[k] ?? 1) * v; else c.t.s[k] = (c.t.s[k] || 0) + v; }); } return c.t; }, // the totals, worked out once and kept until something changes
  // --- brand
  versions: () => Object.values(S.big.ver).reduce((a, n) => a + n, 0),
  brandParts() {
    const b = S.big, n = this.branches(), fr = n ? Object.values(b.net).reduce((a, m) => a + (m.fr ? m.n : 0), 0) / n : 0;
    return [['Reputation', S.rep * .25], ['How many people know you', S.aw * .12], ['Identity, faces and good causes', Biz.sum('brand')], ['Brand advertising', BUDGET[b.budget][2]], ['A promise that fits your strategy', PROMISE[b.promise][2].includes(S.strat) ? 6 : 0], ['Franchised branches', -fr * 7], ['More branches than you can manage', -Math.max(0, this.load() / this.cap() - 1) * 30]];
  },
  target() { return clamp(8 + this.brandParts().reduce((a, x) => a + x[1], 0), 0, 100); },
  // --- branches
  branches: () => Object.values(S.big.net).reduce((a, m) => a + m.n, 0),
  cities: ab => Object.entries(S.big.net).filter(([k, m]) => m.n && (ab === undefined || !!MARKETS[k][4] === ab)).length,
  load: () => Object.values(S.big.net).reduce((a, m) => a + m.n * (m.fr ? .4 : 1), 0),
  cap: () => 2 + Biz.sum('hq'),
  open: k => S.stage >= MARKETS[k][1] && (!MARKETS[k][4] || S.big.done.includes('exp')),
  cost(k, n = 1) { const m = MARKETS[k], s = S.big.net[k], all = this.branches(); let c = 0; for (let i = 0; i < n; i++) c += 2300 * m[2] * (m[4] ? 1.5 : 1) * (1 + (all + i) / 45) * (!s?.n && i === 0 ? 1.4 : 1); return Math.round(c * Biz.x('bo') * (s?.fr ? .3 : 1) / 10) * 10; },
  crowd() { return Math.min(1, Math.pow(this.cap() / Math.max(1, this.load()), .8)); },
  per(k, fr, r = 1) { // what one branch sells and earns in a day
    const sales = T().base * T().price * .68 * MARKETS[k][2] * r * Biz.x('bs') * (.6 + S.big.eq * .01) * (.75 + S.rep * .005) * this.crowd() * (fr ? .92 : 1);
    if (fr) return { sales, inc: sales * .1, net: sales * .1 };
    const base = T().base * T().price * .68 * MARKETS[k][2] * .2; return { sales, inc: sales, net: sales * Math.min(.62, .46 + Biz.sum('bm')) - base };
  },
  grow(k, n) { const m = S.big.net[k] ||= { n: 0, fr: false, r: 0, inc: 0, net: 0 }; m.r = (m.r * m.n + .35 * n) / (m.n + n); m.n += n; },
  openBranch(k, n) { const m = MARKETS[k], s = S.big.net[k]; n = Math.min(n, m[3] - (s?.n || 0)); if (n < 1 || !this.open(k)) return false; if (!spend(this.cost(k, n), `Branches in ${m[0]}`, 'build')) return false; this.grow(k, n); return true; },
  mode(k) { const s = S.big.net[k] ||= { n: 0, fr: false, r: 0, inc: 0, net: 0 }; if (s.fr && s.n) { const c = this.backCost(k); if (!spend(c, 'Buying back branches', 'build')) return; } s.fr = !s.fr; },
  backCost(k) { return Math.round(this.cost(k) / .3 * .7 * S.big.net[k].n / 10) * 10; },
  close(k) { const s = S.big.net[k]; if (!s?.n) return; if (this.sure !== k) { this.sure = k; this.note = `Close one branch in ${MARKETS[k][0]}? You get nothing back. Press again to confirm.`; return; } this.sure = ''; s.n--; if (!s.n) { s.r = 0; s.inc = s.net = 0; } },
  // --- buying other companies
  newDeals() {
    const open = Object.keys(MARKETS).filter(k => this.open(k) && MARKETS[k][3] - (S.big.net[k]?.n || 0) >= 3).sort(() => Math.random() - .5), names = ['Swift Supply', 'Banyan Stores', 'Red Kite Trading', 'Mango Lane', 'Silver Oak Group', 'Northgate', 'Tidewater & Co', 'Lotus House', 'Bluebird Partners', 'Copper Pot'].sort(() => Math.random() - .5); S.big.dealDay = S.day;
    S.big.deals = open.slice(0, 2).map((k, i) => { const n = Math.min(MARKETS[k][3] - (S.big.net[k]?.n || 0), Math.max(3, Math.round(rnd(3, 5 + this.branches() * .2)))); const own = this.cost(k, n) / (S.big.net[k]?.fr ? .3 : 1); return { id: S.nid++, k, n, name: names[i], price: Math.round(own * rnd(.6, 1.05) / 10) * 10, r: +rnd(.45, .9).toFixed(2), tried: false }; });
  },
  haggle(id) { const d = S.big.deals.find(d => d.id === id); if (!d || d.tried) return; d.tried = true; if (chance(Mod.has('charm') ? .62 : .5)) { d.price = Math.round(d.price * .85 / 10) * 10; this.note = `${d.name} accepts 15% less.`; } else { S.big.deals = S.big.deals.filter(x => x !== d); this.note = `${d.name} is offended and calls off the sale.`; } },
  acquire(id) { const d = S.big.deals.find(d => d.id === id), s = S.big.net[d?.k]; if (!d || !spend(d.price, d.name, 'build')) return; S.big.deals = S.big.deals.filter(x => x !== d); const m = S.big.net[d.k] ||= { n: 0, fr: false, r: 0, inc: 0, net: 0 }, n = Math.min(d.n, MARKETS[d.k][3] - m.n); m.r = (m.r * m.n + d.r * n) / (m.n + n); m.n += n; S.big.eq = Math.max(0, S.big.eq - 2); log(`${d.name} is now part of ${S.name}.`, 'good'); },
  ventCost: v => Math.round(11000 * Math.pow(1.95, (v.lv || 1) - 1)), ventX: v => Math.pow(1.75, (v.lv || 1) - 1),
  expand(id) { const v = S.ventures.find(v => v.id === id); if (!v || (v.lv || 1) >= 6 || !spend(this.ventCost(v), 'Expansion', 'build')) return; v.lv = (v.lv || 1) + 1; },
  // --- value and investors
  earn() { const r = S.books.slice(-14); return r.length ? r.reduce((a, b) => a + b.profit + (b.exp['investor share'] || 0), 0) / r.length : 0; },
  value() { return Math.max(1000, Math.round(Math.max(0, this.earn()) * 80 * (.8 + S.big.eq / 100) * S.big.mood * (S.big.ipo ? 1.3 : 1) + Math.max(0, S.cash) * .9 - S.loan)); },
  limit: () => S.big.ipo ? .6 : .4,
  canRaise(p) { return S.stage >= 3 && this.earn() > 0 && S.equity + p <= this.limit() + 1e-9 && (S.big.ipo || S.day - S.big.raised >= 10); },
  raise(p) { if (!this.canRaise(p)) return; const a = Math.round(this.value() * p * (S.big.ipo ? 1 : .85)); S.equity = +(S.equity + p).toFixed(3); S.big.raised = S.day; book('funding', a); bus.emit('money', a); log(`Investors paid ${money(a)} for ${Math.round(p * 100)}% of the company.`, 'good'); },
  back() { const p = Math.min(.05, S.equity), c = Math.round(this.value() * p * 1.15); if (p > 0 && spend(c, 'Buying back shares', 'build')) S.equity = Math.max(0, +(S.equity - p).toFixed(3)); },
  ipoFee: () => Math.round(Big.value() * .02 / 10) * 10,
  list() { if (S.big.ipo || S.stage < 6 || !spend(this.ipoFee(), 'Stock market listing', 'build')) return; S.big.ipo = S.day; log(`${S.name} is now on the stock market.`, 'good'); G.aware(8); bus.emit('launch', 'Listed on the stock market'); },
  // --- upgrades and research
  up(k) { const t = TRACKS[k], n = t.lv[this.lv(k)]; if (!n || S.stage < n[2] || !spend(n[1], n[0], 'build')) return; S.big.lv[k] = this.lv(k) + 1; log(`${n[0]}: done.`, 'good'); if (k === 'hq' || k === 'fac') bus.emit('world'); },
  running() { return Object.keys(TRACKS).reduce((a, k) => a + TRACKS[k].lv.slice(0, this.lv(k)).reduce((x, l) => x + l[3], 0), 0); },
  research(k) { const p = PROGS[k]; if (S.big.prog || S.project !== null || S.big.done.includes(k) || S.stage < p[3] || !spend(p[1], p[0], 'research')) return; S.big.prog = k; S.big.rd = 0; },
  verCost: i => Math.round(900 * Math.pow(2.6, S.big.ver[i] || 0) / 10) * 10,
  improve(i) { if (!S.done.includes(i) || (S.big.ver[i] || 0) >= 6 || !spend(this.verCost(i), 'Better product', 'research')) return; S.big.ver[i] = (S.big.ver[i] || 0) + 1; },
  // --- the daily cycle, at closing time
  endDay() {
    const b = S.big; let bs = 0, bp = 0, sold = 0; this.c = null;
    for (const k in b.net) { const m = b.net[k]; if (!m.n) continue; const p = this.per(k, m.fr, m.r), x = rnd(.92, 1.08), inc = p.inc * m.n * x, net = m.fr ? inc : inc - (p.inc - p.net) * m.n; m.inc = inc; m.net = net; sold += p.sales * m.n * x; bs += inc; bp += net; if (m.fr) book('franchise fees', inc); else { book('branch sales', inc); book('branch costs', -(inc - net)); } m.r += (1 - m.r) * .15; }
    S.total += sold; const run = this.running(); if (run) book('company running costs', -run);
    if (b.budget) { const base = S.books.at(-1)?.revT || 0, c = Math.round(base * BUDGET[b.budget][1]); if (c > 0) book('brand advertising', -c); }
    if (b.prog) { b.rd += S.pow.lab; const p = PROGS[b.prog]; if (b.rd >= p[2]) { b.done.push(b.prog); b.prog = null; b.rd = 0; log(`Research finished: ${p[0].toLowerCase()}.`, 'good'); bus.emit('launch', p[0]); } }
    b.eq = clamp(b.eq + (this.target() - b.eq) * .09, 0, 100); b.mood = clamp(b.mood + (1 - b.mood) * .1 + rnd(-.05, .05), .7, 1.35); this.c = null;
    S.kp.bs = bs; S.kp.bp = bp; S.kp.bn = this.branches(); S.kp.eq = b.eq;
  },
  after() { const v = this.value(); S.big.vals.push(v); if (S.big.vals.length > 30) S.big.vals.shift(); S.books.at(-1).k.val = v; },
  startDay() {
    const b = S.big; if (S.stage >= 5 && S.day - b.dealDay >= 6) this.newDeals();
    if (b.auto && this.lv('lead')) { const r = S.books.slice(-5), day = r.length ? r.reduce((a, x) => a + costsOf2(x), 0) / r.length : 0; let free = (S.cash - day * 4) * .5, n = 0; for (let i = 0; i < 12; i++) { const k = Object.keys(MARKETS).filter(k => this.open(k) && (b.net[k]?.n || 0) < MARKETS[k][3] && this.load() + (b.net[k]?.fr ? .4 : 1) <= this.cap()).sort((a, c) => this.pay(a) - this.pay(c))[0]; if (!k || this.pay(k) > 45 || this.cost(k) > free) break; free -= this.cost(k); if (!this.openBranch(k, 1)) break; n++; } if (n) log(`Your directors opened ${pl(n, 'branch', 'branches')}.`, 'good'); }
  },
  pay(k) { const f = S.big.net[k]?.fr, p = this.per(k, f).net; return p > 0 ? this.cost(k) / p : 999; }, // days until a branch has earned back its cost
  unlocks: n => [...Object.values(MARKETS).filter(m => m[1] === n).map(m => `Branches in ${m[0]}`), ...Object.values(TRACKS).flatMap(t => t.lv.filter(l => l[2] === n).map(l => l[0])), ...Object.values(PROGS).filter(p => p[3] === n).map(p => `Research: ${p[0].toLowerCase()}`), ...(n === 5 ? ['Buying other companies'] : n === 6 ? ['The stock market'] : [])],
  act(x) {
    const [a, k, n] = String(x).split('|'); this.note = ''; if (a !== 'close') this.sure = ''; this.c = null;
    if (a === 'sec') this.sec[k] = n; if (a === 'up') this.up(k); if (a === 'open') this.openBranch(k, +n); if (a === 'mode') this.mode(k); if (a === 'close') this.close(k); if (a === 'res') this.research(k); if (a === 'ver') this.improve(+k); if (a === 'star') S.big.star = S.big.star === +k ? null : +k; if (a === 'exp') this.expand(+k); if (a === 'buy') this.acquire(+k); if (a === 'hag') this.haggle(+k); if (a === 'raise') this.raise(+k); if (a === 'back') this.back(); if (a === 'ipo') this.list(); if (a === 'bud') S.big.budget = +k; if (a === 'auto') S.big.auto = !S.big.auto;
    if (a === 'prom' && k !== S.big.promise) { const c = this.promCost(); if (!c || spend(c, 'New brand promise', 'marketing')) { if (c) S.big.eq = Math.max(0, S.big.eq - 5); S.big.promise = k; } } this.c = null;
  },
  promCost: () => S.big.promise === 'none' ? 0 : G.k(200),
  // --- screens, one function for each new section
  b: (id, t, o = {}) => `<button class="btn ${o.c || ''}" data-a="bg" data-id="${id}" ${o.off ? 'disabled' : ''}>${t}</button>`,
  pay2: (id, c, t = '') => Big.b(id, (t ? t + ' ' : '') + money(c), { off: S.cash < c }),
  nav(p) { const l = SECT[p]; return `<div class="seg jobs sct" role="group" aria-label="Section">${l.map(([k, n]) => `<button data-a="bg" data-id="sec|${p}|${k}" aria-pressed="${this.at(p) === k}">${n}</button>`).join('')}</div>${this.note ? `<p class="tip" role="status" style="margin-top:0">${esc2(this.note)}</p>` : ''}`; },
  lock: n => `Unlocks when you are a ${STAGES[n - 1].name.toLowerCase()}.`,
  track(k) {
    const t = TRACKS[k], n = this.lv(k), x = t.lv[n], fx = Array.isArray(t.fx) ? t.fx[Math.min(n, t.lv.length - 1)] : t.fx;
    return `<div class="tr"><h3>${t.n}</h3><p class="note">${t.about}</p><div class="steps" role="img" aria-label="Level ${n} of ${t.lv.length}">${t.lv.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>${n ? `<p><b>${t.lv[n - 1][0]}</b> is in place.</p>` : ''}${x ? `<div class="row"><div><b>Next: ${x[0]}</b>${Biz.tags(fx)}<p>${S.stage < x[2] ? this.lock(x[2]) : `${money(x[3])} a day to run.`}</p></div>${S.stage < x[2] ? '' : this.pay2('up|' + k, x[1])}</div>` : '<p class="note good">At the highest level.</p>'}</div>`;
  },
  tracks(tab) { return Object.keys(TRACKS).filter(k => TRACKS[k].tab === tab).map(k => this.track(k)).join(''); },
  v_net() {
    const n = this.branches(), load = this.load(), cap = this.cap(), inc = Object.values(S.big.net).reduce((a, m) => a + (m.n ? m.inc : 0), 0), net = Object.values(S.big.net).reduce((a, m) => a + (m.n ? m.net : 0), 0);
    if (S.stage < 3) return `<p class="lead">Take your business to other cities.</p><p class="note">${this.lock(3)} Until then, build up cash and reputation here.</p>`;
    return `<p class="lead">${n ? `${pl(n, 'branch', 'branches')} in ${pl(this.cities(), 'place')}` : 'Open your first branch in another city.'}</p>${n ? `<div class="kv"><span>Came in on the last day</span><b>${money(inc)}</b></div><div class="kv"><span>Profit from branches</span><b class="${net < 0 ? 'bad' : 'good'}">${money(net)}</b></div>` : ''}
      <div class="load"><u style="width:${clamp(load / cap, 0, 1) * 100}%;background:${load > cap ? '#ffb3a3' : '#d9c6ee'}"></u><span>Branches you can manage<b>${+load.toFixed(1)} of ${cap}</b></span></div><p class="note">${load > cap ? `Too many to look after. Every branch sells ${Math.round((1 - this.crowd()) * 100)}% less. Improve your head office.` : 'A franchised branch counts as 0.4. Head office and directors raise the limit.'}</p>
      ${this.lv('lead') ? `<button class="sw" role="switch" aria-checked="${S.big.auto}" data-a="bg" data-id="auto"><i></i><span><b>Let directors open branches</b><p>Each morning they use up to half of your spare cash, and stay within your limit.</p></span></button>` : ''}
      ${Object.entries(MARKETS).map(([k, m]) => { const s = S.big.net[k] || { n: 0 }, ok = this.open(k), left = m[3] - s.n, p = this.per(k, s.fr), five = Math.min(5, left), pd = this.pay(k);
        return `<section class="mkx"><div class="kv"><b>${m[0]}</b><span>${s.n} of ${m[3]} branches</span></div>${!ok ? `<p class="note">${S.stage < m[1] ? this.lock(m[1]) : 'Needs export approval. Research it in Product.'}</p>` : `<div class="bar"><u style="width:${s.n / m[3] * 100}%;background:var(--c)"></u></div><p class="note">${s.n ? `Earned ${money(s.net)} on the last day. ` : ''}${s.r && s.r < .9 && s.n ? `New branches are at ${Math.round(s.r * 100)}% of full sales. ` : ''}A full-grown branch earns about ${money(p.net)} a day${left && pd < 900 ? ` and pays for itself in ${pl(pd, 'day')}` : ''}.</p><div class="btns">${left ? this.pay2(`open|${k}|1`, this.cost(k), 'Open 1 for') : ''}${five > 1 ? this.pay2(`open|${k}|${five}`, this.cost(k, five), `Open ${five} for`) : ''}</div><div class="btns">${this.b('mode|' + k, s.fr ? (s.n ? `Buy back for ${money(this.backCost(k))}` : 'Run them yourself') : 'Franchise instead', { c: 'alt', off: s.fr && s.n && S.cash < this.backCost(k) })}${s.n ? this.b('close|' + k, this.sure === k ? 'Yes, close one' : 'Close one', { c: 'no' }) : ''}</div>`}</section>`; }).join('')}
      <p class="note">Franchised branches cost 70% less to open and pay you 10% of their sales with no costs. They earn you less and weaken your brand a little.</p>`;
  },
  v_sup() { return `<p class="lead">The bigger you get, the more there is to run behind the scenes.</p>${this.tracks('grow')}`; },
  v_deals() {
    const b = S.big; if (S.stage < 5) return `<h3>Buy other companies</h3><p class="note">${this.lock(5)}</p>`;
    return `<h3>Companies for sale</h3>${b.deals.length ? b.deals.map(d => `<div class="row" style="flex-wrap:wrap"><div style="flex:1 1 100%"><b>${d.name}</b><p>${pl(d.n, 'branch', 'branches')} in ${MARKETS[d.k][0]}, selling at ${Math.round(d.r * 100)}% of what they could. Opening the same number yourself costs ${money(this.cost(d.k, d.n) / (b.net[d.k]?.fr ? .3 : 1))}.</p></div>${this.pay2('buy|' + d.id, d.price, 'Buy for')}${this.b('hag|' + d.id, d.tried ? 'Final price' : 'Offer 15% less', { c: 'alt', off: d.tried })}</div>`).join('') : '<p class="note">Nothing for sale today.</p>'}<p class="note">New companies come up for sale every six days. Buying one unsettles your brand slightly.</p>`;
  },
  v_val() {
    const v = this.value(), b = S.big, l = b.vals, own = Math.round((1 - S.equity) * 100), mx = Math.max(...l, 1), mn = Math.min(...l, mx) * .9;
    return `<p class="lead">Your company is worth ${money(v)}</p><p class="note">Based on your average daily profit over 14 days, your brand and your cash. You own ${own}%, worth ${money(v * own / 100)}.</p>
      ${l.length > 1 ? `<svg class="vl" viewBox="0 0 300 90" preserveAspectRatio="none" role="img" aria-label="Company value over the last ${l.length} days, from ${money(l[0])} to ${money(l.at(-1))}"><polyline points="${l.map((x, i) => `${i / (l.length - 1) * 300},${86 - (x - mn) / Math.max(1, mx - mn) * 80}`).join(' ')}" fill="none" stroke="#257de0" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="kv"><span>${l.length} days ago: ${money(l[0])}</span><span>Now: ${money(l.at(-1))}</span></div>` : ''}
      <h3>Raise money</h3>${S.stage < 3 ? `<p class="note">${this.lock(3)}</p>` : `<p class="note">Investors pay cash today and take their share of every day's profit. ${b.ipo ? 'You can sell up to 60% in all.' : 'You can sell up to 40% before joining the stock market, once every 10 days.'}</p><div class="btns">${[.05, .1].map(p => this.b('raise|' + p, `Sell ${p * 100}% for ${money(v * p * (b.ipo ? 1 : .85))}`, { off: !this.canRaise(p) })).join('')}</div>${!this.canRaise(.05) ? `<p class="note">${this.earn() <= 0 ? 'Investors want to see a profit first.' : S.equity + .05 > this.limit() ? 'You have sold as much as you can.' : `Investors will talk again in ${pl(10 - (S.day - b.raised), 'day')}.`}</p>` : ''}${S.equity ? `<div class="btns">${this.b('back', `Buy back ${Math.round(Math.min(.05, S.equity) * 100)}% for ${money(v * Math.min(.05, S.equity) * 1.15)}`, { c: 'alt', off: S.cash < v * Math.min(.05, S.equity) * 1.15 })}</div>` : ''}`}
      <h3>Stock market</h3>${b.ipo ? `<p class="good"><b>Listed since day ${b.ipo}.</b></p><p class="note">One share costs ${`₹${(v * RUPEE / 1e6).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}, with 10 lakh shares in all.</p>` : S.stage < 6 ? `<p class="note">${this.lock(6)}</p>` : `<p class="note">Joining makes your company worth 30% more, and you can raise money on any day.</p><div class="btns">${this.pay2('ipo', this.ipoFee(), 'List for')}</div>`}`;
  },
  v_brand() {
    const b = S.big, t = this.target(), c = this.promCost();
    return `<p class="lead">Brand strength ${Math.round(b.eq)} of 100</p><div class="bar" style="height:12px"><u style="width:${b.eq}%;background:var(--c)"></u></div><p class="note">${Math.abs(t - b.eq) < 1 ? 'Holding steady.' : t > b.eq ? `Rising towards ${Math.round(t)}.` : `Falling towards ${Math.round(t)}.`} A strong brand brings in more customers, supports higher prices and lifts sales in every branch.</p>
      <h3>What it is made of</h3>${this.brandParts().filter(x => Math.abs(x[1]) > .05 || x[0] !== 'Franchised branches').map(([n, v]) => `<div class="kv"><span>${n}</span><b class="${v < 0 ? 'bad' : v > 0 ? 'good' : ''}">${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(0)}</b></div>`).join('')}
      <h3>Your promise</h3><p class="note">${c ? `Changing it costs ${money(c)} and 5 points of brand strength.` : 'Your first choice is free.'} One that fits your strategy adds 6 points.</p>${Object.entries(PROMISE).filter(([k]) => k !== 'none').map(([k, p]) => `<div class="row"><div><b>${p[0]}</b><p>${p[3]} ${p[2].includes(S.strat) ? '<span class="good">Fits your strategy.</span>' : ''}</p>${Biz.tags(p[1])}</div>${b.promise === k ? '<b class="good">Chosen</b>' : this.b('prom|' + k, 'Choose', { c: 'alt', off: S.cash < c })}</div>`).join('')}
      <h3>Brand advertising</h3><div class="seg" role="group" aria-label="Brand advertising">${BUDGET.map((x, i) => `<button data-a="bg" data-id="bud|${i}" aria-pressed="${b.budget === i}">${x[0]}</button>`).join('')}</div><p class="note">${b.budget ? `Uses ${BUDGET[b.budget][1] * 100}% of your income each day. Adds ${BUDGET[b.budget][2]} points of brand strength.` : 'Spend a share of your income on staying in people\'s minds.'}</p>${['look', 'star', 'cause'].map(k => this.track(k)).join('')}`;
  },
  v_range() {
    const b = S.big; return `<p class="lead">${S.done.length ? `${pl(S.done.length, 'product')} on sale, improved ${pl(this.versions(), 'time')}` : 'Launch a product first, then keep making it better.'}</p><p class="note">Each improvement brings 1.5% more customers here and 3% more sales in your branches.</p>
      ${S.done.map(i => { const v = b.ver[i] || 0; return `<section class="mkx"><div class="kv"><b>${T().projects[i]}</b><span>Version ${v + 1}</span></div><div class="steps" aria-hidden="true">${[...Array(6).keys()].map(j => `<i class="${j < v ? 'on' : ''}"></i>`).join('')}</div><div class="btns">${v < 6 ? this.pay2('ver|' + i, this.verCost(i), `Make version ${v + 2} for`) : this.b('', 'Fully improved', { off: true })}${this.b('star|' + i, b.star === i ? 'Your star product' : 'Make it the star', { c: b.star === i ? '' : 'alt' })}</div></section>`; }).join('')}${S.done.length ? '<p class="note">Your star product goes in the window: 5% more customers, 4% more branch sales. You can change it any time.</p>' : ''}`;
  },
  v_res() {
    const b = S.big, pw = S.pow.lab, busy = b.prog || S.project !== null;
    return `<p class="lead">${b.prog ? `Working on ${PROGS[b.prog][0].toLowerCase()}` : b.done.length ? `${b.done.length} of ${Object.keys(PROGS).length} finished` : 'Research lasts for good and helps the whole company.'}</p>${!pw ? '<p class="tip">Research needs a product developer at work.</p>' : ''}<p class="note">Your lab does one thing at a time${S.project !== null && !b.prog ? ', and is busy with a new product now' : ''}.</p>
      ${Object.entries(PROGS).map(([k, p]) => { const cur = b.prog === k, ok = b.done.includes(k); return `<div class="row"><div><b>${p[0]}</b><p>${p[5]}</p>${Biz.tags(p[4])}${cur ? `<div class="bar" style="margin:6px 0"><u style="width:${clamp(b.rd / p[2], 0, 1) * 100}%;background:var(--c)"></u></div><p>${pw ? `About ${pl(Math.max(1, Math.ceil((p[2] - b.rd) / pw)), 'day')} to go` : 'Waiting for a developer'}</p>` : ok ? '' : `<p>${S.stage < p[3] ? this.lock(p[3]) : pw ? `About ${pl(Math.max(1, Math.ceil(p[2] / pw)), 'day')} of work` : ''}</p>`}</div>${ok ? '<b class="good">Finished</b>' : cur ? '<b>In progress</b>' : S.stage < p[3] ? '' : this.b('res|' + k, money(p[1]), { off: busy || S.cash < p[1] })}</div>`; }).join('')}`;
  }
};
const costsOf2 = b => sum(b.exp);

EVENTS.push(
  { id: 'brmgr', dept: 'ppl', w: 4, when: () => Big.branches() > 2, ctx: () => ({ k: pick(Object.keys(S.big.net).filter(k => S.big.net[k].n)) }), title: 'A branch manager wants to leave', text: c => `Your best manager in ${MARKETS[c.k][0]} has a job offer from a competitor.`, choices: c => { const k = G.k(180); return [{ t: `Offer a ${money(k)} bonus`, h: 'Keeps the branches steady', cost: k, do: () => { G.cash(-k, 'Manager bonus', 'hiring'); return 'They tear up the other contract.'; } }, { t: 'Promote someone from the team', h: 'A slower start, cheaper', do: () => { const m = S.big.net[c.k]; m.r *= .85; G.morale(5); return 'The new manager is nervous and very keen.'; } }, { t: 'Let them go', h: 'Sales there will dip', do: () => { S.big.net[c.k].r *= .65; return 'The branches feel leaderless for a while.'; } }]; } },
  { id: 'bradrec', dept: 'lab', w: 4, when: () => Big.branches() > 5, title: 'A faulty batch reaches the branches', text: () => 'A batch with a fault has gone out to several branches. Nobody has complained yet.', choices: () => { const k = G.k(260); return [{ t: `Recall everything for ${money(k)}`, h: 'Expensive and honest', cost: k, do: () => { G.cash(-k, 'Product recall'); S.big.eq = Math.min(100, S.big.eq + 4); G.rep(3); return 'The papers praise how quickly you acted.'; } }, { t: 'Replace it quietly', h: 'Cheaper, might come out', do: () => { G.cash(-Math.round(k * .35), 'Replacements'); if (chance(.4)) { S.big.eq = Math.max(0, S.big.eq - 9); return 'Someone tells a reporter. It looks bad.'; } return 'Nobody notices.'; } }, { t: 'Wait and see', h: 'A gamble with your brand', do: () => { if (chance(.6)) { S.big.eq = Math.max(0, S.big.eq - 15); G.rep(-6); return 'Complaints pour in from every city.'; } return 'You were lucky this time.'; } }]; } },
  { id: 'starnews', dept: 'mkt', w: 4, when: () => Big.lv('star') > 0, title: 'Your ambassador is in the news', text: () => 'Your brand ambassador said something careless in an interview, and people are asking what you think.', choices: () => [{ t: 'Stand by them, and explain', h: 'Could go either way', do: () => { if (chance(.55)) { S.big.eq = Math.min(100, S.big.eq + 3); return 'People like that you were loyal and honest.'; } S.big.eq = Math.max(0, S.big.eq - 7); return 'The story runs for another week.'; } }, { t: 'Pause the adverts for a while', h: 'Safe, a small loss', do: () => { S.big.eq = Math.max(0, S.big.eq - 3); return 'It is forgotten by the weekend.'; } }] },
  { id: 'chainopen', dept: 'mkt', w: 4, when: () => Big.branches() > 3, ctx: () => ({ k: pick(Object.keys(S.big.net).filter(k => S.big.net[k].n)) }), title: 'A big chain arrives', text: c => `A large chain is opening next to your branches in ${MARKETS[c.k][0]}, with banners everywhere.`, choices: c => { const k = G.k(240); return [{ t: `Local advertising for ${money(k)}`, h: 'Protect your customers', cost: k, do: () => { G.cash(-k, 'Local advertising', 'marketing'); S.big.net[c.k].r = Math.min(1, S.big.net[c.k].r + .05); return 'Your regulars stay with you.'; } }, { t: 'Trust your brand', h: Big.lv('look') > 1 ? 'You have a strong identity' : 'Depends on brand strength', do: () => { if (chance(S.big.eq / 90)) return 'People try them once, then come back.'; S.big.net[c.k].r *= .75; return 'They take a slice of your sales for now.'; } }]; } },
  { id: 'port', dept: 'ops', w: 5, when: () => Big.cities(true) > 0, title: 'Stuck at the port', text: () => 'A shipment for your branches abroad is held up in customs.', choices: () => { const k = G.k(220), dip = x => Object.keys(S.big.net).filter(k => MARKETS[k][4]).forEach(k => S.big.net[k].r *= x); return [{ t: `Fly in new stock for ${money(k)}`, h: 'Shelves stay full', cost: k, do: () => { G.cash(-k, 'Air freight', 'supplies'); return 'It arrives the next morning.'; } }, { t: 'Wait for the paperwork', h: 'Sales abroad will dip', do: () => { dip(.8); return 'It clears after several long days.'; } }]; } }
);
GOALS.push(
  { t: 'Open a branch in another city', r: 3000, ok: () => Big.branches() > 0 }, { t: 'Finish a research project', r: 4000, ok: s => s.big.done.length > 0 }, { t: 'Reach a brand strength of 50', r: 6000, ok: s => s.big.eq >= 50 },
  { t: 'Run 10 branches', r: 12000, ok: () => Big.branches() >= 10 }, { t: 'Build a factory', r: 20000, ok: () => Big.lv('fac') > 1 }, { t: 'Join the stock market', r: 60000, ok: s => s.big.ipo > 0 }, { t: 'Open a branch abroad', r: 120000, ok: () => Big.cities(true) > 0 }, { t: 'Be worth ₹100 crore', r: 500000, ok: () => Big.value() >= 1e8 }
);
