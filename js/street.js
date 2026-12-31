// Life around the business: machines that turn, orders stacked at the kerb, the lorry that collects them, passers-by and festivals.
Object.assign(W, {
  sent: 0, sentDay: 0, bursts: [], strolls: [],
  gear(c) { const k = new Kit(); k.ring(.24, .06, c, 0, 0, 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; k.add(new THREE.BoxGeometry(.12, .12, .1), c, Math.cos(a) * .32, Math.sin(a) * .32, 0, 0, 0, a); } k.add(new THREE.BoxGeometry(.42, .05, .05), c, 0, 0, 0); k.add(new THREE.BoxGeometry(.05, .42, .05), c, 0, 0, 0); return k.build(); },
  machines(g) { // one wheel over the back wall for every machine you own, and a press that works on the line
    g.userData.gears = [0, 1, 2].map(i => { const m = this.gear(['#ffb52e', '#5fc9c0', '#e8457c'][i]), l = new Kit(); m.position.set(.9 + i * .85, 1.78, .08); l.ball(.1, '#ff4d4d', 0, 0, 0, true); const lamp = l.build(); lamp.position.set(.9 + i * .85, 2.25, .08); g.add(m, lamp); return { m, lamp }; });
    if (S.type === 'pack') { const k = new Kit(); k.box(.7, .16, .7, '#ffd166', 0, 0, 0); k.cyl(.07, .07, .5, STEEL, 0, .16, 0); const p = k.build(); p.position.set(4.1, 1.7, 2.5); g.add(p); g.userData.press = p; }
  },
  scenery() { // rebuilt with the business
    const y = this.yard = new THREE.Group(); this.biz.add(y); this.pile = [];
    for (let i = 0; i < 24; i++) { const k = new Kit(), s = .46; if (S.type === 'pack') carton(k, 0, 0, 0, s); else { k.box(s, s * .8, s, i % 3 ? '#fff3d6' : S.color, 0, 0, 0); k.box(s * 1.02, .05, s * 1.02, S.color, 0, s * .8, 0); } const m = k.build(), l = i < 12 ? 0 : i < 20 ? 1 : 2, j = l === 0 ? i : l === 1 ? i - 12 : i - 20, n = [6, 4, 2][l]; m.position.set(23.4 + l * .5 + (j % n) * .5, -.03 + l * .37, 19.75 + Math.floor(j / n) * .48); m.visible = false; y.add(m); this.pile.push(m); }
    this.parade = null; if (Biz.season()?.k === 'wed' && !this.calm) { // a wedding procession with a drummer
      const g = this.parade = new THREE.Group(); g.userData.p = ['#e8457c', '#ff9f1c', '#c9184a', '#ffd166', '#7a5bd0', '#e4572e'].map((c, i) => { const a = this.person(newLook(), c, null, i % 2 ? '#fff3d6' : '#7a2f4a'); a.g.removeFromParent(); g.add(a.g); a.g.position.set(-i * .95, 0, (i % 2) * .75); a.g.rotation.y = Math.PI / 2; if (!i) { const k = new Kit(); k.rod(.24, .42, '#c2571a', 0, .8, .34, 0, 1.57); k.cyl(.17, .24, .16, '#ffcb3d', 0, 1.56, 0); a.g.add(k.build()); } return a; });
      g.position.set(-14, 0, 28.1); this.biz.add(g); }
  },
  lorry() { const g = this.car(S.color, true); g.scale.setScalar(1.35); g.position.set(-30, -.12, 20.95); return g; },
  yardStep(dt) {
    if (!this.pile || !S) return; const run = this.speed > 0 && S.phase === 'day' ? dt : 0, made = S.today.served + S.kp.cu; if (this.sentDay !== S.day || made < this.sent) { this.sentDay = S.day; this.sent = 0; }
    const want = clamp(Math.ceil((made - this.sent) / Math.max(1, T().base / 14)), 0, 24), v = this.truck;
    if (!v) { this.pile.forEach((m, i) => m.visible = i < want); if (run && want >= 14 && !this.calm) { const g = this.lorry(); this.scene.add(g); this.truck = { g, n: want, t: 0 }; } return; }
    const p = v.g.position, f = dt * Math.max(.6, Math.min(2, this.speed || .6)); // it pulls up, the boxes hop in, and it drives off
    if (!v.at) { const left = 21.4 - p.x; p.x += clamp(left * 1.8, 0, 9) * f; if (left < .06) { v.at = true; this.sent = made; } }
    else if (v.n > 0) { v.t += f; while (v.t > .13 && v.n > 0) { v.t -= .13; const m = this.pile[--v.n]; if (m) m.visible = false; } v.g.rotation.z = Math.sin(this.t * 22) * .012; if (!v.n) v.g.rotation.z = 0; }
    else { v.v = Math.min(11, (v.v || 0) + f * 7); p.x += (this.busy && p.x < 12 ? 0 : v.v) * f; if (p.x > 60) { wipe(v.g); this.truck = null; } }
  },
  burst() { const n = 46, a = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: pick(['#ffd166', '#ff5d8f', '#7ff0ff', '#a6ff8f', '#ff9f1c']), size: .42, transparent: true, depthWrite: false })); m.userData.own = true; m.frustumCulled = false; const c = this.cam, u = rnd(-9, 9), v = rnd(3, 11); m.position.set(c.x + Math.cos(c.a) * u - Math.sin(c.a) * v, rnd(4.5, 7.5), c.z - Math.sin(c.a) * u - Math.cos(c.a) * v); const dir = [...Array(n)].map(() => new THREE.Vector3().randomDirection().multiplyScalar(rnd(2.6, 4.4))); this.scene.add(m); this.bursts.push({ m, a, dir, t: 0 }); },
  festival(dt) {
    const eve = S && (S.phase === 'night' || S.min > 990);
    if (eve && !this.calm && Biz.season(S.day)?.k === 'lamp' && this.bursts.length < 4 && Math.random() < dt * 1.5) this.burst();
    this.bursts = this.bursts.filter(b => { b.t += dt; if (b.t > 1.7) { wipe(b.m); return false; } const r = 1 - Math.pow(1 - Math.min(1, b.t / 1.2), 3); b.dir.forEach((d, i) => { b.a[i * 3] = d.x * r; b.a[i * 3 + 1] = d.y * r - b.t * b.t * .9; b.a[i * 3 + 2] = d.z * r; }); b.m.geometry.attributes.position.needsUpdate = true; b.m.material.opacity = clamp(1.7 - b.t, 0, 1); return true; });
    const p = this.parade; if (p) { p.position.x += dt * 1.1; if (p.position.x > 52) p.position.x = -14; p.userData.p.forEach((a, i) => { const s = Math.sin(this.t * 8 + i); a.g.position.y = Math.abs(s) * .13; a.legs[0].rotation.x = s * .5; a.legs[1].rotation.x = -s * .5; a.arms.forEach((m, j) => { m.rotation.x = i ? 0 : -1.1 + (j ? s : -s) * .5; m.rotation.z = i ? (j ? 1 : -1) * (2.3 + s * .45) : 0; }); a.g.rotation.y = Math.PI / 2 + (i ? Math.sin(this.t * 2.4 + i) * .5 : 0); }); }
  },
  stroll(dt) { // people out for a walk on the far pavement
    if (this.calm) return; if (!this.strolls.length) for (let i = 0; i < 4; i++) { const a = this.person(newLook(), ['#5fc9c0', '#e98f8f', '#ffd166', '#8ea6ea'][i], null); a.pace = .42 + i * .07; a.g.position.set(-8 + i * 13, 0, 28.7 + (i % 2) * .4); this.strolls.push(a); }
    this.strolls.forEach((a, i) => { if (!a.path?.length) a.path = [[a.g.position.x > 20 ? -24 : 56, 28.7 + (i % 2) * .4]]; this.move(a, dt); a.g.visible = !(S?.weather === 'rain' && S.phase === 'day'); });
  },
  liveStep(dt) {
    const run = S && this.speed > 0 && S.phase === 'day';
    if (S) this.rooms.forEach(g => { const u = g.userData; if (u.press) u.press.position.y = 1.56 + (run ? Math.abs(Math.sin(this.t * 2.6)) * .3 : .3); u.gears?.forEach(({ m, lamp }, i) => { const o = S.mach?.[i]; m.visible = !!o; lamp.visible = !!o?.down && this.t % 1 < .6; if (o && !o.down && run) m.rotation.z += dt * (i % 2 ? -1.6 : 1.6); }); });
    this.yardStep(dt); this.festival(dt); this.stroll(dt);
  }
});
