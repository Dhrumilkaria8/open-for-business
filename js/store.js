// Saves and records. Every business has its own slot, so starting a new one never replaces another.
// Each slot is kept in the player's own browser.
const Store = {
  P: 'ofb-game-', GONE: 'ofb-gone', games: {}, at: {}, base: 0, live: false, cloud: 'checking', localOK: true, col: null, busy: false, again: false, onchange() {},
  init() {
    try {
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(this.P)) { const r = this.read(localStorage.getItem(k)); if (r) this.games[r.gid] = r; } }
      const old = JSON.parse(localStorage.getItem(SAVE) || 'null'); // the single slot used before
      if (old && old.v === 1) { old.gid ||= this.id(); if (!this.games[old.gid]) { this.games[old.gid] = this.rec(old); this.write(old.gid); } if (this.localOK) localStorage.removeItem(SAVE); }
    } catch (e) { this.localOK = false; }
    this.connect();
  },
  id: () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  read(t) { try { const r = typeof t === 'string' ? JSON.parse(t) : t; return r && typeof r.gid === 'string' && /^g[a-z0-9]+$/.test(r.gid) && TYPES[r.type] ? r : null; } catch (e) { return null; } },
  rec: s => ({ gid: s.gid, name: s.name, type: s.type, color: s.color, day: s.day, stage: s.stage, cash: Math.round(s.cash), total: Math.round(s.total), served: s.stats.served, copy: !!s.copy, over: !!s.over, ru: RUPEE, chal: s.chal || null, at: Date.now(), hist: s.hist || Store.past(s), json: s.over ? '' : JSON.stringify({ ...s, hist: undefined }) }),
  past: s => (s.books || []).map(b => [b.day, Math.round(b.revT), Math.round(b.profit), Math.round(b.cash), b.served]), // [day, income, profit, cash, orders]
  write(gid) { try { localStorage.setItem(this.P + gid, JSON.stringify(this.games[gid])); this.localOK = true; } catch (e) { this.localOK = false; } },
  list() { return Object.values(this.games).sort((a, b) => b.at - a.at); },
  open(gid) { const r = this.games[gid]; if (!r || !r.json) return null; try { const s = JSON.parse(r.json); s.hist = r.hist.map(h => h.slice()); this.base = r.at; return s; } catch (e) { return null; } },
  keep() { if (!this.live || !S?.gid) return; this.games[S.gid] = this.rec(S); this.write(S.gid); },
  copy() { this.keep(); const r = JSON.parse(JSON.stringify(this.games[S.gid])), s = JSON.parse(r.json); s.gid = this.id(); s.copy = true; r.gid = s.gid; r.copy = true; r.json = JSON.stringify(s); r.at = Date.now(); this.games[r.gid] = r; this.write(r.gid); return this.sync(); },
  gone() { try { return JSON.parse(localStorage.getItem(this.GONE) || '[]'); } catch (e) { return []; } },
  async remove(gid) {
    delete this.games[gid]; delete this.at[gid]; try { localStorage.removeItem(this.P + gid); localStorage.setItem(this.GONE, JSON.stringify([...this.gone(), gid].slice(-50))); } catch (e) {}
    if (this.col) try { await this.col.doc(gid).delete(); } catch (e) { /* the list above stops it coming back here */ }
  },
  connect() { this.cloud = 'off'; this.onchange(); }, // games are kept in the player's browser
  async sync() { this.onchange(); return this.localOK; },
  status() {
    return this.localOK ? 'Your games are saved in this browser, on this device. Save a backup file in Games and records to keep them safe or move them.' : 'This browser is not letting the game save. Private windows often block saving.';
  }
};

const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : m < 1440 ? `${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? '' : 's'} ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
const Records = {
  ask: null, note: '',
  html() {
    const cash = (r, v) => money(+v * (+r.ru || 10) / RUPEE), all = Store.list(), real = all.filter(r => !r.copy), days = real.flatMap(r => r.hist.map(h => ({ n: r.name, d: h[0], inc: h[1], p: h[2] * (+r.ru || 10) / RUPEE, c: h[3] * (+r.ru || 10) / RUPEE, o: h[4] }))), top = (l, k) => l.reduce((a, b) => !a || b[k] > a[k] ? b : a, null);
    const p = top(days, 'p'), o = top(days, 'o'), l = top(real, 'day'), c = top(days, 'c'), box = (t, v, w) => `<div><span>${t}</span><b>${v}</b><small>${w}</small></div>`, on = d => d ? `${esc2(d.n)}, day ${d.d}` : 'Not yet';
    const row = r => `<section class="rec"><div class="todo"><p><b>${esc2(r.name)}</b><br><span class="note">${r.over ? 'Closed down' : STAGES[(r.stage || 1) - 1]?.name}, day ${+r.day}. ${TYPES[r.type].name}${r.copy ? ', saved copy' : ''}.<br>${CHAL[r.chal?.k] ? `Challenge: ${CHAL[r.chal.k].n}${r.chal.end ? r.chal.end.win ? `, won with ${+r.chal.end.pts} points` : ', not reached' : ''}. ` : ''}Cash ${cash(r, r.cash)}, total sales ${cash(r, r.total)}. Played ${ago(r.at)}.</span></p>
      ${this.ask === r.gid ? `<span class="acts"><b>Delete for good?</b><button class="btn no" data-a="recdel" data-id="${r.gid}">Delete</button><button class="btn alt" data-a="recask" data-id="">Keep</button></span>` : `<span class="acts">${S?.gid === r.gid && Store.live ? '<b class="good">Playing now</b>' : `${r.json ? `<button class="btn" data-a="recplay" data-id="${r.gid}">Play</button>` : ''}<button class="btn alt" data-a="recask" data-id="${r.gid}" aria-label="Delete ${esc2(r.name)}">Delete</button>`}</span>`}</div>
      ${r.hist.length ? `<details data-g="${r.gid}"><summary>Day by day, ${r.hist.length} day${r.hist.length === 1 ? '' : 's'}</summary><div class="scroll tall"><table><thead><tr><th>Day</th><th>Income</th><th>Profit</th><th>Cash</th><th>Orders</th></tr></thead><tbody>${r.hist.slice().reverse().map(h => `<tr><td>${+h[0]}</td><td>${cash(r, h[1])}</td><td class="${h[2] < 0 ? 'bad' : ''}">${cash(r, h[2])}</td><td>${cash(r, h[3])}</td><td>${(+h[4]).toLocaleString('en-IN')}</td></tr>`).join('')}</tbody></table></div></details>` : ''}</section>`;
    return `<div class="card dash" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt" tabindex="-1">Games and records</h2><button class="ic" data-a="mclose" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div><p class="tip" role="status" style="margin-top:0">${this.note || Store.status()}</p>
      ${all.length ? `<div class="kpis">${box('Best day', p ? money(p.p) : '–', on(p))}${box('Most orders in a day', o ? o.o.toLocaleString('en-IN') : '–', on(o))}${box('Most cash', c ? money(c.c) : '–', on(c))}${box('Longest run', l ? `${l.day} day${l.day === 1 ? '' : 's'}` : '–', l ? esc2(l.name) : 'Not yet')}</div><h3>Your businesses</h3>${all.map(row).join('')}` : '<p class="hl">No businesses yet</p><p class="hs">Open one and it will be saved here by itself.</p>'}${Backup.html()}</div></div>`;
  }
};
