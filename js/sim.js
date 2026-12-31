// The business simulation. No drawing here: it changes S and announces things on the bus.
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Amounts inside the simulation are in units of ₹10, so games saved before the switch to rupees still load.
let RUPEE = 10; // changes only when the player enters their own order value
const money = n => { const v = Math.round(n * RUPEE); if (Math.abs(v) >= 1e7) return (v < 0 ? '−₹' : '₹') + (Math.abs(v) / 1e7).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' crore'; return (v < 0 ? '−₹' : '₹') + Math.abs(v).toLocaleString('en-IN'); };
const bus = { h: {}, on(e, f) { (this.h[e] ||= []).push(f); }, emit(e, ...a) { (this.h[e] || []).forEach(f => f(...a)); } };
let S = null;
const SAVE = 'shopfront-save-1';

function newGame({ type, name, color, founder, real, guide }) {
  S = { v: 1, type, name, color, day: 1, min: 510, phase: 'day', cash: 9000, loan: 0, rep: 52, aw: 18, price: 1, stage: 1, lot: 0,
    style: 'even', hours: 'std', qual: 'std', aud: 'locals', auto: true, insured: false, equity: 0, rentX: 1,
    rooms: [], staff: [], cands: [], setups: {}, ventures: [], camps: [], mods: [], contracts: [], later: [], seen: {}, done: [], project: null, rd: 0,
    queue: [], work: 0, nid: 1, stock: 0, total: 0, goal: 0, books: [], led: null, stats: { served: 0, lost: 0, campaigns: 0, bestDay: 0 },
    today: { served: 0, lost: 0, stockout: 0, wait: 0 }, event: null, result: null, plan: [], weather: 'sun', pow: {}, over: false, profitWeek: 0, negDays: 0, real: type === 'pack' && real || null, guide: { on: !!guide, step: 0, seen: {} } };
  S.stock = Math.round(stockCap());
  S.led = blankLedger(); trackInit();
  S.staff.push({ id: S.nid++, founder: true, name: founder || 'You', first: founder || 'You', role: 'ops', skill: 4, energy: 100, morale: 80, trait: 'quick', wage: 0, days: 0, look: newLook(), away: 0 });
  S.rooms.push({ id: S.nid++, k: 'shop', x: 12, z: 9, lv: 1 });
  newCands(); planDay(); recalc(); Mod.init();
}
const newLook = () => ({ skin: pick(['#f6d3b8', '#e6b48c', '#c98d62', '#9a6440', '#6e4429']), hair: pick(['#2a1c17', '#5a3520', '#8c5a2b', '#d9a441', '#c4502e', '#3a3a48', '#d8d3cc']), cut: Math.floor(rnd(0, 4)), h: rnd(.94, 1.07) });
// counters for the KPI pages: a arrivals, s sold and r income by channel, hi/ho arrivals and hand-overs by hour
const blankK = () => ({ p: {}, a: {}, s: {}, r: {}, sat: 0, n: 0, lw: 0, ls: 0, lc: 0, hand: 0, cu: 0, ok: 0, miss: 0, used: 0, mat: 0, av: 0, rush: 0, exo: 0, exr: 0, hi: Array(14).fill(0), ho: Array(14).fill(0), loan: 0, sold: 0, open: S.cash });
const hourAt = () => clamp(Math.floor(S.min / 60) - 8, 0, 13);
const trackInit = () => { S.kp ||= blankK(); S.campLog ||= []; S.tg ||= {}; Biz.init(); Big.init(); Life.init(); Prod.init(); };
const blankLedger = () => ({ day: S.day, rev: {}, exp: {}, invest: 0 });

const T = () => S.real ? Real.t() : TYPES[S.type];
const stockCap = () => (Mod.has('shelf') ? 1.3 : 1) * (T().base * 2 + S.rooms.filter(r => r.k === 'store').reduce((a, r) => a + T().base * (.8 + r.lv * .9), 0));
const lot = () => LOTS[S.lot];
const roomsOf = k => S.rooms.filter(r => r.k === k);
const lvSum = k => roomsOf(k).reduce((a, r) => a + r.lv, 0);
const evX = k => S.mods.filter(m => m.k === k).reduce((a, m) => a * m.x, 1), modX = k => evX(k) * Biz.x(k); // events, then strategy, tactics, season and machines
const upCost = r => Math.round(ROOMS[r.k].cost * (r.lv === 1 ? .8 : 1.5) / 10) * 10;
const here = p => !(p.away >= S.day) && !p.venture;

// --- people ---------------------------------------------------------------
function eff(p) {
  if (!here(p) || (p.lateTill || 0) > S.min) return 0;
  const seat = S.seat?.[p.id], room = seat && S.rooms.find(r => r.id === seat.room);
  return (.5 + p.skill * .1) * (.5 + p.energy / 200) * (.6 + p.morale / 175) * (p.trait === 'quick' ? 1.12 : p.trait === 'picky' ? .92 : 1)
    * (room ? 1 + (room.lv - 1) * .16 : .5) * (1 + Math.min(.24, lvSum('meet') * .08)) * (Life.m[p.id] || 1);
}
function recalc() {
  S.seat = {};
  for (const role in ROLES) {
    const spots = S.rooms.filter(r => ROOMS[r.k].role === role).sort((a, b) => b.lv - a.lv).flatMap(r => [0, 1, 2].map(i => ({ room: r.id, i })));
    S.staff.filter(p => p.role === role && !p.venture).forEach((p, i) => { if (spots[i]) S.seat[p.id] = spots[i]; });
  }
  powers();
}
function powers() { Life.prep(); for (const r in ROLES) S.pow[r] = S.staff.filter(p => p.role === r).reduce((a, p) => a + eff(p), 0); }
// Every department whose room can be built always has an applicant, so no job is left to luck.
const openRoles = () => Object.keys(ROLES).filter(r => S.stage >= (ROOMS[r]?.stage || 1));
function newCand(role) {
    const first = pick(NAMES), trait = pick(Object.keys(TRAITS));
    const skill = +clamp(rnd(1.6, 4.4) + S.stage * .45 + (S.pow.ppl || 0) * .7, 1, 9).toFixed(1);
    const wage = Math.round((52 + skill * 13) * (S.type === 'studio' ? 1.15 : 1) * (trait === 'late' ? .8 : 1) * rnd(.92, 1.1));
    return Life.person({ id: S.nid++, name: first + ' ' + pick(SURN), first, role, skill, energy: 95, morale: 72, trait, wage, base: wage, days: 0, look: newLook(), away: 0 });
}
function newCands() { S.cands = ['ops', ...openRoles()].map(newCand); }
function fillCands() { openRoles().forEach(r => { if (!S.cands.some(c => c.role === r)) S.cands.push(newCand(r)); }); }
const adCost = () => G.k(60);
function advertise(role) { if (!openRoles().includes(role) || !spend(adCost(), 'Job advert', 'hiring')) return; S.cands.push(newCand(role), newCand(role)); log(`Two people applied to join ${ROLES[role].name.toLowerCase()}.`, 'good'); }
const fee = c => c.wage * 2;
function hire(id) {
  const c = S.cands.find(c => c.id === id);
  if (Chal.full()) { log(`This challenge allows a team of ${Chal.cur().max}, you included.`, 'bad'); bus.emit('deny'); return; }
  if (!c || !spend(fee(c), `Hired ${c.first}`, 'hiring')) return;
  S.cands = S.cands.filter(x => x !== c); c.d0 = S.done.length; S.staff.push(c); recalc();
  bus.emit('hire', c); log(`${c.first} joins ${ROLES[c.role].name.toLowerCase()}.`, 'good');
}
function fire(id) {
  const p = S.staff.find(p => p.id === id); if (!p || p.founder) return;
  Life.left(p); S.staff = S.staff.filter(x => x !== p); S.ventures.forEach(v => { if (v.mgr === id) v.mgr = null; }); recalc(); bus.emit('gone', id);
}

// --- money ----------------------------------------------------------------
function book(cat, amt) { const side = amt >= 0 ? S.led.rev : S.led.exp; side[cat] = (side[cat] || 0) + Math.abs(amt); S.cash += amt; }
function spend(n, why, cat = 'other') {
  if (S.cash < n) { log(`Not enough cash for that. You need ${money(n)}.`, 'bad'); bus.emit('deny'); return false; }
  if (cat === 'build') { S.cash -= n; S.led.invest += n; } else book(cat, -n);
  bus.emit('money', -n); return true;
}
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const profitOf = l => sum(l.rev) - (l.rev.funding || 0) - sum(l.exp);
const discount = () => 1 - Math.min(.22, S.pow.fin * .055) - S.staff.filter(p => p.trait === 'thrifty' && here(p)).length * .03;
const unitCost = () => T().cost * QUAL[S.qual].cost * discount() * modX('cost') * Mod.cost();
const teamMean = k => S.staff.reduce((a, p) => a + p[k], 0) / S.staff.length;
const rent = () => (55 + S.lot * 60 + S.rooms.reduce((a, r) => a + ROOMS[r.k].up * (1 + (r.lv - 1) * .4), 0)) * S.rentX;
const taxRate = () => Math.max(.08, .2 - S.pow.fin * .035);
const loanMax = () => Math.round((4000 + S.stage * 3000 + Math.max(0, Big.earn()) * 6 + S.pow.fin * 4000 + Math.max(0, S.rep - 50) * 80) / 500) * 500;
const loanRate = () => Math.max(.0025, .006 - S.pow.fin * .001) * (Mod.has('bank') ? .5 : 1);
const wages = () => S.staff.reduce((a, p) => a + p.wage, 0);
function restock(rush) { // rush deliveries during the day cost 30% more, which is what a stockroom saves you
  const fromStore = Math.min(S.reserve || 0, Math.max(0, Math.ceil(stockCap() - S.stock))); if (fromStore > 0) { S.reserve -= fromStore; S.stock += fromStore; if (rush) return 0; }
  const u = unitCost() * (rush ? 1.3 : 1), n = Math.min(Math.ceil(stockCap() * (rush ? .5 : 1) - S.stock), Math.floor(Math.max(0, S.cash) / u));
  if (n <= 0) return 0; book('supplies', -n * u); if (rush) S.kp.rush += n * unitCost() * .3; const short = S.sup === 'value' && chance(.17); S.stock += short ? Math.round(n * .6) : n; if (short) log('Value Depot sent only part of your delivery.', 'bad'); return n;
}

// --- demand ---------------------------------------------------------------
const fair = () => 1 + S.done.length * .1 + QUAL[S.qual].tol + AUDIENCE[S.aud].tol + (S.rep - 50) * .003 + Biz.sum('tol');
const campX = c => 1 + (CAMPAIGNS[c.id].dem - 1) * (1 + S.pow.mkt * .15); // how much one campaign lifts demand
const priceNow = () => T().price * S.price * Biz.x('price');
function demand() {
  const camp = S.camps.reduce((a, c) => a * campX(c), 1);
  return T().base * (.34 + S.aw * .0135) * (.5 + S.rep * .01) * clamp(Math.pow(S.price / fair(), -1.35), .25, 1.55) * (1 + S.done.length * .09)
    * AUDIENCE[S.aud].dem * camp * modX('demand') * Mod.demand() * ({ sun: 1.05, cloud: 1, rain: .84 })[S.weather];
}
const setupDemand = k => { const s = S.setups[k]; return s && s.on ? demand() * SETUPS[k].dem * SIZES[s.size][1] : 0; };
const capacity = () => (Mod.has('flow') ? 1.08 : 1) * S.pow.ops * T().rate * STYLE[S.style].speed * modX('ops') * (HOURS[S.hours].close - HOURS[S.hours].open) / 540;
const totalDemand = () => (demand() + Object.keys(S.setups).reduce((a, k) => a + setupDemand(k), 0)) * (HOURS[S.hours].close - HOURS[S.hours].open) / 540;

// --- event helpers --------------------------------------------------------
const G = {
  k: n => Math.round(n * Math.max(1, Math.min(9, S.books.length ? S.books.slice(-4).reduce((a, b) => a + b.revT, 0) / Math.min(4, S.books.length) / 750 / Real.f() : 1)) / 10) * 10,
  cash(n, why, cat = 'other') { book(n > 0 && cat === 'other' ? 'other income' : cat, n); bus.emit('money', n); },
  rep(n) { S.rep = clamp(S.rep + n, 0, 100); }, aware(n) { S.aw = clamp(S.aw + n, 0, 100); },
  each(id, f) { S.staff.filter(p => id ? p.id === id : true).forEach(f); },
  morale(n, id) { G.each(id, p => p.morale = clamp(p.morale + n, 0, 100)); }, energy(n, id) { G.each(id, p => p.energy = clamp(p.energy + n, 5, 100)); },
  skill(id, n) { G.each(id, p => p.skill = +clamp(p.skill + n, 1, 10).toFixed(2)); }, wage(id, x) { G.each(id, p => p.wage = Math.round(p.wage * x)); },
  rest(id) { G.each(id, p => { p.away = S.day + 1; p.energy = 100; bus.emit('home', p.id); }); recalc(); }, leave(id) { fire(id); },
  mod(k, x, days, label) { S.mods.push({ k, x, until: S.day + days, label }); }, stock(f) { S.stock = Math.max(0, Math.round(S.stock + stockCap() * f)); },
  later(id, ctx, d) { S.later.push({ id, ctx, day: S.day + d }); }, rd(n) { S.rd += n; }, crowd(n) { for (let i = 0; i < n; i++) arrive('walk'); },
  crew: () => S.staff.filter(p => !p.founder && here(p)), anyone(not) { const c = G.crew().filter(p => p.id !== not); return c.length ? pick(c).id : 0; },
  name: id => S.staff.find(p => p.id === id)?.name || 'Your former teammate', first: id => S.staff.find(p => p.id === id)?.first || 'The team', price: priceNow, capacity: () => Math.max(T().rate * .8, capacity())
};
const log = (text, tone = '') => bus.emit('log', { text, tone, day: S.day, min: S.min });

function planDay() {
  const h = HOURS[S.hours], a = h.open + 40, b = h.close - 60; S.plan = [];
  const n = S.day === 1 ? 1 : 1 + (chance(.55) ? 1 : 0);
  for (let i = 0; i < n; i++) S.plan.push({ at: Math.round(a + (b - a) * (i + rnd(.15, .85)) / n), t: 'event' });
  for (let i = 0; i < 2; i++) S.plan.push({ at: Math.round(rnd(a, b)), t: 'nuance' });
  S.later.filter(l => l.day <= S.day).forEach((l, i) => S.plan.push({ at: a + i * 30, t: 'event', id: l.id, ctx: l.ctx }));
  S.later = S.later.filter(l => l.day > S.day); S.plan.sort((x, y) => x.at - y.at);
}
const evDef = () => EVENTS.find(e => e.id === S.event?.id);
function raise(id, ctx) {
  let e = EVENTS.find(e => e.id === id);
  if (!e) {
    const ok = EVENTS.filter(e => e.w && (!e.when || e.when()) && (S.seen[e.id] === undefined || S.day - S.seen[e.id] > 7));
    if (!ok.length) return; let r = rnd(0, ok.reduce((a, e) => a + e.w, 0)); e = ok.find(e => (r -= e.w) <= 0) || ok[0];
  }
  S.event = { id: e.id, ctx: ctx || (e.ctx ? e.ctx() : {}) }; if (S.seen[e.id] !== 9999) S.seen[e.id] = S.day; S.result = null; bus.emit('event');
}
function decide(i) {
  const c = evDef()?.choices(S.event.ctx)[i]; if (!c || S.result) return;
  if (c.cost && S.cash < c.cost) { bus.emit('deny'); return; }
  S.result = c.do(); log(`${evDef().title}: ${c.t.toLowerCase()}.`); recalc(); bus.emit('event'); save();
}
function closeEvent() { S.event = null; S.result = null; bus.emit('event'); save(); }
function nuance() {
  const n = pick(NUANCES.filter(n => n.when())), c = G.crew(), p = c.length ? pick(c) : null, [text, say] = n.go(p);
  log(text, 'day'); if (say && p) bus.emit('say', p.id, say);
}

// --- the clock ------------------------------------------------------------
function arrive(ch) {
  const id = S.nid++, o = { id, at: S.min, ch, p: Prod.pick().id }; S.queue.push(o); S.kp.a[ch] = (S.kp.a[ch] || 0) + 1; S.kp.hi[hourAt()]++;
  if (S.camps.length) { const ln = S.camps.map(c => Math.log(campX(c))), all = sum(ln), x = 1 - Math.exp(-all); if (all > 0) { o.x = x; o.cs = S.camps.map((c, i) => [c.id, x * ln[i] / all]); } }
  if (ch === 'walk' || ch === 'stall') bus.emit('arrive', id, ch);
}
function drop(o, why) { Prod.lose(o.p); S.queue.splice(S.queue.indexOf(o), 1); S.today.lost++; S.stats.lost++; if (why === 'stock') { S.today.stockout++; S.kp.ls++; } else S.kp.lw++; S.rep = clamp(S.rep + (18 - S.rep) * .35 / T().base, 0, 100); bus.emit('lost', o.id, why); }
function tick() {
  if (S.phase !== 'day' || S.event || S.over) return;
  S.min++; const h = HOURS[S.hours], open = S.min >= h.open && S.min < h.close;
  if (S.min % 10 === 0) { powers(); Mod.check(); }
  if (open) {
    const t = (S.min - h.open) / (h.close - h.open), shape = .65 + .7 * Math.sin(Math.PI * clamp(t * 1.05, 0, 1)) * 1.0, d = demand() / 540 * shape / 1.09;
    if (chance(d)) arrive('walk');
    for (const k in S.setups) if (S.setups[k].on && chance(d * SETUPS[k].dem * SIZES[S.setups[k].size][1])) arrive(k);
    const drain = .073 * (S.style === 'fast' ? 1.12 : S.style === 'care' ? .95 : 1) * Biz.x('tire');
    S.staff.forEach(p => { if (here(p)) p.energy = Math.max(5, p.energy - drain * (p.trait === 'steady' ? .72 : 1)); });
    if (S.plan[0]?.at <= S.min) { const p = S.plan.shift(); p.t === 'event' ? raise(p.id, p.ctx) : nuance(); }
  }
  if (S.auto && S.stock < 3 && open && restock(true)) log(`Rush delivery of ${T().stock}, 30% dearer. More storage would avoid it.`, 'day');
  // serving
  const did = (Mod.has('flow') ? 1.08 : 1) * S.pow.ops * T().rate * STYLE[S.style].speed * modX('ops') / 540; S.work = Math.min(3, S.work + did); if (open || S.queue.length) S.kp.av += did;
  while (S.work >= 1) {
    const o = S.queue.find(o => S.min - o.at >= (o.ch === 'walk' ? 24 : 6));
    if (o) {
      if (S.stock < 1) { drop(o, 'stock'); continue; }
      S.work--; S.stock--; S.kp.used++; S.kp.mat += unitCost(); S.queue.splice(S.queue.indexOf(o), 1); serve(o);
    } else if (open && S.stock >= 1 && Biz.work() && !S.contracts.some(c => c.left > 0 && c.due <= S.day + 1)) { S.work--; S.stock--; S.kp.used++; S.kp.mat += unitCost(); S.kp.cu++; S.kp.ho[hourAt()]++; Biz.work().left--; } else { const c = S.contracts.find(c => c.left > 0); if (!c || S.stock < 1 || !open) break; S.work--; S.stock--; S.kp.used++; S.kp.mat += unitCost(); S.kp.cu++; S.kp.ho[hourAt()]++; if (--c.left === 0) finishContract(c); }
  }
  const pat = (75 + lvSum('lounge') * 22) * modX('patience');
  for (const o of S.queue.slice()) if (S.min - o.at > (o.ch === 'walk' || o.ch === 'stall' ? pat : 420)) drop(o, 'wait');
  if (S.stock < 1 && !S.warned) { S.warned = true; log(`Out of ${T().stock}. Order more in Operations.`, 'bad'); }
  if (S.min >= h.close + 30) endDay();
}
function serve(o) {
  const amt = priceNow() * (SETUPS[o.ch]?.cut || 1) * rnd(.85, 1.15) * Prod.rel(o.p), wait = S.min - o.at - 24;
  book(o.ch === 'walk' ? 'walk-in sales' : setupName(o.ch).toLowerCase(), amt); S.total += amt; S.today.served++; S.stats.served++; Prod.sell(o.p, 1, amt, o.ch === 'walk' ? 0 : 1); S.today.wait += Math.max(0, wait);
  const ops = S.staff.filter(p => p.role === 'ops' && here(p)), sk = ops.reduce((a, p) => a + p.skill + (p.trait === 'picky' ? 3 : 0), 0) / (ops.length || 1);
  const sat = clamp(54 + sk * 2.6 + STYLE[S.style].sat + QUAL[S.qual].sat + Biz.sum('sat') + Math.min(12, lvSum('lounge') * 5) + S.done.length * 1.5 + (fair() - S.price) * 40 - (o.ch === 'walk' ? Math.max(0, wait - 8) * .5 : 0), 5, 100);
  const q = S.kp; q.sat += sat; q.n++; q.s[o.ch] = (q.s[o.ch] || 0) + 1; q.r[o.ch] = (q.r[o.ch] || 0) + amt; q.ho[hourAt()]++;
  if (o.x) { q.exo += o.x; q.exr += amt * o.x; o.cs.forEach(([id, f]) => { const c = S.camps.find(c => c.id === id); if (c) { c.o = (c.o || 0) + f; c.r = (c.r || 0) + f * amt; } }); }
  S.rep = clamp(S.rep + (sat - S.rep) * .32 / T().base, 0, 100); bus.emit('served', o.id, amt, sat, o.ch, o.p);
}
function finishContract(c) { S.contracts.splice(S.contracts.indexOf(c), 1); S.kp.ok++; Prod.spread(c.n, c.pay || c.credit); if (c.credit) { G.rep(3); G.later('creditdue', { who: c.name, pay: c.credit, r: chance(.72 + Math.min(.15, S.pow.fin * .06)) }, 7); log(`${c.name} delivered. They pay ${money(c.credit)} in a week.`, 'good'); return; } book('contracts', c.pay); S.total += c.pay; G.rep(3); log(`${c.name} delivered. ${money(c.pay)} paid.`, 'good'); bus.emit('money', c.pay); }

// what moves awareness each night
const awParts = () => [['Word of mouth from your reputation', (S.rep - 50) * .03], ['Your marketing team', S.pow.mkt * 3 * (1 - S.aw / 100)], ['Campaigns running', S.camps.reduce((a, c) => a + CAMPAIGNS[c.id].aw * (1 + S.pow.mkt * .25) * (1 - S.aw / 130), 0)], ['Regulars bringing friends', S.setups.club?.on ? 1 : 0], ['Strategy, tactics and brand', Biz.sum('aw') * (1 - S.aw / 130)], ['People forgetting you', -Math.max(0, S.aw - 8) * .045]];
function endDay() {
  S.queue.slice().forEach(o => { S.queue.splice(S.queue.indexOf(o), 1); S.kp.lc++; Prod.lose(o.p); bus.emit('lost', o.id, 'close'); });
  const kp = S.kp; kp.cap = kp.av; kp.dem = totalDemand(); kp.w = {}; S.staff.forEach(p => kp.w[p.role] = (kp.w[p.role] || 0) + p.wage); kp.on = S.staff.filter(p => p.role === 'ops' && here(p)).length; kp.tn = S.staff.length; kp.abs = S.staff.filter(p => p.away >= S.day).length;
  Mod.endDay(); Biz.endDay(); book('wages', -wages()); book('rent and upkeep', -rent());
  const up = Object.keys(S.setups).filter(k => S.setups[k].on).reduce((a, k) => a + SETUPS[k].up * SIZES[S.setups[k].size][1], 0); if (up) book('setup costs', -up);
  if (S.insured) book('insurance', -G.k(28)); if (S.loan) book('loan interest', -S.loan * loanRate());
  S.ventures.forEach(v => { const p = ventureProfit(v) * Big.ventX(v) * rnd(.7, 1.3); v.last = Math.round(p); book(p >= 0 ? 'other businesses' : 'other businesses', p); if (p > 0) S.total += p; });
  S.contracts.filter(c => c.due <= S.day).forEach(c => { S.contracts.splice(S.contracts.indexOf(c), 1); G.rep(-7); S.kp.miss++; book('penalties', -(c.pay + (c.credit || 0)) * .15 - (c.adv || 0)); log(`${c.name} missed its deadline.`, 'bad'); });
  Big.endDay(); Life.endDay(); let profit = profitOf(S.led); S.profitWeek += profit;
  if (S.equity && profit > 0) book('investor share', -profit * S.equity);
  if (S.day % 7 === 0) { if (S.profitWeek > 0) book('tax', -S.profitWeek * taxRate()); S.profitWeek = 0; }
  // slow-moving departments
  S.aw = clamp(S.aw + sum(awParts().map(x => x[1])), 0, 100);
  S.camps = S.camps.filter(c => { if (--c.left > 0) return true; if (c.day !== undefined) { S.campLog.push({ id: c.id, day: c.day, cost: c.cost, o: c.o || 0, r: c.r || 0 }); if (S.campLog.length > 20) S.campLog.shift(); } return false; });
  if (S.project !== null) { S.rd += S.pow.lab; const need = projectNeed(); if (S.rd >= need) { S.rd -= need; S.done.push(S.project); const n = T().projects[S.project]; S.project = null; log(`${n} is ready. Customers will pay more.`, 'good'); G.aware(5); bus.emit('launch', n); } }
  const mentor = S.staff.some(p => p.trait === 'mentor' && here(p)), sunny = S.staff.filter(p => p.trait === 'sunny' && here(p)).length;
  S.staff.forEach(p => {
    p.days++;
    if (here(p)) p.skill = +clamp(p.skill + (.045 + Biz.sum('learn')) * (Mod.has('coach') ? 1.4 : 1) * (p.trait === 'hungry' ? 1.7 : 1) * (mentor && p.trait !== 'mentor' ? 1.4 : 1), 1, 10).toFixed(3);
    p.energy = clamp(p.energy + 38 + Math.min(18, lvSum('brk') * 7), 0, 100);
    const target = 56 + Biz.sum('mor') + (Mod.has('heart') ? 6 : 0) + Math.min(16, lvSum('brk') * 6) + Math.min(14, S.pow.ppl * 7) + Math.min(9, lvSum('garden') * 3) + sunny * 4 + (S.hours === 'long' ? -12 : S.hours === 'short' ? 6 : 0) + (S.seat[p.id] || p.venture ? 0 : -14) + (p.founder ? 15 : clamp((p.wage / p.base - 1) * 60, 0, 15) - Math.min(14, p.days * (p.trait === 'hungry' ? .7 : .25))) + Life.mood(p);
    p.morale = clamp(p.morale + (target - p.morale) * .22, 0, 100);
  });
  for (const p of G.crew()) if (p.morale < 24 && chance(.35)) { log(`${p.first} has resigned. Morale was too low.`, 'bad'); fire(p.id); break; }
  Prod.tidy(kp); const l = S.led; S.books.push({ day: S.day, rev: l.rev, exp: l.exp, invest: l.invest, profit: profitOf(l), revT: sum(l.rev) - (l.rev.funding || 0), cash: S.cash, served: S.today.served, lost: S.today.lost, stockout: S.today.stockout, wait: S.today.served ? S.today.wait / S.today.served : 0, rep: S.rep, aw: S.aw, k: Object.assign(kp, { stock: S.stock + (S.reserve || 0), mor: teamMean('morale'), en: teamMean('energy'), sk: teamMean('skill'), sh: Mod.shares()[0][1], debt: S.loan / loanMax(), desk: (l => l.filter(p => S.seat[p.id]).length / Math.max(1, l.length))(S.staff.filter(p => !p.venture)), risk: S.staff.filter(p => !p.founder && p.morale < 35).length, np: S.done.length, dsc: S.designs.length ? S.designs.reduce((a, d) => a + d.score, 0) / S.designs.length : null }) });
  if (S.books.length > 60) S.books.shift(); (S.hist ||= []).push([S.day, Math.round(sum(l.rev) - (l.rev.funding || 0)), Math.round(profitOf(l)), Math.round(S.cash), S.today.served]); if (S.hist.length > 2000) S.hist.shift();
  Chal.endDay(kp); Big.after(); S.stats.bestDay = Math.max(S.stats.bestDay, profitOf(l)); S.phase = 'night'; Big.c = null;
  S.led = { ...blankLedger(), day: S.day + 1, eve: true }; S.kp = blankK(); // money spent this evening belongs to tomorrow
  recalc();
  checkProgress(); bus.emit('night'); save();
}
function startDay() {
  S.day++; S.phase = 'day'; S.min = HOURS[S.hours].open - 30; if (!S.led?.eve) { S.led = blankLedger(); S.kp = blankK(); } delete S.led.eve; S.today = { served: 0, lost: 0, stockout: 0, wait: 0 }; S.work = 0; S.warned = false;
  S.mods = S.mods.filter(m => m.until >= S.day); S.weather = pick(['sun', 'sun', 'sun', 'cloud', 'cloud', 'rain']); S.seat = S.seat || {};
  Mod.startDay(); Life.startDay(); Biz.startDay(); if (S.auto) restock(); Big.startDay();
  for (const p of G.crew()) { p.lateTill = 0;
    if (chance(.028 / (1 + S.pow.ppl))) { p.away = S.day; log(`${p.first} is off sick today.`, 'bad'); }
    else if (chance(p.trait === 'late' ? .3 : .04)) { p.lateTill = HOURS[S.hours].open + 75; log(`${p.first} is running late.`, 'day'); } }
  if (S.day % 2 === 1) newCands(); planDay();
  if (S.cash < 0) S.plan.unshift({ at: 0, t: 'event', id: 'overdraft' });
  recalc(); bus.emit('day'); save();
}

// --- growth ---------------------------------------------------------------
const projectNeed = () => 3.2 + S.done.length * 2.2;
const ventureCost = () => Math.round(VENTURE.cost * (1 + S.ventures.length * .7));
const ventureProfit = v => VENTURE.base * (.35 + S.rep / 130 + S.aw / 260) * (() => { const m = S.staff.find(p => p.id === v.mgr); return m ? .7 + m.skill * .11 : -.12; })();
function stageNeeds(n = S.stage) {
  const s = STAGES[n]; if (!s) return [];
  const depts = new Set(S.staff.map(p => p.role)).size;
  return [['Total sales', S.total, s.rev * Real.f(), money], ['Team size', S.staff.length, s.team], ['Reputation', S.rep, s.rep], ['Departments staffed', depts, s.depts], ['Setups open', Object.keys(S.setups).length, s.setups], ['Other businesses', S.ventures.length, s.ventures], ['Branches', Big.branches(), s.br], ['Cities and countries', Big.cities(), s.cty], ['Countries abroad', Big.cities(true), s.abr], ['Brand strength', S.big.eq, s.brd]].filter(x => x[2]);
}
function checkProgress() {
  Guide.check();
  const g = GOALS[S.goal]; if (g?.ok(S)) { S.goal++; book('goal rewards', g.r); log(`Goal reached: ${rupees(g.t)}. ${money(g.r)} reward.`, 'good'); bus.emit('goal', g); return checkProgress(); }
  if (S.stage < STAGES.length && stageNeeds().every(x => x[1] >= x[2])) { S.stage++; bus.emit('stage', S.stage); log(`You are now a ${STAGES[S.stage - 1].name.toLowerCase()}.`, 'good'); newCands(); }
}
const campCost = c => Math.round(G.k(c.cost) * (Mod.has('voice') ? .75 : 1));
const act = {
  campaign(id) { const c = CAMPAIGNS[id], cost = campCost(c); if (S.camps.some(x => x.id === id) || !spend(campCost(c), c.name, 'marketing')) return; S.camps.push({ id, left: c.days, day: S.day + (S.phase === 'night' ? 1 : 0), cost, o: 0, r: 0 }); S.stats.campaigns++; log(`${c.name} is live.`, 'good'); },
  setup(id) { const c = SETUPS[id]; if (S.setups[id] || !spend(c.cost, setupName(id), 'build')) return; S.setups[id] = { on: true, size: 1 }; bus.emit('world'); log(`${setupName(id)}: now open.`, 'good'); },
  venture(type) { if (!spend(ventureCost(), 'New business', 'build')) return; S.ventures.push({ id: S.nid++, type, mgr: null, last: 0 }); bus.emit('world'); log(`Your ${TYPES[type].name.toLowerCase()} is open. Give it a manager.`, 'good'); },
  manager(vid, pid) { const v = S.ventures.find(v => v.id === vid); S.staff.forEach(p => { if (p.id === v.mgr) p.venture = null; }); v.mgr = pid || null; const p = S.staff.find(p => p.id === pid); if (p) { S.ventures.forEach(o => { if (o !== v && o.mgr === pid) o.mgr = null; }); p.venture = vid; bus.emit('home', pid); } recalc(); },
  loan(n) { if (n > 0 && S.loan + n > loanMax()) return; if (n < 0) { n = -Math.min(-n, S.loan, Math.max(0, S.cash)); } S.loan += n; S.cash += n; S.kp.loan += n; bus.emit('money', n); },
  train(id) { const p = S.staff.find(p => p.id === id); if (p.trained === S.day || !spend(trainCost(p), 'Training', 'hiring')) return; p.trained = S.day; p.tr = (p.tr || 0) + 1; G.skill(id, .6); G.energy(-12, id); G.morale(4, id); bus.emit('say', id, 'Learned something!'); },
  praise(id) { const p = S.staff.find(p => p.id === id); if (p.praised === S.day) return; p.praised = S.day; G.morale(5, id); bus.emit('say', id, 'Thank you!'); },
  bump(id) { Life.mem(id, 'Got a raise'); G.wage(id, 1.1); G.morale(10, id); bus.emit('say', id, 'I appreciate it!'); },
  lot() { const l = LOTS[S.lot + 1]; if (l && S.stage >= l.stage && spend(l.cost, l.name, 'build')) { S.lot++; bus.emit('world'); log(`You now own the ${l.name.toLowerCase()}.`, 'good'); } },
  upgrade(id) { const r = S.rooms.find(r => r.id === id); if (r && r.lv < 3 && spend(upCost(r), 'Upgrade', 'build')) { r.lv++; recalc(); bus.emit('world'); } },
  sell(id) { const r = S.rooms.find(r => r.id === id); if (!r || (r.k === 'shop' && roomsOf('shop').length < 2)) return; S.rooms = S.rooms.filter(x => x !== r); S.cash += Math.round(ROOMS[r.k].cost * .5); S.kp.sold += Math.round(ROOMS[r.k].cost * .5); S.stock = Math.min(S.stock, Math.round(stockCap())); recalc(); bus.emit('world'); }
};
const trainCost = p => Math.round((110 + p.skill * 45) * (1 - Math.min(.4, S.pow.ppl * .15)) / 10) * 10;

function save() { if (typeof Store !== 'undefined') Store.keep(); }
function useSave(s) { S = s; S.hist ||= Store.past(S); S.queue = []; trackInit(); recalc(); Mod.init(); fillCands(); }
