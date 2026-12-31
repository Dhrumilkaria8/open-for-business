// The floor plan: a top-down map of the land for arranging every department at once.
// It works on a draft copy. Nothing in the game changes until the layout is saved.
const SHORT = { shop: 'Counter', make: 'Making', mkt: 'Marketing', fin: 'Finance', store: 'Stock', brk: 'Break', garden: 'Yard', ppl: 'People', lab: 'Product', lounge: 'Lounge', meet: 'Meeting' };
// Where each kind of room would ideally sit: across from the entrance (-1 left, 1 right) and depth (0 street, 1 back).
const ZONES = { shop: [0, .22], lounge: [-.55, .15], make: [.6, .3], store: [.95, .35], lab: [.6, .75], mkt: [-.6, .5], fin: [-.6, .95], ppl: [0, .95], meet: [0, .65], brk: [.95, .95], garden: [-.95, .1] };
const Floor = {
  rooms: [], undo: [], sel: null, turn: 0, warn: false, msg: '', drag: null, onsave() {}, onclose() {},
  start(id) { this.rooms = S.rooms.map(r => ({ id: r.id, k: r.k, x: r.x, z: r.z, lv: r.lv })); this.undo = []; this.sel = id || null; this.turn = 0; this.warn = false; this.msg = ''; this.drag = null; this.nid = -2; },
  cost() { return this.rooms.filter(r => r.id < 0).reduce((a, r) => a + ROOMS[r.k].cost, 0); },
  changed() { return this.rooms.length !== S.rooms.length || this.rooms.some(r => { const o = S.rooms.find(o => o.id === r.id); return !o || o.x !== r.x || o.z !== r.z; }); },
  snap() { this.undo.push(this.rooms.map(r => ({ ...r }))); if (this.undo.length > 60) this.undo.shift(); this.warn = false; this.msg = ''; },
  clampTo(r, x, z) { const L = lot(), d = ROOMS[r.k]; r.x = clamp(x, L.x0, L.x1 + 1 - d.w); r.z = clamp(z, L.z0, GD - d.d); },
  // Places every room near its zone, leaving a walkway between rooms when there is space. Null when they cannot all fit.
  auto(list, turn = 0) {
    const L = lot(), W0 = L.x1 - L.x0 + 1, cx = 15, half = W0 / 2, side = turn % 2 ? -1 : 1, back = GD - L.z0, order = Object.keys(ZONES), todo = [...list].sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));
    for (const gap of turn % 4 > 1 ? [2, 1, 0] : [1, 0]) {
      const done = [];
      for (const r of todo) {
        const d = ROOMS[r.k], [u, v] = ZONES[r.k], tx = cx + u * side * (half - d.w / 2), tz = GD - 1 - v * (back - 1), c = [];
        for (let z = L.z0; z + d.d <= GD; z++) for (let x = L.x0; x + d.w - 1 <= L.x1; x++) {
          if (done.some(o => x < o.x + ROOMS[o.k].w + gap && o.x < x + d.w + gap && z < o.z + ROOMS[o.k].d + gap && o.z < z + d.d + gap)) continue;
          if (z + d.d > GD - 1 && x <= 16 && x + d.w > 14) continue;
          const line = done.some(o => o.z === z || o.z + ROOMS[o.k].d === z + d.d) ? 1.6 : 0, col = done.some(o => o.x === x || o.x + ROOMS[o.k].w === x + d.w) ? 1.2 : 0;
          c.push([Math.abs(x + d.w / 2 - tx) + Math.abs(z + d.d / 2 - tz) * 1.3 - line - col, x, z]);
        }
        c.sort((a, b) => a[0] - b[0]); const hit = c.slice(0, 160).find(([, x, z]) => !W.check([...done, { ...r, x, z }]).size); if (!hit) break; done.push({ ...r, x: hit[1], z: hit[2] });
      }
      if (done.length === list.length) return list.map(r => done.find(o => o.id === r.id));
    }
    return null;
  },
  html() {
    return `<div class="card dash floor" role="dialog" aria-modal="true" aria-labelledby="mt"><header style="background:var(--brand)"><h2 id="mt" tabindex="-1">Floor plan</h2><button class="ic" data-f="close" aria-label="Close floor plan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div>
      <div class="flg"><div class="fmap" id="fmap"></div><div class="fside"><div id="fsel"></div><div class="btns"><button class="btn" data-f="auto">Arrange for me</button><button class="btn alt" data-f="undo">Undo</button></div>
      <label class="f2" for="fadd">Add a room</label><div class="fadd"><select id="fadd">${Object.entries(ROOMS).filter(([, d]) => d.stage <= S.stage).map(([k, d]) => `<option value="${k}">${roomName(k, S.type)}, ${money(d.cost)}</option>`).join('')}</select><button class="btn alt" data-f="add">Add</button></div></div></div>
      <div class="ffoot"><p id="fmsg" role="status"></p><div class="btns"><button class="btn alt" data-f="reset">Start over</button><button class="btn" data-f="save" id="fsave">Save layout</button></div></div></div></div>`;
  },
  mount() {
    const card = document.querySelector('.floor'), map = document.getElementById('fmap');
    card.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) this.act(b.dataset.f, b.dataset.id); });
    map.addEventListener('pointerdown', e => { const g = e.target.closest('[data-room]'); if (!g || e.button) { if (!g && !e.button && e.pointerType === 'mouse') { this.sel = null; this.draw(); } return; } e.preventDefault(); const r = this.rooms.find(r => r.id === +g.dataset.room); this.sel = r.id; this.drag = { r, px: e.clientX, py: e.clientY, x: r.x, z: r.z, id: e.pointerId, moved: false }; map.setPointerCapture(e.pointerId); this.draw(); this.focus(); });
    map.addEventListener('pointermove', e => { const d = this.drag; if (!d || d.id !== e.pointerId) return; const x = d.x + Math.round((e.clientX - d.px) / this.cell), z = d.z + Math.round((e.clientY - d.py) / this.cell); if (!d.moved) { if (x === d.x && z === d.z) return; this.snap(); d.r = this.rooms.find(r => r.id === d.r.id); d.moved = true; } const ox = d.r.x, oz = d.r.z; this.clampTo(d.r, x, z); if (d.r.x !== ox || d.r.z !== oz) this.draw(); });
    for (const n of ['pointerup', 'pointercancel']) map.addEventListener(n, () => { if (this.drag) { this.drag = null; this.draw(); this.focus(); } });
    map.addEventListener('touchstart', e => { if (e.target.closest('[data-room]')) e.preventDefault(); }, { passive: false });
    map.addEventListener('keydown', e => { const g = e.target.closest('[data-room]'), m = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (!g) return; if (m) { e.preventDefault(); e.stopPropagation(); this.sel = +g.dataset.room; this.act(m); this.focus(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.sel = +g.dataset.room; this.draw(); this.focus(); } });
    this.ro?.disconnect(); this.ro = new ResizeObserver(() => { if (map.clientWidth !== this.w) this.draw(); }); this.ro.observe(map); this.draw();
  },
  focus() { document.querySelector(`#fmap [data-room="${this.sel}"]`)?.focus({ preventScroll: true }); },
  act(a) {
    const r = this.rooms.find(r => r.id === this.sel), step = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[a];
    if (step && r) { const { x, z } = r; this.snap(); this.clampTo(r, x + step[0], z + step[1]); if (r.x === x && r.z === z) this.undo.pop(); }
    if (a === 'undo' && this.undo.length) { this.rooms = this.undo.pop(); this.msg = ''; if (!this.rooms.some(r => r.id === this.sel)) this.sel = null; }
    if (a === 'reset') { this.snap(); this.rooms = S.rooms.map(r => ({ id: r.id, k: r.k, x: r.x, z: r.z, lv: r.lv })); this.sel = null; this.msg = 'Back to your saved layout.'; }
    if (a === 'auto') { const n = this.auto(this.rooms, this.turn); if (n) { this.snap(); this.rooms = n; this.turn++; this.msg = 'Customers at the front, making and stock together, offices behind. Press again for another version.'; } else this.msg = 'These rooms do not all fit with clear walkways. Remove a new room, or buy more land in Build.'; }
    if (a === 'add') { this.snap(); const k = document.getElementById('fadd').value, L = lot(), d = ROOMS[k], n = { id: this.nid--, k, lv: 1 }, c = []; for (let z = L.z0; z + d.d <= GD; z++) for (let x = L.x0; x + d.w - 1 <= L.x1; x++) c.push([Math.abs(x + d.w / 2 - 15) + Math.abs(z + d.d / 2 - 11), x, z]); c.sort((p, q) => p[0] - q[0]); const was = W.check(this.rooms).size, hit = c.find(([, x, z]) => W.check([...this.rooms, { ...n, x, z }]).size <= was); if (hit) { this.rooms.push({ ...n, x: hit[1], z: hit[2] }); this.sel = n.id; } else { this.undo.pop(); this.msg = 'There is no free space for that room. Try Arrange for me first, or buy more land in Build.'; } }
    if (a === 'remove' && r && r.id < 0) { this.snap(); this.rooms = this.rooms.filter(o => o.id !== r.id); this.sel = null; }
    if (a === 'close') { if (this.changed() && !this.warn) { this.warn = true; this.msg = 'This layout is not saved. Save it, or close again to throw it away.'; } else { this.ro?.disconnect(); return this.onclose(); } }
    if (a === 'save') { if (W.check(this.rooms).size || S.cash < this.cost() || !this.changed()) return; this.ro?.disconnect(); return this.onsave(this.rooms, this.cost()); }
    this.draw();
  },
  draw() {
    const map = document.getElementById('fmap'); if (!map) return; const L = lot(), cols = L.x1 - L.x0 + 1, rows = GD - L.z0; this.w = map.clientWidth; const c = this.cell = Math.max(15, Math.min(34, Math.floor((this.w - 2) / cols))), X = x => (x - L.x0) * c, Z = z => (z - L.z0) * c, bad = W.check(this.rooms), H = rows * c, sel = this.rooms.find(r => r.id === this.sel);
    let s = `<rect width="${cols * c}" height="${H}" fill="#ecd9b8"/>`; for (let i = 1; i < cols; i++) s += `<path d="M${i * c} 0V${H}" stroke="#dcc49c"/>`; for (let i = 1; i < rows; i++) s += `<path d="M0 ${i * c}H${cols * c}" stroke="#dcc49c"/>`;
    s += `<rect y="${H}" width="${cols * c}" height="34" fill="#5b5a6b"/><rect x="${X(14)}" y="${Z(17)}" width="${3 * c}" height="${c}" fill="${S.color}" opacity=".35"/><text x="${X(15.5)}" y="${H + 22}" text-anchor="middle" fill="#fff">Entrance and street</text>`;
    [...this.rooms].sort((a, b) => (a.id === this.sel) - (b.id === this.sel)).forEach(r => { const d = ROOMS[r.k], w = d.w * c, h = d.d * c, on = r.id === this.sel, no = bad.get(r.id), D = DOORS(r), full = roomName(r.k, S.type), long = full.length * 7.6 < w - 8 ? full : SHORT[r.k];
      s += `<g data-room="${r.id}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${esc2(full)}${r.id < 0 ? ', new' : ''}, ${r.x - L.x0 + 1} across, ${r.z - L.z0 + 1} down${no ? `. ${no}` : ''}. Use the arrow keys to move." transform="translate(${X(r.x)} ${Z(r.z)})"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="4" fill="${FLOOR[r.k]}" stroke="${no ? '#c22f3d' : on ? '#2d2140' : d.role ? ROLES[d.role].color : '#8a7f99'}" stroke-width="${no || on ? 3.5 : 2}" ${no ? 'stroke-dasharray="6 4"' : ''}/>${r.k === 'garden' ? '' : `<path d="M${D.n * c + 2} 1H${(D.n + 1) * c - 2}M1 ${D.w * c + 2}V${(D.w + 1) * c - 2}" stroke="#fff" stroke-width="4"/>`}<text x="${w / 2}" y="${h / 2 + (r.id < 0 && h > 50 ? -3 : 5)}" text-anchor="middle">${esc2(long)}</text>${r.id < 0 && h > 50 ? `<text x="${w / 2}" y="${h / 2 + 15}" text-anchor="middle" font-weight="700">New</text>` : ''}</g>`; });
    const left = map.scrollLeft; map.innerHTML = `<svg width="${cols * c}" height="${H + 34}" viewBox="0 0 ${cols * c} ${H + 34}" role="group" aria-label="Your land seen from above">${s}</svg>`; map.scrollLeft = left; map.classList.toggle('dragging', !!this.drag);
    const arrow = (a, n, p) => `<button class="btn alt" data-f="${a}" aria-label="Move ${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg></button>`, hadFocus = document.activeElement?.closest?.('#fsel')?.querySelector(':focus')?.dataset.f;
    document.getElementById('fsel').innerHTML = sel ? `<b class="fn2">${roomName(sel.k, S.type)}</b><p class="note">${sel.id < 0 ? `New, ${money(ROOMS[sel.k].cost)} when you save.` : `Level ${sel.lv}. Moving it is free.`}</p><div class="fpad">${arrow('u', 'back', 'M12 19V5M6 11l6-6 6 6')}${arrow('l', 'left', 'M19 12H5M11 6l-6 6 6 6')}${arrow('d', 'towards the street', 'M12 5v14M6 13l6 6 6-6')}${arrow('r', 'right', 'M5 12h14M13 6l6 6-6 6')}</div>${sel.id < 0 ? '<div class="btns"><button class="btn no" data-f="remove">Remove this room</button></div>' : ''}` : '<b class="fn2">Drag a department to move it</b><p class="note">Or tap one and use the arrows. White gaps on a room are its doors.' + (cols * c > this.w + 2 ? ' Swipe the bare ground sideways to see the rest of your land.' : '') + '</p>';
    if (hadFocus) document.querySelector(`#fsel [data-f="${hadFocus}"]`)?.focus({ preventScroll: true });
    const cost = this.cost(), first = [...bad][0], poor = S.cash < cost, ch = this.changed(), m = document.getElementById('fmsg'); m.className = first || poor ? 'bad' : '';
    m.textContent = first ? `${roomName(this.rooms.find(r => r.id === first[0]).k, S.type)}: ${first[1]}${bad.size > 1 ? ` Fix ${bad.size} rooms marked in red.` : ''}` : poor ? `You need ${money(cost)} for the new rooms and have ${money(S.cash)}.` : this.msg || (ch ? 'Everything fits and every room can be reached.' : 'This is your saved layout.');
    const sv = document.getElementById('fsave'); sv.disabled = !!first || poor || !ch; sv.textContent = cost ? `Build and save for ${money(cost)}` : 'Save layout'; document.querySelector('[data-f=undo]').disabled = !this.undo.length; document.querySelector('[data-f=reset]').disabled = !ch;
  }
};
