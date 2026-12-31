// The business dashboard: how the company is doing, drawn from S.books (one record per closed day).
const compact = n => { const v = Math.abs(n * RUPEE), s = n < 0 ? '−₹' : '₹', f = (x, u) => s + (x < 10 ? +x.toFixed(1) : Math.round(x)) + u; return v >= 1e7 ? f(v / 1e7, ' Cr') : v >= 1e5 ? f(v / 1e5, ' L') : v >= 1e3 ? f(v / 1e3, 'K') : s + Math.round(v); };
const costsOf = b => sum(b.exp);
// Everything worth fixing, most urgent first: [text, department to open]
function issues(b = S.books[S.books.length - 1]) {
  const l = [], many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, add = (c, t, p) => c && l.push([t, p]), tired = S.staff.find(p => p.energy < 45), low = S.staff.find(p => p.morale < 35);
  add(S.cash < 0, 'You are overdrawn. Borrow, or cut what is losing money.', 'fin');
  add(b?.stockout > 2, `You ran out of ${T().stock} and lost ${many(b?.stockout, 'order')}. Check reordering or add a stockroom.`, 'ops');
  add(b && b.lost > (b.served + b.lost) * .1, `${many(b?.lost, 'customer')} left without being served. Hire for operations, or raise your price a little.`, 'ops');
  add(Object.values(S.mach).some(m => m.down), 'A machine is broken and doing nothing for you. Repair it.', 'biz');
  add(Biz.late().length, `Clients are late paying you ${money(Biz.late().reduce((a, i) => a + i.amt, 0))}. Chase them.`, 'biz');
  add(S.clients.some(c => c.mood < 35), 'A regular client is unhappy and may leave. Deliver their full order.', 'biz');
  add(tired, `${tired?.first} ${tired?.first === 'You' ? 'are' : 'is'} very tired. A day off or a break room would help.`, 'team');
  add(low, `${low?.first} ${low?.first === 'You' ? 'are' : 'is'} unhappy and may leave. Praise, a raise or time off would help.`, 'team');
  add(S.staff.some(p => !S.seat[p.id] && !p.venture), 'Someone has no desk and is working at half speed. Build a room for their department.', 'build');
  add(S.contracts.some(c => c.due <= S.day + 1 && c.left > c.n * .5), 'A contract is due soon and less than half done. Add people or slow new orders.', 'ops');
  add(S.ventures.some(v => !v.mgr), 'One of your other businesses has no manager and is losing money.', 'grow');
  add(S.loan && S.cash > S.loan * 2, 'You have enough cash to repay your loan and stop paying interest.', 'fin');
  add(capacity() > totalDemand() * 1.5 && b?.day > 1, 'Your team has time to spare. A campaign would bring in more customers.', 'mkt');
  add(Big.load() > Big.cap(), 'You have more branches than you can manage. Improve your head office.', 'grow:sup');
  add(S.stage >= 3 && !Big.branches() && S.cash > 12000, 'You are ready for another city. Open your first branch in Growth.', 'grow:net');
  add(S.pow.lab > 0 && S.project === null && !S.big.prog && S.done.length >= 5 && S.big.done.length < Object.values(PROGS).filter(p => p[3] <= S.stage).length, 'Your lab has nothing to do. Start some research.', 'lab:res');
  add(S.stage > 1 && S.project === null && !S.big.prog && S.done.length < 5, 'Nothing is in development. Start a project in Product.', 'lab');
  add(S.strat === 'even' && b?.day > 2, 'You have no strategy yet. Pick how you want to compete. The first choice is free.', 'biz');
  add(S.price < fair() * .9, 'Customers would accept a higher price. You can change it in Finance.', 'fin');
  return l;
}
const Dash = {
  days: 7,
  rows() { return S.books.slice(-this.days); },
  chart() { return S.books.slice(-Math.max(7, this.days)); }, // one day alone makes no chart
  headline(r) {
    if (S.cash < 0) return ['You are out of cash', 'bad'];
    if (!r.length) return ['Your first day is under way', ''];
    const avg = r.reduce((a, b) => a + b.profit, 0) / r.length; if (this.days === 1) return [`You ${avg < 0 ? 'lost' : 'made'} ${money(Math.abs(avg))} on day ${r[0].day}`, avg < 0 ? 'bad' : 'good']; if (avg < 0) return [`You lost ${money(-avg * r.length)} in ${r.length} day${r.length === 1 ? '' : 's'}`, 'bad'];
    return [`You made ${money(avg * r.length)} in ${r.length} day${r.length === 1 ? '' : 's'}`, 'good'];
  },
  sub(r) {
    if (!r.length) return `${money(sum(S.led.rev) - (S.led.rev.funding || 0))} earned so far today. Charts fill in as you close each day.`;
    const avg = r.reduce((a, b) => a + b.profit, 0) / r.length, span = r.length === 1 ? 'your latest closed day' : `the last ${r.length} closed days`;
    if (S.cash < 0) return 'Wages and rent still have to be paid tonight.';
    if (this.days === 1) { const a = S.books.slice(-30), m = a.reduce((x, b) => x + b.profit, 0) / a.length; return a.length < 2 ? 'Your first closed day.' : `Your average over the last ${a.length} closed days is a ${m < 0 ? 'loss' : 'profit'} of ${money(Math.abs(m))} a day.`; }
    if (avg < 0) return `A loss of ${money(-avg)} a day over ${span}. At this rate your cash lasts about ${Math.max(1, Math.floor(S.cash / -avg))} more days.`;
    const h = Math.floor(r.length / 2), m = a => a.reduce((x, b) => x + b.profit, 0) / a.length; if (h < 2) return `${money(avg)} a day over ${r.length === 1 ? 'your first closed day' : span}.`;
    const d = m(r.slice(-h)) - m(r.slice(0, h)); return `${money(avg)} a day over ${span}. Profit is ${Math.abs(d) < avg * .1 ? 'holding steady' : d > 0 ? 'rising' : 'falling'}.`;
  },
  depts() {
    const cap = capacity(), dem = Math.max(1, totalDemand()), team = S.staff, avg = k => team.reduce((a, p) => a + p[k], 0) / team.length, r = this.rows(), rev = r.reduce((a, b) => a + b.revT, 0), margin = rev ? r.reduce((a, b) => a + b.profit, 0) / rev : null;
    const st = (v, good, ok) => v >= good ? ['Good', 'good'] : v >= ok ? ['Watch', 'warn'] : ['Fix now', 'bad'], n = k => team.filter(p => p.role === k && !p.venture).length;
    return [
      ['Operations', 'ops', `Can serve ${Math.round(cap)} of ${Math.round(dem)} expected orders`, cap / dem * 100, st(cap / dem, 1, .8), n('ops')],
      ['Marketing', 'mkt', `Known by ${Math.round(S.aw)}% of the town`, S.aw, st(S.aw, 50, 25), n('mkt')],
      ['Finance', 'fin', margin === null ? 'No closed days yet' : margin >= 0 ? `Keeps ${Math.round(margin * 100)}% of income as profit` : `Spends ${Math.round((1 - margin) * 100)}% of what it earns`, margin === null ? 0 : margin * 100, margin === null ? ['Waiting', ''] : st(margin, .15, 0), n('fin')],
      ['People', 'team', `Morale ${Math.round(avg('morale'))}, energy ${Math.round(avg('energy'))} out of 100`, Math.min(avg('morale'), avg('energy')), st(Math.min(avg('morale'), avg('energy')), 55, 38), n('ppl')],
      ['Product', 'lab', `${S.done.length} of 5 new products launched`, S.done.length * 20, S.done.length >= 5 || S.project !== null ? ['Good', 'good'] : S.stage < 2 ? ['Later', ''] : ['Watch', 'warn'], n('lab')]
    ];
  },
  bars(obj, color, empty) {
    const e = Object.entries(obj).filter(x => x[1] > .5).sort((a, b) => b[1] - a[1]), top = e.length > 6 ? [...e.slice(0, 5), ['everything else', e.slice(5).reduce((a, x) => a + x[1], 0)]] : e, mx = Math.max(1, ...top.map(x => x[1]));
    return top.length ? top.map(([k, v]) => `<div class="hb"><span>${k === 'other' ? 'Repairs and one-offs' : k[0].toUpperCase() + k.slice(1)}</span><i><u style="width:${v / mx * 100}%;background:${color}"></u></i><b>${money(v)}</b></div>`).join('') : `<p class="note">${empty}</p>`;
  },
  html() {
    const r = this.rows(), l = r[r.length - 1], [t, tone] = this.headline(r), add = side => { const o = {}; (r.length ? r : [S.led]).forEach(b => Object.entries(b[side]).forEach(([k, v]) => { if (k !== 'funding') o[k] = (o[k] || 0) + v; })); return o; };
    const span = !r.length ? 'today' : r.length === 1 ? 'last closed day' : `last ${r.length} days`, prev = S.books[S.books.length - 2], dl = (a, b, f) => b === undefined ? '' : `<small>${Math.round(a - b) === 0 ? 'Same as the day before' : `${a > b ? 'Up' : 'Down'} ${f(Math.abs(a - b))} on the day before`}</small>`, is = issues().slice(0, 3);
    const inv = (r.length ? r : [S.led]).reduce((a, b) => a + b.invest, 0), served = r.reduce((a, b) => a + b.served, 0), lost = r.reduce((a, b) => a + b.lost, 0);
    const many = r.length > 1, tot = f => r.reduce((a, b) => a + f(b), 0), box = (t, f) => `<div><span>${t}, ${r.length} days total</span><b>${money(tot(f))}</b><small>${money(tot(f) / r.length)} a day</small></div>`;
    return `<div class="card dash" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt" tabindex="-1">Dashboard</h2><div class="seg rng" role="group" aria-label="Period">${[[1, 'Last<span class="lg"> day</span>'], [7, '7<span class="lg"> days</span>'], [30, '30 days']].map(([d, n]) => `<button data-a="dashrange" data-id="${d}" aria-pressed="${this.days === d}">${n}</button>`).join('')}</div><button class="ic" data-a="mclose" aria-label="Close dashboard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div>
      <p class="hl ${tone}">${t}</p><p class="hs">${this.sub(r)}</p>
      <div class="kpis ${many ? 'five' : ''}"><div><span>Cash in the bank</span><b>${money(S.cash)}</b><small>${S.loan ? `You owe ${money(S.loan)}` : 'No loans'}</small></div>
        ${many ? box('Income', b => b.revT) + box('Costs', costsOf) + box('Profit', b => b.profit) : `<div><span>${l ? `Income on day ${l.day}` : 'Income today'}</span><b>${money(l ? l.revT : sum(S.led.rev) - (S.led.rev.funding || 0))}</b>${l ? dl(l.revT, prev?.revT, money) : ''}</div>
        <div><span>${l ? `Profit on day ${l.day}` : 'Costs so far today'}</span><b>${money(l ? l.profit : sum(S.led.exp))}</b>${l ? dl(l.profit, prev?.profit, money) : '<small>Wages and rent are paid tonight</small>'}</div>`}
        <div><span>Reputation</span><b>${Math.round(S.rep)}<em> of 100</em></b>${l ? dl(l.rep, prev?.rep, x => Math.round(x)) : ''}</div></div>
      <div class="two"><section><h3>Income and costs by day</h3>${r.length ? `<p class="key"><i style="background:#257de0"></i>Income<i style="background:#f47230"></i>Costs</p><div class="plot" id="d-lines" tabindex="0" role="img" aria-label="Income and costs by day. The table below lists every value."></div>` : '<p class="blank">Close your first day to start this chart.</p>'}</section>
        <section><h3>Profit by day</h3>${r.length ? '<p class="key">Above the line is profit, below is a loss</p><div class="plot" id="d-profit" tabindex="0" role="img" aria-label="Profit by day. The table below lists every value."></div>' : '<p class="blank">Your profit or loss appears here each evening.</p>'}</section></div>
      <h3>Departments</h3><p class="note">Open one for every KPI behind it.</p><div class="deps">${this.depts().map(([n, k, d, v, [s, c], c2]) => `<button data-a="kpi" data-id="${k === 'team' ? 'ppl' : k}"><b>${n}</b><em class="st ${c}">${s}</em><span>${d}</span><i class="bar"><u style="width:${clamp(v, 0, 100)}%"></u></i><small>${c2 ? `${c2} ${c2 === 1 ? 'person' : 'people'}` : 'Nobody assigned'}</small></button>`).join('')}</div>
      ${Prod.best(Prod.rows(this.days)).length ? `<h3>Best sellers</h3><div class="psts">${Prod.strip(Prod.rows(this.days))}</div><div class="btns">${Prod.b('go', 'Products and sales', 'alt')}</div>` : ''}
      <h3>What to do next</h3>${is.length ? is.map(([x, k]) => `<div class="todo"><p>${esc2(x)}</p><button class="btn alt" data-a="dashgo" data-id="${k}">Open ${({ build: 'Build', team: 'Team', ops: 'Operations', mkt: 'Marketing', fin: 'Finance', lab: 'Product', grow: 'Growth', biz: 'business plan' })[k.split(':')[0]]}</button></div>`).join('') : '<p class="note">Nothing urgent. A good time to build something new.</p>'}
      <div class="two"><section><h3>Where money comes from, ${span}</h3>${this.bars(add('rev'), '#257de0', 'No income yet.')}</section><section><h3>Where money goes, ${span}</h3>${this.bars(add('exp'), '#f47230', 'No costs yet.')}${inv ? `<p class="note">You also put ${money(inv)} into rooms, land and setups. That is not counted as a daily cost.</p>` : ''}</section></div>
      ${r.length ? `<h3>Customers, ${span}</h3><p>${served.toLocaleString('en-IN')} orders served and ${lost.toLocaleString('en-IN')} lost${served + lost ? `. You served ${Math.round(served / (served + lost) * 100)}% of everyone who came.` : '.'}</p>
      <details><summary>Day-by-day table</summary><div class="scroll"><table><thead><tr><th>Day</th><th>Income</th><th>Costs</th><th>Profit</th><th>Served</th><th>Lost</th><th>Cash</th></tr></thead><tbody>${r.slice().reverse().map(b => `<tr><td>${b.day}</td><td>${money(b.revT)}</td><td>${money(costsOf(b))}</td><td>${money(b.profit)}</td><td>${b.served}</td><td>${b.lost}</td><td>${money(b.cash)}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
    </div></div>`;
  },
  mount() { this.ro?.disconnect(); this.ro = new ResizeObserver(() => { this.plot('d-lines', false); this.plot('d-profit', true); }); ['d-lines', 'd-profit'].forEach(id => { const e = document.getElementById(id); if (e) this.ro.observe(e); }); },
  plot(id, isProfit) {
    const el = document.getElementById(id), r = this.chart(); if (!el || !r.length) return; const w = el.clientWidth, h = 200, L = 52, R = 10, Tp = 10, B = 24; if (!w || el.dataset.w === String(w)) return; el.dataset.w = w;
    const vals = isProfit ? r.map(b => b.profit) : r.flatMap(b => [b.revT, costsOf(b)]), hi = Math.max(0, ...vals), lo = Math.min(0, ...vals), raw = (hi - lo || 1) * RUPEE / 3, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].find(m => m * p >= raw) * p / RUPEE, top = Math.ceil(hi / step - 1e-9) * step || step, bot = Math.floor(lo / step + 1e-9) * step;
    const band = (w - L - R) / r.length, x = i => L + band * (i + .5), y = v => Tp + (top - v) / (top - bot) * (h - Tp - B), every = Math.ceil(r.length / Math.max(3, Math.floor((w - L) / 44))); let s = '';
    for (let v = bot; v <= top + step / 2; v += step) s += `<line x1="${L}" x2="${w - R}" y1="${y(v)}" y2="${y(v)}" stroke="${Math.abs(v) < step / 2 ? '#2d2140' : '#e2d9ea'}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${Math.abs(v) < step / 2 ? '₹0' : compact(v)}</text>`;
    r.forEach((b, i) => { if ((r.length - 1 - i) % every === 0) s += `<text x="${x(i)}" y="${h - 5}" text-anchor="middle">${every > 1 || r.length > 8 || w < 340 ? b.day : 'Day ' + b.day}</text>`; });
    if (isProfit) r.forEach((b, i) => { const bw = Math.min(24, Math.max(2, band - 4)), y0 = y(0), y1 = y(b.profit), q = Math.min(4, Math.abs(y1 - y0), bw / 2), d = y1 < y0 ? 1 : -1; s += `<path d="M${x(i) - bw / 2} ${y0}V${y1 + q * d}q0 ${-q * d} ${q} ${-q * d}h${bw - 2 * q}q${q} 0 ${q} ${q * d}V${y0}z" fill="${b.profit < 0 ? '#c22f3d' : '#16967f'}"/>`; });
    else [['#f47230', costsOf], ['#257de0', b => b.revT]].forEach(([c, f]) => { s += `<path d="M${r.map((b, i) => `${x(i)} ${y(f(b))}`).join('L')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(r.length - 1)}" cy="${y(f(r[r.length - 1]))}" r="5" fill="${c}" stroke="#fff" stroke-width="2"/>`; });
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}<line class="ch" y1="${Tp}" y2="${h - B}" stroke="#6a5d7c" visibility="hidden"/></svg><div class="tt" hidden></div>`;
    const tt = el.querySelector('.tt'), ch = el.querySelector('.ch'); let cur = r.length - 1;
    const at = i => { cur = clamp(i, 0, r.length - 1); const b = r[cur]; ch.setAttribute('x1', x(cur)); ch.setAttribute('x2', x(cur)); ch.setAttribute('visibility', 'visible'); tt.innerHTML = `<b>Day ${b.day}</b>${isProfit ? `${b.profit < 0 ? 'Loss' : 'Profit'} ${money(Math.abs(b.profit))}` : `<span><i style="background:#257de0"></i>Income ${money(b.revT)}</span><span><i style="background:#f47230"></i>Costs ${money(costsOf(b))}</span>`}`; tt.hidden = false; tt.style.left = clamp(x(cur) + (x(cur) > w / 2 ? -tt.offsetWidth - 10 : 10), 0, w - tt.offsetWidth) + 'px'; }, off = () => { tt.hidden = true; ch.setAttribute('visibility', 'hidden'); };
    el.onpointermove = el.onpointerdown = e => at(Math.floor((e.clientX - el.getBoundingClientRect().left - L) / band)); el.onpointerleave = e => { if (e.pointerType === 'mouse') off(); }; el.onfocus = () => at(cur); el.onblur = off;
    el.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); at(cur + d); } };
  }
};
const esc2 = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
