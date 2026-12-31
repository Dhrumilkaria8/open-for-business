// Playable modules behind the Play button. Rules first (Mod), then their screens (Play).
// Everything saved lives on S; Mod.init fills in anything an older save is missing.
const KIT = { // hands-on shift: [step name, [[option, colour] x4]] x3
  pack: { t: 'Pack orders', s: [['Box', [['Small box', '#c99a62'], ['Tall box', '#a86f3c'], ['Flat mailer', '#e0bd8a'], ['Gift box', '#d6336c']]], ['Filling', [['Paper', '#e9dcc3'], ['Bubble wrap', '#8ccbe2'], ['Foam', '#4fb8ae'], ['Straw', '#e2b93b']]], ['Tape', [['Brown tape', '#9a6440'], ['White tape', '#cfd3dc'], ['Red tape', '#d8443c'], ['Blue tape', '#2f7fd1']]]] },
  cafe: { t: 'Make drinks', s: [['Cup', [['Small cup', '#e4572e'], ['Large cup', '#2a9d8f'], ['Glass', '#8ccbe2'], ['Takeaway cup', '#c99a62']]], ['Coffee', [['Filter', '#8a5a35'], ['Espresso', '#4a2c1a'], ['Cold brew', '#6b3f2a'], ['Decaf', '#c98d62']]], ['Topping', [['Milk foam', '#d9cfc0'], ['Cocoa', '#7a4a2b'], ['Caramel', '#e2a03b'], ['Cinnamon', '#c4602e']]]] },
  bike: { t: 'Fix bikes', s: [['Part', [['Wheel', '#3a3f5c'], ['Chain', '#8894a6'], ['Brake', '#d8443c'], ['Saddle', '#8a5a35']]], ['Tool', [['Spanner', '#2f7fd1'], ['Hex key', '#6741d9'], ['Pump', '#e2a03b'], ['Pliers', '#cf4a1e']]], ['Finish', [['Oil', '#4a3a2a'], ['Polish', '#8ccbe2'], ['Paint', '#d6336c'], ['Bell', '#e2b93b']]]] },
  studio: { t: 'Build screens', s: [['Layout', [['List', '#2f7fd1'], ['Grid', '#6741d9'], ['Map', '#2a9d8f'], ['Chat', '#d6336c']]], ['Theme', [['Light', '#cfd3dc'], ['Dark', '#3a3f5c'], ['Warm', '#e4572e'], ['Cool', '#4fb8ae']]], ['Feature', [['Login', '#e2a03b'], ['Payment', '#167a4a'], ['Search', '#7a46c9'], ['Alerts', '#d8443c']]]] },
  fashion: { t: 'Sew garments', s: [['Garment', [['Shirt', '#2f7fd1'], ['Kurta', '#e2a03b'], ['Dress', '#d6336c'], ['Jacket', '#3a3f5c']]], ['Fabric', [['Cotton', '#d9cfc0'], ['Denim', '#46618f'], ['Silk', '#b98ad6'], ['Linen', '#a9b388']]], ['Trim', [['Buttons', '#8a5a35'], ['Zip', '#8894a6'], ['Lace', '#e7a3bd'], ['Embroidery', '#cf4a1e']]]] }
};
const LOOKS = [['Plain', 0], ['Stripes', 1], ['Dots', 1.5], ['Bold block', 2]];
const MATS = {
  pack: [['Kraft board', '#c99a62', 0], ['White card', '#f1ede6', 1], ['Recycled pulp', '#a9a08c', 1], ['Rigid gift board', '#8c2f4b', 3]], cafe: [['House beans', '#8a5a35', 0], ['Single estate', '#5a3520', 2], ['Oat blend', '#d8b98a', 1], ['Spiced mix', '#c4602e', 1]],
  bike: [['Steel', '#8894a6', 0], ['Aluminium', '#cfd3dc', 1], ['Bamboo', '#d9b44a', 2], ['Carbon', '#3a3f5c', 3]], studio: [['Web app', '#2f7fd1', 0], ['Phone app', '#6741d9', 1], ['Voice app', '#2a9d8f', 2], ['Kiosk app', '#e2a03b', 2]], fashion: [['Cotton', '#e6d8c0', 0], ['Khadi', '#c9a46a', 1], ['Denim', '#46618f', 1], ['Silk', '#a8508c', 3]]
};
const AIM = { locals: 'everyday use', students: 'low cost', pros: 'a premium feel' };
const SUPPLIERS = { std: { name: 'Steady Traders', x: 1, about: 'Always on time, always complete.' }, value: { name: 'Value Depot', x: .88, about: '12% cheaper, but about 1 delivery in 6 arrives short.' }, green: { name: 'Green Leaf Materials', x: 1.1, about: '10% dearer. Your reputation rises a little every day.' } };
const PERKS = {
  Maker: [['hands', 'Quick hands', 'Hands-on shifts pay 40% more'], ['flow', 'Smooth flow', 'Operations serve 8% more orders'], ['shelf', 'Clever shelving', '30% more stock space']],
  Dealer: [['charm', 'Good with people', 'Clients accept prices 8% higher'], ['buyer', 'Sharp buyer', 'Supplies cost 6% less'], ['bank', 'Trusted borrower', 'Loan interest is halved']],
  Leader: [['voice', 'Storyteller', 'Campaigns cost 25% less'], ['heart', 'Team spirit', 'Everyone\'s morale settles 6 points higher'], ['coach', 'Coach', 'The team learns 40% faster']]
};
const CLIENTS = ['Saffron Sweet House', 'Lotus Cosmetics', 'Monsoon Tea Co.', 'Banyan Books', 'Peepal Organics', 'Marigold Candles', 'Koyal Toys', 'Neem Tree Pharmacy', 'Tamarind Kitchen', 'Peacock Jewels', 'Jasmine Gifts', 'Copper Pot Spices'];
const MOODS = { friendly: ['Friendly', 'Gives you more chances', 4, 1], tough: ['Tough', 'Pushes hard on price', 3, .92], rushed: ['In a hurry', 'Pays more, walks away sooner', 2, 1.12] };
const MISSIONS = {
  serve: { t: m => `Serve ${m.n} orders`, v: () => S.today.served }, earn: { t: m => `Bring in ${money(m.n)}`, v: () => sum(S.led.rev) - (S.led.rev.funding || 0) },
  lost: { t: () => 'Lose no customers today', night: true, v: () => S.today.lost ? 0 : 1 }, shift: { t: () => 'Finish 3 orders in a hands-on shift', v: () => S.did.done || 0 }, combo: { t: () => 'Get a streak of 6 in a shift', v: () => S.did.combo >= 6 ? 1 : 0 },
  deal: { t: () => 'Agree a deal with a client', v: () => S.did.deal }, praise: { t: () => 'Praise 2 teammates', v: () => S.staff.filter(p => p.praised === S.day).length, ok: () => S.staff.length > 2 }, train: { t: () => 'Train someone', v: () => S.staff.some(p => p.trained === S.day) ? 1 : 0 }
};

const Mod = {
  init() {
    const d = { sup: 'std', idx: 1, idxH: null, reserve: 0, leads: null, designs: [], trend: null, rivals: null, perks: [], missions: null, did: null, medals: 0, share: null };
    for (const k in d) if (S[k] === undefined) S[k] = d[k];
    if (!S.idxH) { S.idxH = []; for (let i = 0; i < 13; i++) { S.idxH.push(S.idx); this.drift(); } S.idxH.push(S.idx); }
    S.did ||= { shift: 0, combo: 0, deal: 0, rival: 0 }; S.trend ||= this.newTrend();
    S.rivals ||= [['Budget Bazaar', 46, 48, 'Cheap and everywhere'], ['Golden Lotus Co.', 58, 66, 'Admired and expensive'], ['Rapid Traders', 40, 55, 'Fast, a little careless']].map(([n, p, rep, about]) => ({ n, p, rep, about, out: false }));
    if (!S.leads) this.newLeads(); if (!S.missions) this.newMissions();
  },
  has: k => !!S.perks?.includes(k),
  drift() { S.idx = clamp(S.idx + (1 - S.idx) * .16 + rnd(-.12, .12), .68, 1.4); },
  newTrend: () => ({ m: Math.floor(rnd(0, 4)), l: Math.floor(rnd(0, 4)), until: S.day + 6 }),
  // multipliers read by sim.js
  cost: () => (SUPPLIERS[S.sup]?.x || 1) * (S.idx || 1) * (Mod.has('buyer') ? .94 : 1),
  demand: () => (1 + (S.designs || []).reduce((a, d) => a + Math.max(0, d.score / 100 * .12 * (1 - (S.day - d.day) / 15)), 0)) * (S.rivals ? clamp(1.115 - S.rivals.reduce((a, r) => a + (r.out ? 0 : r.p), 0) / 1250, .85, 1.12) : 1),
  points: () => S.goal + (S.stage - 1) * 2 + S.medals - S.perks.reduce((a, k) => a + Object.values(PERKS).find(b => b.some(p => p[0] === k)).findIndex(p => p[0] === k) + 1, 0),
  newLeads() {
    const names = CLIENTS.slice().sort(() => Math.random() - .5);
    S.leads = names.slice(0, 3).map((n, i) => { const mood = pick(Object.keys(MOODS)); return { id: S.nid++, n, mood, q: Math.max(8, Math.round(G.capacity() * rnd(.25, .7) * (1 + i * .25))), max: +(rnd(1, 1.42) * MOODS[mood][3]).toFixed(3), left: MOODS[mood][2], days: Math.floor(rnd(3, 6)), say: '', st: '' }; });
  },
  offer(id, price, rush) { // price is a multiple of the shop price
    const l = S.leads.find(l => l.id === id); if (!l || l.st) return; const days = rush ? Math.max(2, l.days - 2) : l.days, cap = l.max * (rush ? 1.12 : 1) * (this.has('charm') ? 1.08 : 1) * (1 + (S.rep - 50) * .002);
    if (price <= cap + 1e-6) { const pay = Math.round(l.q * priceNow() * price); S.contracts.push({ name: l.n, left: l.q, n: l.q, due: S.day + days, pay }); l.st = 'won'; S.did.deal++; l.say = `Deal. ${l.q} orders by day ${S.day + days} for ${money(pay)}.`; log(`${l.n} signed a deal worth ${money(pay)}.`, 'good'); return; }
    l.left--; const gap = price / cap; if (l.left <= 0) { l.st = 'lost'; l.say = 'I am sorry, we will go with someone else.'; return; }
    l.counter = +(cap / (rush ? 1.12 : 1) * rnd(.84, .93)).toFixed(3); l.say = (gap > 1.25 ? 'That is far more than we can pay.' : gap > 1.1 ? 'Too high for us.' : 'We are close. Come down a little.') + ` We could do ${money(l.counter * priceNow())} each.`;
  },
  buy(n) { const c = n * unitCost(); if (!spend(c, 'Bulk supplies', 'supplies')) return false; S.reserve += n; return true; },
  aimFit: d => ({ locals: d.m === 0 || d.l < 2 ? 14 : 4, students: MATS[S.type][d.m][2] + LOOKS[d.l][1] < 2 ? 16 : 0, pros: MATS[S.type][d.m][2] + LOOKS[d.l][1] >= 3 ? 16 : 2 })[S.aud],
  score(d) { const t = S.trend, seen = S.designs.some(o => o.m === d.m && o.l === d.l); return Math.round(clamp(30 + (d.m === t.m ? 22 : 0) + (d.l === t.l ? 18 : 0) + this.aimFit(d) + Math.min(14, S.pow.lab * 6) - (seen ? 25 : 0), 5, 100)); },
  designCost: d => G.k(260 + MATS[S.type][d.m][2] * 90 + LOOKS[d.l][1] * 50),
  launch(d) { const c = this.designCost(d); if (!spend(c, 'New design', 'design')) return null; const score = this.score(d); S.designs.push({ ...d, score, day: S.day }); if (S.designs.length > 3) S.designs.shift(); if (score >= 60) { G.rep(2); G.aware(3); } else if (score < 45) G.rep(-2); log(`${d.name} is on sale. Customers score it ${score} out of 100.`, score >= 45 ? 'good' : 'bad'); bus.emit('world'); return score; },
  myStrength: () => S.aw * .45 + S.rep * .45 + Math.min(5, S.stage) * 7,
  shares() { const mine = this.myStrength(), all = mine + S.rivals.reduce((a, r) => a + (r.out ? 0 : r.p), 0); return [[S.name, mine / all, true], ...S.rivals.filter(r => !r.out).map(r => [r.n, r.p / all, false])]; },
  rivalCost: (r, k) => k === 'buy' ? Math.round((3000 + r.p * 190) / 100) * 100 : k === 'ads' ? G.k(320) : 0,
  rival(i, k) {
    const r = S.rivals[i]; if (!r || r.out || S.did.rival) return ''; const c = this.rivalCost(r, k); if (c && !spend(c, 'Rivals', k === 'buy' ? 'build' : 'marketing')) return ''; S.did.rival = 1;
    if (k === 'ads') { const x = rnd(5, 10); r.p = Math.max(8, r.p - x); G.aware(2); return `Your adverts run right outside ${r.n}. They lose ground.`; }
    if (k === 'win') { if (chance(clamp(.5 + (S.rep - r.rep) * .02, .1, .92))) { r.p = Math.max(8, r.p - 9); G.rep(1); return `Several of their regulars switch to you.`; } G.rep(-2); return `Their customers compare you both and stay put.`; }
    r.out = true; G.aware(6); if (!S.stats.bought) S.stats.bought = 0; S.stats.bought++; return `${r.n} is yours. Their customers now come to you.`;
  },
  newMissions() {
    const inc = S.books.slice(-3), avg = inc.length ? inc.reduce((a, b) => a + b.revT, 0) / inc.length : 450, ser = Math.min(G.capacity(), totalDemand());
    const ks = Object.keys(MISSIONS).filter(k => !MISSIONS[k].ok || MISSIONS[k].ok()).sort(() => Math.random() - .5), use = ['shift', ...ks.filter(k => k !== 'shift')].slice(0, 3);
    S.missions = use.map(k => ({ k, n: k === 'serve' ? Math.max(6, Math.round(ser * .85)) : k === 'earn' ? Math.max(300, Math.round(avg * 1.1 / 10) * 10) : k === 'praise' ? 2 : 1, r: G.k(k === 'combo' || k === 'deal' || k === 'earn' ? 160 : 100), done: false }));
  },
  check(night) {
    if (!S.missions) return; const was = S.missions.every(m => m.done);
    S.missions.forEach(m => { const d = MISSIONS[m.k]; if (m.done || (d.night && !night) || d.v() < m.n || (m.k === 'lost' && S.today.served < 3)) return; m.done = true; book('mission rewards', m.r); bus.emit('money', m.r); log(`Mission done: ${d.t(m).toLowerCase()}. ${money(m.r)} reward.`, 'good'); });
    if (!was && S.missions.every(m => m.done)) { S.medals++; log('All missions done. You earned a skill point.', 'good'); }
  },
  endDay() { this.check(true); if (S.reserve) book('warehouse', -S.reserve * T().cost * .012); if (S.sup === 'green') G.rep(.6); },
  startDay() {
    this.drift(); S.idxH.push(S.idx); if (S.idxH.length > 14) S.idxH.shift(); S.did = { shift: 0, combo: 0, deal: 0, rival: 0 };
    S.designs = S.designs.filter(d => S.day - d.day < 15); if (S.trend.until <= S.day) { S.trend = this.newTrend(); log('Tastes are changing. Look in the design studio.', 'day'); }
    S.rivals.forEach(r => { if (!r.out) { r.p = clamp(r.p + rnd(-1.2, 1.7), 8, 92); r.rep = clamp(r.rep + rnd(-1.5, 1.5), 30, 85); } }); powers(); this.newLeads(); this.newMissions();
  }
};

// Screens ------------------------------------------------------------------
const MODS = {
  shift: ['Hands-on shift', '#cf4a1e', () => S.phase !== 'day' ? 'Opens in the morning' : `${Math.max(0, 2 - S.did.shift)} of 2 left today`], deals: ['Deal desk', '#7a46c9', () => `${S.leads.filter(l => !l.st).length} clients waiting`], supply: ['Supplier market', '#b87400', () => `Prices ${Math.abs(S.idx - 1) < .03 ? 'are normal' : `${Math.round(Math.abs(S.idx - 1) * 100)}% ${S.idx < 1 ? 'below' : 'above'} normal`}`],
  design: ['Design studio', '#4c63e6', () => S.designs.length ? `${S.designs.length} of 3 designs on sale` : 'Nothing of your own on sale'], rivals: ['Rivals', '#cf2f68', () => S.stage < 2 ? 'Unlocks as a local favourite' : `You hold ${Math.round(Mod.shares()[0][1] * 100)}% of the town`], skills: ['Founder skills', '#0f7a67', () => { const p = Mod.points(); return `${p} skill point${p === 1 ? '' : 's'} to spend`; }],
  chals: ['Challenges', '#2f6f9f', () => S.chal && !S.chal.end ? `${Chal.cur().n}: ${many2(Chal.left(), 'day')} left` : 'Five timed goals with stars and a score card']
};
const MODART = {
  shift: '<path d="M8 26l24-10 24 10v22L32 58 8 48z" fill="#e0a868"/><path d="M8 26l24 10v22L8 48z" fill="#c98a4b"/><path d="M8 26l24-10 24 10-24 10z" fill="#f3cd98"/><path d="M20 21l24 10v8l-5-2v-4L15 23z" fill="#fff"/>', deals: '<path d="M6 14h34v24H22l-9 9v-9H6z" fill="#fff"/><path d="M26 28h32v20h-6v9l-9-9H26z" fill="#ffd166"/><path d="M13 22h20M13 29h9" stroke="#7a46c9" stroke-width="4"/>',
  supply: '<path d="M6 54h52" stroke="#fff" stroke-width="4"/><rect x="10" y="34" width="14" height="18" fill="#fff"/><rect x="27" y="22" width="14" height="30" fill="#ffe3a3"/><rect x="44" y="10" width="14" height="42" fill="#ffcb3d"/>', design: '<path d="M10 54l4-14L44 10l10 10-30 30z" fill="#ffd166"/><path d="M44 10l10 10 4-5a5 5 0 000-6l-4-4a5 5 0 00-6 0z" fill="#ff8fa8"/><path d="M10 54l4-14 10 10z" fill="#fff"/>',
  chals: '<path d="M18 8h28v18a14 14 0 01-28 0z" fill="#ffd166"/><path d="M18 13H8v6a10 10 0 0010 10M46 13h10v6a10 10 0 01-10 10" fill="none" stroke="#ffd166" stroke-width="5"/><path d="M28 38h8v10h-8z" fill="#ffb84d"/><path d="M18 48h28v9H18z" fill="#fff"/>',
  rivals: '<path d="M6 56V30h18v26z" fill="#fff"/><path d="M26 56V12h16v44z" fill="#ffd166"/><path d="M44 56V24h14v32z" fill="#ffb3cc"/><path d="M31 20h6M31 29h6M31 38h6" stroke="#cf2f68" stroke-width="4"/>', skills: '<path d="M32 6l8 17 18 2-13 13 3 19-16-9-16 9 3-19L6 25l18-2z" fill="#ffd166"/>'
};
const Play = {
  cur: null, msg: '', d: { name: '', m: 0, l: 0 }, offer: {}, sh: null,
  b: (id, t, o = {}) => `<button class="btn ${o.c || ''}" data-a="mx" data-id="${id}" ${o.off ? 'disabled' : ''}>${t}</button>`,
  card(k, body) { const [t, c] = k ? MODS[k] : ['Play', '#2d2140']; return `<div class="card dash mod" role="dialog" aria-modal="true" aria-labelledby="mt"><header style="background:${c}">${k ? '<button class="ic" data-a="mx" data-id="hub" aria-label="Back to all modules"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg></button>' : ''}<h2 id="mt" tabindex="-1">${t}</h2><span class="mc">${money(S.cash)}</span><button class="ic" data-a="mclose" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div>${this.msg ? `<p class="tip" role="status" style="margin-top:0">${esc2(this.msg)}</p>` : ''}${body}</div></div>`; },
  html() { return this.card(this.cur, this[this.cur || 'hub']()); },
  hub() {
    const n = S.missions.filter(m => m.done).length;
    return `<div class="mods">${Object.entries(MODS).map(([k, [t, c, s]]) => `<button data-a="mx" data-id="open|${k}" ${k === 'chals' ? 'class="wide"' : ''} style="background:${c}" ${k === 'rivals' && S.stage < 2 ? 'disabled' : ''}><svg viewBox="0 0 64 64" aria-hidden="true">${MODART[k]}</svg><b>${t}</b><span>${s()}</span></button>`).join('')}</div>
      <h3>Today's missions, ${n} of 3 done</h3>${S.missions.map(m => { const d = MISSIONS[m.k], v = Math.min(m.n, d.v()); return `<div class="todo"><p><b>${d.t(m)}</b>${m.n > 2 && !m.done ? `<span class="bar" style="margin-top:6px;max-width:320px"><u style="width:${v / m.n * 100}%"></u></span>` : ''}</p><b class="${m.done ? 'good' : ''}">${m.done ? 'Done' : d.night ? `Checked tonight, ${money(m.r)}` : money(m.r)}</b></div>`; }).join('')}<p class="note">Finish all three for a skill point. New missions arrive every morning.</p>`;
  },
  chals() { return `${S.chal && !S.chal.end ? `<div class="chnow">${Chal.chip()}</div>` : ''}${Chal.body(S.type, true)}`; },
  // Hands-on shift
  glyph(step, i, on = true) {
    const c = KIT[S.type].s[step][1][i][1], id = `g${step}${i}`; if (!on) return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="10" width="44" height="44" rx="8" fill="none" stroke="#b9aec6" stroke-width="3" stroke-dasharray="6 6"/></svg>';
    let g; if (S.type === 'pack' && step === 0) { const [w, h] = [[16, 14], [14, 32], [24, 5], [21, 20]][i], y = 30 - h / 2 + 4; g = `<path d="M${32 - w} ${y}l${w} -8 ${w} 8v${h}l-${w} 8-${w}-8z" fill="${c}"/><path d="M${32 - w} ${y}l${w} 8v${h}l-${w}-8z" fill="#0002"/><path d="M${32 - w} ${y}l${w} -8 ${w} 8-${w} 8z" fill="#fff5"/>${i === 3 ? `<path d="M32 ${y + 8}v${h}M22 ${y - 4}l20 8" stroke="#ffd166" stroke-width="4"/>` : ''}`; }
    else if (step === 1) g = `<rect x="8" y="8" width="48" height="48" rx="10" fill="${c}"/>${[0, 1, 2].map(a => [0, 1, 2].map(b => i === 1 ? `<circle cx="${18 + a * 14}" cy="${18 + b * 14}" r="5" fill="#fff9"/>` : i === 3 ? `<path d="M${12 + a * 14} ${16 + b * 14}l10 4" stroke="#fff9" stroke-width="3"/>` : i === 0 && !a ? `<path d="M14 ${18 + b * 14}h36" stroke="#0002" stroke-width="3"/>` : i === 2 && a === b ? `<rect x="${12 + a * 14}" y="${12 + b * 14}" width="12" height="12" fill="#fff7"/>` : '').join('')).join('')}`;
    else if (step === 2) g = `<circle cx="32" cy="32" r="${S.type === 'pack' ? 23 : 22}" fill="${c}"/><circle cx="32" cy="32" r="10" fill="#fff"/><circle cx="32" cy="32" r="16.500" fill="none" stroke="#0002" stroke-width="2"/>`.replace('16.500', '16.5'); else g = `<rect x="9" y="9" width="46" height="46" rx="${[6, 23, 14, 0][i]}" fill="${c}"/><rect x="20" y="20" width="24" height="24" rx="${[3, 12, 7, 0][i]}" fill="#fff6"/>`;
    return `<svg viewBox="${S.type === 'pack' && !step ? '6 6 52 52' : '0 0 64 64'}" aria-hidden="true">${g}</svg>`;
  },
  shift() {
    const h = this.sh, K = KIT[S.type]; if (h && h.over) return `<p class="hl">${h.n} order${h.n === 1 ? '' : 's'} done</p><p class="hs">${h.n ? `You earned ${money(h.sum)}, with a best streak of ${h.best}.` : 'No orders finished this time.'}${h.miss ? ` ${h.miss} mistake${h.miss === 1 ? '' : 's'}.` : ''}</p><p class="tip">${h.why || (h.best >= 10 ? 'Superb. The whole counter is watching you.' : h.best >= 6 ? 'Great rhythm. Longer streaks bring bigger tips.' : 'Tip: accuracy beats speed. Streaks raise every tip.')}</p><div class="btns">${this.b('hub', 'All modules', { c: 'alt' })}${S.did.shift < 2 ? this.b('shift|timed', 'Work another shift') : ''}</div>`;
    if (!h) { const no = S.phase !== 'day' ? 'You can work a shift while the business is open.' : S.did.shift >= 2 ? 'You have worked both shifts today. Come back tomorrow.' : S.stock < 5 ? `You need more ${T().stock} first.` : ''; return `<p class="hl">${K.t} yourself</p><p class="hs">Read the ticket, then pick the right ${K.s.map(s => s[0].toLowerCase()).join(', then the right ').replace(/, then the right (?=[^,]*$)/, ' and ')}. Every order you finish is a real sale. Streaks earn tips.</p><div class="slots">${K.s.map((s, i) => `<div>${this.glyph(i, i)}<span>${s[0]}</span></div>`).join('')}</div>${no ? `<p class="tip">${no}</p>` : `<div class="btns">${this.b('shift|timed', 'Start a 45-second shift')}${this.b('shift|calm', '10 orders, no timer', { c: 'alt' })}</div><p class="note" style="margin-top:8px">A shift uses some of your energy. Keys 1 to 4 work too.</p>`}`; }
    return `<div class="tm"><span class="bar"><u id="sh-t" style="width:${h.calm ? (10 - h.n - h.miss) * 10 : h.t / 45 * 100}%"></u></span></div><div class="kpis sh"><div><span>Done</span><b>${h.n}</b></div><div><span>Streak</span><b>${h.st}</b></div><div><span>Earned</span><b>${money(h.sum)}</b></div></div>
      <h3>Ticket</h3><div class="slots">${h.want.map((w, i) => `<div class="${i < h.step ? 'ok' : i === h.step ? 'now' : ''}">${this.glyph(i, w)}<span>${K.s[i][1][w][0]}</span></div>`).join('')}</div>
      <h3>Pick the ${K.s[h.step][0].toLowerCase()}</h3><div class="tray ${h.bad ? 'bad' : ''}">${h.tray.map(o => `<button data-a="mx" data-id="pick|${o}">${this.glyph(h.step, o)}<span>${K.s[h.step][1][o][0]}</span></button>`).join('')}</div><p class="note" role="status">${h.bad ? 'Wrong one. Streak lost, new ticket.' : ''}</p>`;
  },
  next() { const h = this.sh; h.want = [0, 1, 2].map(() => Math.floor(Math.random() * 4)); h.step = 0; this.shuffle(); },
  shuffle() { const h = this.sh; h.tray = [0, 1, 2, 3]; if (h.n >= 4) h.tray.sort(() => Math.random() - .5); },
  start(kind) { if (S.phase !== 'day' || S.did.shift >= 2 || S.stock < 5) return; S.did.shift++; G.each(S.staff.find(p => p.founder)?.id, p => p.energy = Math.max(5, p.energy - 12)); this.sh = { t: 45, n: 0, st: 0, best: 0, sum: 0, miss: 0, calm: kind === 'calm' }; this.next(); clearInterval(this.iv); let last = performance.now(); if (kind !== 'calm') this.iv = setInterval(() => { const now = performance.now(), h = this.sh; if (!h || h.over) return clearInterval(this.iv); h.t -= Math.min(.3, (now - last) / 1000); last = now; const e = document.getElementById('sh-t'); if (e) e.style.width = Math.max(0, h.t / 45 * 100) + '%'; if (h.t <= 0) this.end(); }, 100); },
  pick(o) {
    const h = this.sh; if (!h || h.over) return; h.bad = false; if (o !== h.want[h.step]) { h.st = 0; h.miss++; h.bad = true; bus.emit('deny'); this.next(); if (h.calm && h.n + h.miss >= 10) this.end(); return; }
    if (++h.step < 3) { this.shuffle(); return; } h.n++; h.st++; h.best = Math.max(h.best, h.st); S.did.combo = Math.max(S.did.combo, h.best);
    const it = Prod.pick(), amt = priceNow() * it.x * (1 + Math.min(.5, h.st * .05)) * (Mod.has('hands') ? 1.4 : 1); Prod.sell(it.id, 1, amt, 0); h.sum += amt; S.stock--; S.total += amt; S.today.served++; S.kp.hand++; S.kp.mat += unitCost(); S.stats.served++; S.stats.hand = (S.stats.hand || 0) + 1; book('hands-on sales', amt); if (h.st % 5 === 0) G.rep(.5); bus.emit('tap');
    if (S.stock < 1) { h.why = `You ran out of ${T().stock}.`; this.end(); } else if (h.calm && h.n + h.miss >= 10) this.end(); else this.next();
  },
  end() { clearInterval(this.iv); if (this.sh) { this.sh.over = true; if (this.sh.n >= 3) S.did.done = 1; } Mod.check(); this.redraw(); save(); },
  // Deal desk
  deals() {
    const spare = Math.max(0, Math.round(capacity() - totalDemand())), back = S.contracts.reduce((a, c) => a + c.left, 0);
    return `<p class="hs" style="margin:0">Name your price. Go too high and they lose patience, too low and you leave money behind. Your team has room for about ${spare} extra orders a day${back ? ` and already owes ${back} on contracts` : ''}.</p>${S.leads.map(l => { const o = this.offer[l.id] ||= { p: 1.1, rush: false }, m = MOODS[l.mood], days = o.rush ? Math.max(2, l.days - 2) : l.days;
      return `<section class="lead2"><div class="lh"><div><h3>${l.n}</h3><p class="note">${m[0]}. ${m[1]}.</p></div>${l.st ? '' : `<span class="pat" title="Patience" aria-label="${l.left} chances left">${'<i></i>'.repeat(l.left)}</span>`}</div><p class="say">${esc2(l.say || `We need ${l.q} orders. What would you charge?`)}</p>${l.st ? `<b class="${l.st === 'won' ? 'good' : 'bad'}">${l.st === 'won' ? 'Signed' : 'Walked away'}</b>` : `
        <label class="f" for="of${l.id}">Your price: <span id="ot${l.id}">${this.offerText(l, o)}</span></label><input type="range" id="of${l.id}" data-m="offer" data-id="${l.id}" min=".7" max="1.8" step=".01" value="${o.p}"><button class="sw" role="switch" aria-checked="${o.rush}" data-a="mx" data-id="rush|${l.id}"><i></i><span><b>Deliver faster</b><p>${days} days in all. They pay more for speed.</p></span></button>
        <div class="btns">${this.b('offer|' + l.id, 'Make the offer')}${l.counter ? this.b('take|' + l.id, `Accept ${money(l.counter * priceNow())} each`, { c: 'alt' }) : ''}</div>`}</section>`; }).join('')}<p class="note">New clients visit every morning. Missing a deadline costs money and reputation.</p>`;
  },
  offerText: (l, o) => `${money(priceNow() * o.p)} each, ${money(priceNow() * o.p * l.q)} in total`,
  // Supplier market
  supply() {
    const h = S.idxH, lo = Math.min(...h) - .03, hi = Math.max(...h) + .03, W2 = 600, H = 150, x = i => 8 + i * (W2 - 16) / Math.max(1, h.length - 1), y = v => 10 + (hi - v) / (hi - lo) * (H - 20), pc = Math.round((S.idx - 1) * 100), base = T().cost * QUAL[S.qual].cost, u = unitCost();
    return `<p class="hl">${pc < -4 ? 'Prices are low. A good day to buy' : pc > 4 ? 'Prices are high. Buy only what you need' : 'Prices are about normal'}</p><p class="hs">${T().stock[0].toUpperCase() + T().stock.slice(1)} cost you ${money(u)} per order today. Highest in two weeks: ${money(u * Math.max(...h) / S.idx)}. Lowest: ${money(u * Math.min(...h) / S.idx)}.</p>
      <svg class="mk" viewBox="0 0 ${W2} ${H}" preserveAspectRatio="none" role="img" aria-label="Market price over the last ${h.length} days">${1 > lo && 1 < hi ? `<path d="M0 ${y(1)}H${W2}" stroke="#6a5d7c" stroke-width="1.5" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>` : ''}<path d="M${h.map((v, i) => `${x(i)} ${y(v)}`).join('L')}" fill="none" stroke="#b87400" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="kv note"><span>${h.length - 1} days ago</span><span>Dashed line: normal price</span><span>Today</span></div>
      <h3>Buy ahead</h3><p class="note">Bulk stock waits in a rented warehouse and refills your shelves for free. You hold ${Math.round(S.reserve).toLocaleString('en-IN')} orders' worth, costing ${money(S.reserve * T().cost * .012)} a day to store.</p><div class="btns">${[50, 200, 600].map(n => this.b('buy|' + n, `${n} for ${money(n * u)}`, { off: S.cash < n * u, c: 'alt' })).join('')}</div>
      <h3>Your supplier</h3>${Object.entries(SUPPLIERS).map(([k, s]) => `<div class="todo"><p><b>${s.name}</b><br><span class="note">${s.about}</span></p>${S.sup === k ? '<b class="good">Current</b>' : this.b('sup|' + k, 'Switch', { c: 'alt' })}</div>`).join('')}`;
  },
  // Design studio
  art(d, big) { // product picture: shape by business, colour by material, pattern by look
    const c = MATS[S.type][d.m][1], id = `pt${d.m}${d.l}${big ? 'b' : 's'}`, k = S.color, pat = ['', `<path d="M0 8h24" stroke="${k}" stroke-width="7"/>`, `<circle cx="7" cy="7" r="4" fill="${k}"/><circle cx="19" cy="19" r="4" fill="${k}"/>`, `<path d="M0 0h24v24H0z" fill="${k}"/>`][d.l];
    const shape = { pack: ['M30 62l70-28 70 28v72l-70 30-70-30z', '<path d="M30 62l70 30v72l-70-30z" fill="#0002"/><path d="M30 62l70-28 70 28-70 30z" fill="#fff6"/><path d="M62 49l70 29v20l-10-4V83L52 53z" fill="#fffc"/>'], cafe: ['M50 50h100l-12 112H62z', '<path d="M44 36h112v16H44z" fill="#3a2f4a"/><path d="M50 50h22l6 112H62z" fill="#fff4"/>'], bike: ['M60 40h80v16h-12l12 52h-18l-10-36-26 40H70l28-56H60z', '<circle cx="52" cy="136" r="30" fill="none" stroke="#3a2f4a" stroke-width="8"/><circle cx="148" cy="136" r="30" fill="none" stroke="#3a2f4a" stroke-width="8"/>'], studio: ['M64 24h72a8 8 0 018 8v136a8 8 0 01-8 8H64a8 8 0 01-8-8V32a8 8 0 018-8z', '<path d="M68 40h64v34H68zM68 84h28v26H68zM104 84h28v26h-28z" fill="#fffc"/>'], fashion: ['M70 34l-44 26 14 30 20-8v84h80V82l20 8 14-30-44-26c-8 16-52 16-60 0z', '<path d="M60 82v84h16V60z" fill="#0001"/>'] }[S.type];
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${MATS[S.type][d.m][0]}, ${LOOKS[d.l][0].toLowerCase()}"><defs><pattern id="${id}" width="24" height="24" patternUnits="userSpaceOnUse">${pat}</pattern><clipPath id="c${id}"><path d="${shape[0]}"/></clipPath></defs><ellipse cx="100" cy="176" rx="74" ry="12" fill="#2d214022"/><path d="${shape[0]}" fill="${c}" stroke="none"/><g clip-path="url(#c${id})"><rect x="${d.l === 3 ? 0 : 0}" y="${d.l === 3 ? 108 : 0}" width="200" height="${d.l === 3 ? 44 : 200}" fill="url(#${id})"/></g>${shape[1]}</svg>`;
  },
  design() {
    const d = this.d, t = S.trend, sg = (k, arr) => `<div class="seg wrap">${arr.map((a, i) => `<button data-a="mx" data-id="${k}|${i}" aria-pressed="${d[k] === i}">${a[0]}</button>`).join('')}</div>`, tc = G.k(60);
    return `<div class="two ds"><div class="easel">${this.art(d, true)}</div><div><p class="tip" style="margin-top:0">People are talking about <b>${MATS[S.type][t.m][0].toLowerCase()}</b>${S.pow.mkt > .4 ? ` with a <b>${LOOKS[t.l][0].toLowerCase()}</b> look` : '. A marketer could tell you which look they want'}. Your ${AUDIENCE[S.aud].name.toLowerCase()} value ${AIM[S.aud]}. Tastes change on day ${t.until}.</p>
      <label class="f" for="dn">Name</label><input type="text" id="dn" data-m="name" maxlength="20" autocomplete="off" placeholder="Name your design" value="${esc2(d.name)}"><span class="f2">Material</span>${sg('m', MATS[S.type])}<span class="f2">Look</span>${sg('l', LOOKS)}
      ${d.score ? `<p style="margin-top:10px"><b>Test group: ${d.score} out of 100.</b> ${d.score >= 75 ? 'They want to know where to buy it.' : d.score >= 55 ? 'They like it. Something could fit better.' : 'Polite silence. Try something else.'}</p>` : ''}<div class="btns">${this.b('test', `Test with customers, ${money(tc)}`, { c: 'alt', off: S.cash < tc })}${this.b('launch', `Launch for ${money(Mod.designCost(d))}`, { off: S.cash < Mod.designCost(d) })}</div></div></div>
      <h3>On sale now</h3>${S.designs.length ? `<div class="shelf">${S.designs.map(x => `<div>${this.art(x)}<p><b>${esc2(x.name)}</b><br><span class="note">Score ${x.score}. Demand +${Math.max(0, x.score / 100 * 12 * (1 - (S.day - x.day) / 15)).toFixed(1)}%, fading over ${15 - (S.day - x.day)} days</span></p></div>`).join('')}</div>` : '<p class="note">Nothing yet. A popular design can bring up to 12% more customers. You can have three on sale.</p>'}`;
  },
  // Rivals
  rivals() {
    const sh = Mod.shares(), used = S.did.rival;
    return `<p class="hl">You hold ${Math.round(sh[0][1] * 100)}% of the town</p><p class="hs">Awareness and reputation grow your share. ${used ? 'You have made today\'s move.' : 'You can make one move a day.'}</p><div style="margin-top:16px">${sh.map(([n, v, me]) => `<div class="hb"><span>${esc2(n)}</span><i><u style="width:${v * 100}%;background:${me ? '#257de0' : '#b9aec6'}"></u></i><b>${Math.round(v * 100)}%</b></div>`).join('')}</div>
      ${S.rivals.map((r, i) => r.out ? `<div class="todo"><p><b>${r.n}</b><br><span class="note">You bought this business.</span></p><b class="good">Yours</b></div>` : `<section class="lead2"><h3>${r.n}</h3><p class="note">${r.about}. Reputation ${Math.round(r.rep)}, yours ${Math.round(S.rep)}.</p><div class="btns">${this.b(`rv|${i}|win`, 'Win over their regulars', { c: 'alt', off: used })}${this.b(`rv|${i}|ads`, `Advertise nearby, ${money(Mod.rivalCost(r, 'ads'))}`, { c: 'alt', off: used || S.cash < Mod.rivalCost(r, 'ads') })}${S.stage >= 3 ? this.b(`rv|${i}|buy`, `Buy them, ${money(Mod.rivalCost(r, 'buy'))}`, { off: used || S.cash < Mod.rivalCost(r, 'buy') }) : ''}</div></section>`).join('')}<p class="note">Winning over regulars is free and works best when your reputation beats theirs.${S.stage < 3 ? ' You can buy rivals once you are a growing company.' : ''}</p>`;
  },
  // Founder skills
  skills() {
    const p = Mod.points(); return `<p class="hl">${p} skill point${p === 1 ? '' : 's'}</p><p class="hs">Earn them from goals, new stages and finishing all three daily missions.</p><div class="tree">${Object.entries(PERKS).map(([b, l]) => `<section><h3>${b}</h3>${l.map(([k, n, a], i) => { const own = Mod.has(k), open = !i || Mod.has(l[i - 1][0]); return `<div class="pk ${own ? 'own' : ''}"><b>${n}</b><p>${a}.</p>${own ? '<b>Learned</b>' : open ? this.b('perk|' + k, `Learn for ${i + 1} point${i ? 's' : ''}`, { off: p < i + 1 }) : `<span class="note">Learn ${l[i - 1][1].toLowerCase()} first</span>`}</div>`; }).join('')}</section>`).join('')}</div>`;
  },
  act(id) {
    const [k, a, b] = id.split('|'), keep = document.getElementById('modal').scrollTop; this.msg = ''; let top = false;
    if (k === 'hub') { this.stop(); this.cur = null; top = true; } if (k === 'open') { this.cur = a; this.sh = null; top = true; }
    if (k === 'shift') { this.start(a); top = true; } if (k === 'pick') this.pick(+a);
    if (k === 'rush') this.offer[a].rush = !this.offer[a].rush; if (k === 'offer') Mod.offer(+a, this.offer[a].p, this.offer[a].rush); if (k === 'take') { const l = S.leads.find(l => l.id === +a); Mod.offer(+a, l.counter, false); }
    if (k === 'buy' && Mod.buy(+a)) this.msg = `${a} orders' worth of ${T().stock} is in your warehouse.`; if (k === 'sup') { S.sup = a; this.msg = `${SUPPLIERS[a].name} will deliver from now on.`; }
    if (k === 'm' || k === 'l') { this.d[k] = +a; this.d.score = 0; } if (k === 'test' && spend(G.k(60), 'Test group', 'design')) this.d.score = Mod.score(this.d);
    if (k === 'launch') { const n = this.d.name.trim() || `${MATS[S.type][this.d.m][0]} ${LOOKS[this.d.l][0].toLowerCase()}`, s = Mod.launch({ name: n, m: this.d.m, l: this.d.l }); if (s) { this.msg = `${n} is on sale. Customers score it ${s} out of 100.`; this.d = { name: '', m: this.d.m, l: this.d.l }; top = true; } }
    if (k === 'rv') { this.msg = Mod.rival(+a, b); top = true; } if (k === 'perk') { const br = Object.values(PERKS).find(l => l.some(p => p[0] === a)), i = br.findIndex(p => p[0] === a); if (!Mod.has(a) && Mod.points() > i && (!i || Mod.has(br[i - 1][0]))) { S.perks.push(a); this.msg = `Learned: ${br[i][1]}. ${br[i][2]}.`; recalc(); } }
    Mod.check(); this.redraw(top ? 0 : keep, id);
  },
  redraw(top = 0, id) { if (!this.open) return; const m = document.getElementById('modal'), again = !!m.querySelector('.mod'); this.show(this.html()); if (again) m.querySelector('.mod').style.animation = 'none'; if (id) { [...m.querySelectorAll('[data-id]')].find(e => e.dataset.id === id)?.focus({ preventScroll: true }); m.scrollTop = top; } },
  stop() { clearInterval(this.iv); if (this.sh && !this.sh.over) { this.sh = null; } },
  close() { this.stop(); this.open = false; this.cur = null; this.msg = ''; this.sh = null; },
  bind(show) {
    this.show = show; addEventListener('input', e => { const t = e.target, k = t.dataset?.m; if (k === 'name') this.d.name = t.value; if (k === 'offer') { const l = S.leads.find(l => l.id === +t.dataset.id); this.offer[l.id].p = +t.value; document.getElementById('ot' + l.id).textContent = this.offerText(l, this.offer[l.id]); } });
    addEventListener('keydown', e => { if (this.open && this.cur === 'shift' && this.sh && !this.sh.over && /^[1-4]$/.test(e.key)) { e.preventDefault(); this.act('pick|' + this.sh.tray[+e.key - 1]); } });
  }
};
