// Draws the business in 3D with three.js. Reads S, listens to the bus, never changes the simulation.
// Grid cells are 1 unit. Cell (x, z) has its centre at (x + .5, z + .5). The street runs along z = 17 and beyond.
class Kit { // collects coloured primitives into one mesh, so each room is a single draw call
  constructor() { this.solid = [[], [], []]; this.lit = [[], [], []]; }
  add(geo, color, x, y, z, rx = 0, ry = 0, rz = 0, lit = false) {
    const g = geo.index ? geo.toNonIndexed() : geo, m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    g.applyMatrix4(m); const c = new THREE.Color(color), t = lit ? this.lit : this.solid, p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { t[0].push(p[i]); t[1].push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) t[2].push(c.r, c.g, c.b);
    g.dispose(); return this;
  }
  box(w, h, d, c, x, y, z, ry = 0, lit) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, 0, ry, 0, lit); }
  cyl(a, b, h, c, x, y, z, n = 14, lit) { return this.add(new THREE.CylinderGeometry(a, b, h, n), c, x, y + h / 2, z, 0, 0, 0, lit); }
  ball(r, c, x, y, z, lit) { return this.add(new THREE.SphereGeometry(r, 14, 10), c, x, y, z, 0, 0, 0, lit); }
  rod(r, len, c, x, y, z, rx = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(r, r, len, 12), c, x, y, z, rx, 0, rz); }
  ring(r, t, c, x, y, z, ry = 0) { return this.add(new THREE.TorusGeometry(r, t, 6, 20), c, x, y, z, 0, ry, 0); }
  build() {
    const g = new THREE.Group();
    [[this.solid, W.mat], [this.lit, W.glow]].forEach(([t, mat]) => { if (!t[0].length) return;
      const b = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach((k, i) => b.setAttribute(k, new THREE.Float32BufferAttribute(t[i], 3)));
      const m = new THREE.Mesh(b, mat); m.castShadow = m.receiveShadow = mat === W.mat; g.add(m); });
    return g;
  }
}
const wipe = g => { g.traverse(o => { o.geometry?.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); g.removeFromParent(); };
const WOOD = '#c98f5b', PALE = '#f3ead9', DARK = '#3a2f4a', STEEL = '#aab4c2', LEAF = '#3f9b57', CARD = '#c99a62';

// Furniture. Each returns spots (where staff stand) and blocked cells, in room coordinates.
const plant = (k, x, z, s = 1) => { k.cyl(.2 * s, .15 * s, .32 * s, '#d8694a', x, 0, z); [[0, .62, 0, .28], [.14, .5, .1, .2], [-.13, .52, -.08, .2]].forEach(b => k.ball(b[3] * s, LEAF, x + b[0] * s, b[1] * s, z + b[2] * s)); };
const carton = (k, x, y, z, s = .5, ry = 0) => { k.box(s, s * .8, s, CARD, x, y, z, ry); k.box(s * .16, s * .81, s * 1.01, '#e6cfa4', x, y, z, ry); };
const screen = (k, x, y, z, c) => { k.box(.08, .2, .08, DARK, x, y, z); k.box(.62, .42, .06, DARK, x, y + .16, z); k.box(.54, .34, .02, c, x, y + .2, z - .04, 0, true); };
const PREFAB = {
  shop(k, t, brand) {
    k.box(4.1, .95, .7, brand, 2.9, 0, 2.5); k.box(4.3, .1, .9, PALE, 2.9, .95, 2.5);
    for (const x of [1.5, 3, 4.5]) { k.box(.4, .28, .3, DARK, x + .32, 1.05, 2.42); k.box(.3, .16, .02, '#bff3ff', x + .32, 1.14, 2.26, 0, true); }
    k.box(1.7, 1.5, .5, WOOD, 1.1, 0, .4); k.box(1.7, 1.5, .5, WOOD, 5, 0, .4);
    if (t === 'pack') {
      for (let i = 0; i < 3; i++) for (const x of [.6, 1.15, 1.65, 4.5, 5.05, 5.5]) carton(k, x, .25 + i * .48, .5, .36 + (i % 2) * .05);
      carton(k, 1.05, 1.05, 2.5, .34, .3); k.box(.5, .06, .36, brand, 3.95, 1.05, 2.55, .2); carton(k, 5.5, 0, 3.4, .6, .2); carton(k, 5.5, .48, 3.4, .42, .6);
    } else if (t === 'cafe') {
      k.box(.8, .6, .45, STEEL, 1.1, 1.5, .4); k.box(.5, .1, .1, DARK, 1.1, 1.65, .68); for (let i = 0; i < 4; i++) k.cyl(.09, .07, .16, '#fff', 4.5 + i * .3, 1.5, .4); k.cyl(.22, .22, .3, '#ffe9b8', 1.02, 1.05, 2.5); k.ball(.12, '#c9772f', 1.02, 1.42, 2.5);
    } else if (t === 'bike') {
      for (const x of [1.1, 5]) { k.ring(.36, .045, DARK, x - .42, 1.95, .5); k.ring(.36, .045, DARK, x + .42, 1.95, .5); k.rod(.04, .8, brand, x, 2.08, .5, 0, 1.57); k.rod(.04, .5, brand, x - .2, 2.05, .5, 0, .6); k.box(.25, .06, .12, DARK, x - .2, 2.35, .5); }
    } else if (t === 'studio') { screen(k, .8, 1.5, .45, '#a7f0ff'); screen(k, 1.5, 1.5, .45, '#ffc4e6'); screen(k, 5, 1.5, .45, '#c8ffd7');
    } else { for (const x of [1.1, 5]) { k.cyl(.17, .22, .55, x < 3 ? '#ffd166' : brand, x, 1.5, .45); k.cyl(.06, .06, .15, PALE, x, 2.05, .45); } ['#ffd166', '#5fc9c0', '#f7f3ea', '#7a5bd0'].forEach((c, i) => k.box(.12, .7, .4, c, 5.3 + (i - 1.5) * .17, .5, 3.4)); k.rod(.03, 1, STEEL, 5.3, 1.25, 3.4, 0, 1.57); }
    return { spots: [[1, 1], [2, 1], [4, 1]], face: 0, block: [[1, 2], [2, 2], [3, 2], [4, 2], [0, 0], [1, 0], [4, 0], [5, 0], [5, 3]], cust: [[1, 3], [2, 3], [4, 3]] };
  },
  make(k, t, brand) {
    if (t === 'pack') { // conveyor with boxes, die-cutter at the end
      k.box(3.9, .55, .8, '#55607a', 2.4, 0, 2.5); k.box(4, .08, .66, DARK, 2.4, .55, 2.5); for (let i = 0; i < 9; i++) k.box(.06, .1, .7, STEEL, .6 + i * .45, .56, 2.5);
      k.box(1, 1.5, .96, brand, 4.1, 0, 2.5); k.box(.7, .3, .02, '#bff3ff', 4.1, 1, 2.0, 0, true); k.box(.8, .06, .8, '#ffd166', 4.1, 1.5, 2.5); k.cyl(.06, .06, .3, STEEL, 4.4, 1.5, 2.7); k.ball(.1, '#ff6b5e', 4.4, 1.85, 2.7, true);
      k.rod(.42, .9, CARD, .5, .42, .5, 0, 1.57); k.rod(.42, .9, '#e8d3ad', 4.5, .42, .5, 0, 1.57); k.rod(.36, .9, CARD, 4.5, 1.15, .5, 0, 1.57);
    } else {
      k.box(3.9, .85, .8, t === 'cafe' ? STEEL : WOOD, 2.5, 0, 2.5); k.box(4, .08, .9, PALE, 2.5, .85, 2.5);
      if (t === 'cafe') { k.cyl(.24, .24, .3, '#d8694a', 1.2, .93, 2.5); k.cyl(.28, .22, .16, STEEL, 2.6, .93, 2.5); k.ball(.13, '#ffd166', 3.6, 1.05, 2.4); k.ball(.13, '#e4572e', 3.9, 1.05, 2.6); }
      if (t === 'bike') { k.ring(.4, .05, DARK, 1.3, 1.35, 2.5); k.ring(.4, .05, DARK, 3.6, 1.35, 2.5); k.box(.5, .25, .3, '#d8443c', 2.5, .93, 2.5); }
      if (t === 'studio') { screen(k, 1.5, .93, 2.5, '#a7f0ff'); screen(k, 2.5, .93, 2.5, '#ffe08a'); screen(k, 3.5, .93, 2.5, '#c8ffd7'); }
      if (t === 'fashion') { for (const x of [1.5, 3.5]) { k.box(.5, .1, .2, '#fff', x, .93, 2.5); k.box(.12, .35, .2, '#fff', x + .2, .93, 2.5); k.box(.5, .12, .2, '#fff', x, 1.25, 2.5); } k.rod(.12, .7, '#f0a6c0', 2.5, 1.05, 2.5, 0, 1.57); }
      k.box(.9, 1.7, .7, brand, .5, 0, .45); k.box(.9, 1.7, .7, WOOD, 4.5, 0, .45);
    }
    return { spots: [[1, 1], [2, 1], [3, 1]], face: 0, block: [[1, 2], [2, 2], [3, 2], [4, 2], [0, 0], [4, 0]], line: t === 'pack' };
  },
  desks(k, c, glow) {
    for (const x of [1.5, 2.5, 3.5]) { k.box(.94, .07, .8, PALE, x, .78, 2.5); k.box(.8, .78, .08, c, x, 0, 2.82); screen(k, x, .85, 2.55, glow); }
    return { spots: [[1, 1], [2, 1], [3, 1]], face: 0, block: [[1, 2], [2, 2], [3, 2], [0, 0], [4, 0]] };
  },
  mkt(k, t, brand) { const r = PREFAB.desks(k, ROLES.mkt.color, '#ffd0e2'); [['#ffd166', .9], ['#5fc9c0', 1.6], [brand, 3.7]].forEach(([c, x]) => k.box(.55, .7, .05, c, x, .45, .16)); k.box(.8, .5, .7, '#ffd166', .5, 0, .5); k.add(new THREE.ConeGeometry(.32, .6, 16, 1, true), '#fff', .5, .85, .5, 0, 0, 1.2); k.cyl(.05, .05, 1.2, DARK, 4.5, 0, .5); k.box(.42, .3, .3, DARK, 4.5, 1.2, .5); k.cyl(.1, .1, .14, '#bff3ff', 4.5, 1.28, .68); return r; },
  fin(k) { const r = PREFAB.desks(k, ROLES.fin.color, '#c8ffe9'); k.box(.8, 1, .8, '#4a5568', .5, 0, .5); k.cyl(.16, .16, .1, '#ffd166', .5, .5, .92); k.ring(.2, .04, '#ffd166', .5, .55, .93); k.box(1.5, .75, .05, '#fff', 1.7, .42, .16); [.2, .34, .28, .5].forEach((h, i) => k.box(.2, h, .06, ROLES.fin.color, 1.2 + i * .32, .5, .19)); k.box(.8, 1.3, .6, STEEL, 4.5, 0, .5); [.15, .55, .95].forEach(y => k.box(.7, .3, .04, '#8894a6', 4.5, y, .82)); return r; },
  ppl(k) { const r = PREFAB.desks(k, ROLES.ppl.color, '#fff0c2'); k.box(.9, .4, .8, '#e8785a', .5, 0, .5); k.box(.9, .5, .2, '#e8785a', .5, .4, .2); plant(k, 4.5, .5, 1.3); ['#e8457c', '#4c63e6', '#16967f'].forEach((c, i) => k.box(.36, .36, .05, c, 1 + i * .48, .6, .16)); return r; },
  lab(k, t, brand) { const r = PREFAB.desks(k, ROLES.lab.color, '#cfd6ff'); k.box(.9, .9, .8, PALE, .5, 0, .5); [['#5fc9c0', .28], ['#e8457c', .5], ['#ffd166', .72]].forEach(([c, x]) => k.cyl(.05, .1, .26, c, x, .9, .5)); k.cyl(.4, .45, .5, DARK, 4.5, 0, .5); t === 'pack' ? carton(k, 4.5, .55, .5, .5, .5) : k.ball(.26, brand, 4.5, .85, .5); return r; },
  store(k, t) { for (const z of [.4]) { k.box(2.9, .06, .7, WOOD, 1.5, .5, z); k.box(2.9, .06, .7, WOOD, 1.5, 1.1, z); for (const x of [.1, 2.9]) k.box(.07, 1.7, .7, STEEL, x, 0, z); for (let i = 0; i < 5; i++) { carton(k, .4 + i * .55, .02, z, .48); carton(k, .4 + i * .55, .57, z, .44); if (i % 2) carton(k, .4 + i * .55, 1.17, z, .46); } } carton(k, 2.5, 0, 2.5, .7, .3); carton(k, 2.5, .56, 2.5, .5, .7); return { block: [[0, 0], [1, 0], [2, 0], [2, 2]] }; },
  brk(k) { k.box(1.4, .9, .6, '#7a5bd0', .9, 0, .4); k.box(.4, .45, .35, DARK, .6, .9, .4); k.cyl(.09, .07, .15, '#fff', 1.2, .9, .4); k.cyl(.55, .55, .07, PALE, 2.5, .7, 1.5, 20); k.cyl(.07, .07, .7, DARK, 2.5, 0, 1.5); k.ball(.4, '#ffb13d', 3.5, .28, .5); k.ball(.4, '#5fc9c0', 3.5, .28, 2.5); k.cyl(.08, .06, .13, '#e4572e', 2.35, .77, 1.5); return { rest: [[1, 1], [3, 1], [2, 2]], block: [[0, 0], [1, 0], [2, 1], [3, 0], [3, 2]] }; },
  lounge(k, t, brand) { k.box(1.9, .4, .8, brand, 1, 0, .5); k.box(1.9, .5, .2, brand, 1, .4, .2); k.box(.8, .4, .8, '#ffd166', 3.5, 0, .5); k.box(.8, .5, .2, '#ffd166', 3.5, .4, .2); k.cyl(.45, .45, .06, WOOD, 2.5, .4, 1.5, 20); k.cyl(.06, .06, .4, DARK, 2.5, 0, 1.5); plant(k, 3.5, 2.5, 1.2); k.box(.3, .03, .22, '#fff', 2.5, .46, 1.5, .4); return { cust: [[0, 1], [1, 1], [3, 1]], block: [[0, 0], [1, 0], [3, 0], [2, 1], [3, 2]] }; },
  meet(k) { k.box(2.8, .1, .9, WOOD, 2.5, .7, 2.5); k.box(2.2, .7, .3, DARK, 2.5, 0, 2.5); for (const x of [1.5, 2.5, 3.5]) { k.cyl(.24, .24, .08, '#5fc9c0', x, .42, 1.6); k.cyl(.24, .24, .08, '#5fc9c0', x, .42, 3.35); } k.box(1.6, .85, .06, DARK, 1.2, .4, .18); k.box(1.5, .75, .02, '#d9f7ff', 1.2, .45, .22, 0, true); plant(k, 4.5, .5, 1.2); return { block: [[1, 2], [2, 2], [3, 2], [4, 0]] }; },
  garden(k) { k.box(1.9, .1, 1.9, '#7cc26a', 1, 0, 1); k.cyl(.11, .15, 1.1, '#8a5a35', .55, .1, .55); k.ball(.62, '#4fae5d', .55, 1.6, .55); k.ball(.42, '#66c26b', .85, 1.35, .75); k.box(1, .08, .32, WOOD, 1.3, .42, 1.6); k.box(.08, .42, .3, DARK, .9, .05, 1.6); k.box(.08, .42, .3, DARK, 1.7, .05, 1.6); ['#e8457c', '#ffd166', '#fff'].forEach((c, i) => k.ball(.08, c, 1.3 + i * .2, .2, .3 + i * .2)); return { block: [[0, 0], [1, 1]], open: true }; }
};
const FLOOR = { shop: '#f8dcc0', make: '#d5d9e2', mkt: '#fbc8d9', fin: '#bfe6da', ppl: '#fde2a8', lab: '#cbd2fb', store: '#dccbb2', brk: '#d9ccf3', lounge: '#fbe3b6', meet: '#c3e7ec', garden: '#9bd28a' };
const DOORS = r => ({ n: Math.floor(ROOMS[r.k].w / 2), w: 1 });

const W = {
  ready: false, rooms: new Map(), people: new Map(), cust: new Map(), cam: { x: 15, z: 12, a: .62, tilt: .82, d: 27 }, t: 0, speed: 1, floats: [], cars: [], boxes: [],
  init(canvas, layer) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace;
    this.layer = layer; this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog('#8fd0e8', 48, 105); this.scene.background = new THREE.Color('#8fd0e8');
    this.camera = new THREE.PerspectiveCamera(32, 1, .5, 220);
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.hemi = new THREE.HemisphereLight('#eaf6ff', '#e0a878', .75); this.sun = new THREE.DirectionalLight('#fff1d6', .95); this.sun.castShadow = true;
    const sc = this.sun.shadow; sc.mapSize.set(2048, 2048); Object.assign(sc.camera, { left: -26, right: 26, top: 24, bottom: -24, near: 1, far: 90 }); sc.bias = -.0006; sc.normalBias = .03;
    this.sun.target.position.set(15, 0, 9); this.scene.add(this.hemi, this.sun, this.sun.target);
    this.biz = new THREE.Group(); this.scene.add(this.biz);
    this.city(); this.rain(); this.ghost = new THREE.Group(); this.scene.add(this.ghost); this.ready = true;
    this.lamps = [[8, 18.4], [21, 18.4], [15, 14]].map(([x, z]) => { const l = new THREE.PointLight('#ffcf87', 0, 13, 1.6); l.position.set(x, 2.8, z); this.scene.add(l); return l; });
    this.resize(); addEventListener('resize', () => this.resize());
  },
  resize() { const c = this.r.domElement.parentElement, w = c.clientWidth || 1, h = c.clientHeight || 1; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); this.r.setSize(w, h, false); this.w = w; this.hh = h; this.camera.aspect = w / h; this.camera.fov = w < h ? 46 : 32; this.camera.updateProjectionMatrix(); },

  // The neighbourhood -------------------------------------------------------
  city() {
    const k = new Kit();
    k.box(200, .1, 200, '#a9d18b', 15, -.32, 9);
    k.box(200, .12, 7, '#5b6076', 15, -.26, 23.6); k.box(200, .2, 2.4, '#e3d9cc', 15, -.24, 19.2); k.box(200, .2, 2.4, '#e3d9cc', 15, -.24, 28.2);
    k.box(6, .12, 200, '#5b6076', -6, -.27, -78); k.box(200, .12, 5.4, '#5b6076', 15, -.265, -5.4);
    for (let i = -20; i < 34; i++) k.box(1.4, .02, .16, '#f5efe2', i * 3, -.14, 23.6);
    for (let i = 0; i < 6; i++) k.box(.5, .02, 6.4, '#f5efe2', 12.8 + i * .95, -.135, 23.6);
    const cols = ['#f0a08a', '#f7cf7d', '#8cc7c4', '#c9a4d8', '#f3e3cf', '#e98f8f', '#9db9e8'], roofs = ['#7a4f5e', '#4f6379', '#8a5a48', '#5a5078'];
    const house = (x, z, w, d, h, i, front) => { // front: [dx, dz] direction of the windows
      const c = cols[i % cols.length]; k.box(w, h, d, c, x, -.2, z); k.box(w + .3, .3, d + .3, roofs[i % roofs.length], x, h - .2, z); k.box(w * .3, .7, d * .3, roofs[(i + 1) % 4], x + w * .2, h, z);
      for (let y = 1.1; y < h - 1; y += 1.5) for (let u = -w / 2 + .9; u < w / 2 - .5; u += 1.4) { k.box(.75, .85, .08, '#fff8e8', x + u, y, z + d / 2); k.box(.6, .7, .1, (i * 7 + u * 3 + y * 5 | 0) % 3 ? '#9fd4e6' : '#ffe3a0', x + u, y + .07, z + d / 2 + .02, 0, true); }
      for (let y = 1.1; y < h - 1; y += 1.5) for (let u = -d / 2 + .9; u < d / 2 - .5; u += 1.4) k.box(.1, .7, .6, (i + y | 0) % 2 ? '#9fd4e6' : '#ffe3a0', x + w / 2 + .02, y + .07, z + u, 0, true);
    };
    for (let i = 0; i < 9; i++) house(-34 + i * 11 + (i % 2), -24 - (i % 3), 7 + i % 3, 7, 5 + (i * 5 % 7), i);
    for (let i = 0; i < 4; i++) house(-15, 14 - i * 9, 7, 6.5, 4 + (i * 3 % 5), i + 3);
    for (let i = 0; i < 4; i++) house(44, 14 - i * 9, 7, 6.5, 4.5 + (i * 4 % 5), i + 1);
    const tree = (x, z, s = 1) => { k.cyl(.13 * s, .18 * s, 1.1 * s, '#8a5a35', x, -.2, z, 7); k.ball(.8 * s, '#58ab5c', x, 1.6 * s, z); k.ball(.55 * s, '#74c46c', x + .4 * s, 1.3 * s, z + .3 * s); };
    for (let i = 0; i < 16; i++) tree(-22 + i * 5 + (i % 3), 32 + (i * 7 % 5), .9 + (i % 4) * .15);
    for (const x of [-1.6, 32]) for (let z = -1; z < 17; z += 4.5) tree(x, z, .85);
    for (const x of [2, 8, 21, 28, 36]) { k.cyl(.05, .07, 2.8, DARK, x, -.1, 20.1, 8); k.box(.7, .08, .12, DARK, x, 2.7, 19.9); k.ball(.17, '#ffe2a3', x - .28, 2.6, 19.9, true); }
    this.scene.add(k.build());
    ['#e4572e', '#fff3d6', '#2a9d8f', '#ffd166', '#6b7fd7'].forEach((c, i) => { const g = this.car(c, i === 1); g.position.set(-40 + i * 23, -.12, i % 2 ? 25.3 : 21.9); g.userData = { v: (i % 2 ? -1 : 1) * (5 + i * .5) }; if (i % 2) g.rotation.y = Math.PI; this.scene.add(g); this.cars.push(g); });
  },
  car(c, van) { const k = new Kit(); k.box(van ? 2.8 : 2.3, van ? 1.15 : .5, 1.15, c, 0, .22, 0); if (!van) k.box(1.2, .42, 1, '#fff8e8', -.1, .72, 0); k.box(.06, van ? .5 : .32, .95, '#8fc9dd', van ? 1.4 : .52, van ? .75 : .76, 0); for (const x of [-.75, .75]) for (const z of [-.55, .55]) k.rod(.24, .16, DARK, x, .24, z, 1.57); k.box(.04, .12, .2, '#fff3c4', van ? 1.42 : 1.16, .4, .36, 0, true); k.box(.04, .12, .2, '#fff3c4', van ? 1.42 : 1.16, .4, -.36, 0, true); return k.build(); },
  rain() { const p = []; for (let i = 0; i < 700; i++) { const x = rnd(-14, 44), y = rnd(0, 18), z = rnd(-12, 34); p.push(x, y, z, x + .05, y - .55, z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.wet = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#d5ecf7', transparent: true, opacity: .55 })); this.wet.visible = false; this.wet.frustumCulled = false; this.scene.add(this.wet); },
  label(text, w, h, { bg, fg = '#fff', size = .62, font = 'Lilita One' }) { // text painted on a plane
    const c = document.createElement('canvas'), q = 128; c.width = Math.min(2048, w * q); c.height = c.width * h / w; const x = c.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = c.height * size; do { x.font = `${s}px "${font}", "Arial Rounded MT Bold", sans-serif`; s *= .94; } while (x.measureText(text).width > c.width * .92); x.fillText(text, c.width / 2, c.height * .53);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: !bg })); m.userData.own = true; return m;
  },

  // The business ------------------------------------------------------------
  room(r) {
    const d = ROOMS[r.k], k = new Kit(), brand = S.color, info = PREFAB[r.k](k, S.type, brand), wall = '#fff6ea', trim = d.role ? ROLES[d.role].color : brand;
    k.box(d.w - .04, .06, d.d - .04, FLOOR[r.k], d.w / 2, 0, d.d / 2);
    if (!info.open) {
      const h = 1.25, D = DOORS(r), seg = (x, z, w, dd) => { k.box(w, h, dd, wall, x, 0, z); k.box(w + .02, .1, dd + .04, trim, x, h, z); };
      seg(D.n / 2, .06, D.n, .12); seg((D.n + 1 + d.w) / 2, .06, d.w - D.n - 1, .12); seg(.06, D.w / 2, .12, D.w); seg(.06, (D.w + 1 + d.d) / 2, .12, d.d - D.w - 1);
      if (r.lv > 1) { k.box(d.w - .5, .02, .62, trim, d.w / 2, .06, d.d - .36); for (const x of [.5, d.w - .5]) { k.cyl(.03, .03, .4, DARK, x, h, .06, 6); k.ball(.14, '#ffe2a3', x, h + .45, .06, true); } }
      if (r.lv > 2) { const x = Math.max(.7, D.n / 2); k.box(.3, .12, .16, DARK, x + .3, h + .1, .06); k.cyl(.14, .05, .26, '#ffc93c', x + .3, h + .22, .06); k.ring(.13, .025, '#ffc93c', x + .3, h + .38, .06); }
    }
    const g = k.build(); const l = this.label(roomName(r.k, S.type), Math.min(d.w - .3, 4), .5, { fg: r.k === 'garden' ? '#2c5a2c' : r.lv > 1 ? '#fff' : '#5a4a5e', size: .8 }); l.rotation.x = -Math.PI / 2; l.position.set(d.w / 2, .09, d.d - .3); if (r.k === 'store' || r.k === 'garden') l.position.x -= 0; g.add(l);
    if (info.line) { g.userData.line = [0, 1, 2, 3].map(() => { const b = new Kit(); carton(b, 0, 0, 0, .42); const m = b.build(); g.add(m); return m; }); }
    if (r.k === 'make') this.machines(g);
    g.userData.info = info; g.position.set(r.x, .02, r.z); return g;
  },
  rebuild() {
    if (!this.ready || !S) return;
    this.rooms.forEach(g => wipe(g)); this.rooms.clear(); wipe(this.biz); this.biz = new THREE.Group(); this.scene.add(this.biz);
    const L = lot(), k = new Kit(), w = L.x1 - L.x0 + 1, d = GD - L.z0, cx = L.x0 + w / 2, cz = L.z0 + d / 2, next = LOTS[S.lot + 1];
    k.box(w + .5, .18, d + .3, '#cfa878', cx, -.2, cz + .05); k.box(w, .04, d, '#e9cfa6', cx, -.03, cz);
    for (let x = L.x0; x <= L.x1 + 1; x += 2) k.box(.03, .01, d, '#dcbd90', x, .01, cz);
    if (next) { const nw = next.x1 - next.x0 + 1, nd = GD - next.z0; k.box(nw, .06, nd, '#b9c98d', next.x0 + nw / 2, -.25, next.z0 + nd / 2); for (const x of [next.x0 + .2, next.x1 + .8]) for (let z = next.z0; z < 17; z += 2.4) { k.box(.1, .5, .1, '#fff', x, -.2, z + .5); k.box(.05, .08, 2.4, '#fff', x, .12, z + 1.4); } }
    // entrance arch
    for (const x of [12.9, 17.1]) { k.box(.35, 3.1, .35, S.color, x, -.1, 17.8); k.ball(.2, '#ffe2a3', x, 3.2, 17.8, true); } k.box(4.6, 1.05, .28, S.color, 15, 2.35, 17.8); k.box(2.6, .04, 1.4, S.color, 15, .0, 18.1);
    this.doors = [13.1, 16.9].map((x, i) => { const g = new THREE.Group(), f = new Kit(), s = i ? -1 : 1; f.box(1.86, .12, .08, S.color, s * .93, 0, 0); f.box(1.86, .1, .08, S.color, s * .93, 1.9, 0); f.box(.1, 2, .08, S.color, s * .05, 0, 0); f.box(.1, 2, .08, S.color, s * 1.81, 0, 0); f.box(.05, .5, .16, '#ffd166', s * 1.62, .75, 0); g.add(f.build());
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.8), new THREE.MeshBasicMaterial({ color: '#d6f3fb', transparent: true, opacity: .38, side: THREE.DoubleSide, depthWrite: false })); m.userData.own = true; m.position.set(s * .93, 1, 0); g.add(m); g.position.set(x, 0, 17.8); g.rotation.y = s * (this.swing || 0) * 1.45; this.biz.add(g); return g; });
    // setups
    if (S.setups.stall) { k.box(2, .9, .8, WOOD, 9.6, -.05, 18.9); k.box(.07, 1.9, .07, DARK, 8.7, 0, 18.6); k.box(.07, 1.9, .07, DARK, 10.5, 0, 18.6); for (let i = 0; i < 6; i++) k.add(new THREE.BoxGeometry(.38, .06, 1.2), i % 2 ? '#fff' : S.color, 8.66 + i * .38, 1.95, 18.9, .22); S.type === 'pack' ? [9, 9.5, 10.1].forEach((x, i) => carton(k, x, .85, 18.9, .3 + i * .05, i)) : [9, 9.5, 10].forEach(x => k.ball(.13, '#ffd166', x, .98, 18.9)); }
    if (S.setups.online) { k.box(2.2, 1.5, .6, '#ffd166', 20.6, -.05, 18.6); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.box(.46, .4, .04, i === 2 && j === 1 ? S.color : '#fff3d0', 19.78 + i * .54, .1 + j * .45, 18.92); k.cyl(.04, .04, 1, DARK, 21.5, 1.45, 18.6); k.ball(.09, '#7ff0ff', 21.5, 2.5, 18.6, true); }
    if (S.setups.club) for (const x of [12.2, 17.8]) { k.cyl(.05, .05, 4, '#fff', x, 0, 18.9); k.box(.9, 1.3, .04, S.color, x + .48, 2.5, 18.9); k.ball(.18, '#ffc93c', x + .48, 3.15, 18.93); }
    if (S.setups.trade) { k.box(3, .3, 1.5, WOOD, 25, -.05, 18.8); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) carton(k, 23.95 + i * .7, .25 + j * .5, 18.8, .62, i * .1); }
    this.biz.add(k.build());
    const sign = this.label(S.name, 4.4, .85, { size: .74 }); sign.position.set(15, 2.88, 17.955); this.biz.add(sign); const s2 = this.label(S.name, 4.4, .85, { size: .74 }); s2.position.set(15, 2.88, 17.645); s2.rotation.y = Math.PI; this.biz.add(s2);
    if (S.setups.van) for (let i = 0; i <= S.setups.van.size; i++) { const v = this.car(S.color, true); v.position.set(5 - i * 3.6, -.12, 20.75); this.biz.add(v); }
    const D = S.designs?.[S.designs.length - 1]; if (D) { const p = new Kit(); p.box(.12, 2.2, .12, DARK, -1.3, -.1, 0); p.box(.12, 2.2, .12, DARK, 1.3, -.1, 0); p.box(3.2, 1.3, .12, S.color, 0, 1.6, 0); const g = p.build(), l = this.label('New: ' + D.name, 3, 1.1, { bg: '#fff', fg: '#2d2140', size: .5 }); l.position.set(0, 2.25, .08); g.add(l); g.position.set(3.4, 0, 18.7); this.biz.add(g); }
    const se = Biz.season(); if (se) { const q = new Kit(), at = [...Array(9).keys()].map(i => L.x0 + .5 + i * (w - 1) / 8).filter(x => x < 12.4 || x > 17.6); // street decorations for the season
      if (se.k === 'lamp') { at.forEach((x, i) => { q.cyl(.05, .05, 1.7, DARK, x, 0, 18.35, 6); q.ball(.24, i % 2 ? '#ff9f1c' : '#ffd166', x, 1.85, 18.35, true); q.cyl(.16, .1, .1, '#c2571a', x + .7, 0, 18.4, 10); q.ball(.09, '#ffe28a', x + .7, .17, 18.4, true); }); for (let i = 0; i < 9; i++) q.ball(.12, i % 2 ? '#ff5d8f' : '#ffd166', 12.9 + i * .525, 3.55 - Math.sin(i / 8 * Math.PI) * .12, 17.8, true); }
      if (se.k === 'wed') { for (let i = 0; i < 15; i++) q.ball(.13, i % 2 ? '#ff7a1a' : '#ffc93c', 12.9 + i * .3, 3.5 - Math.sin(i / 14 * Math.PI) * .35, 18); at.forEach(x => { q.cyl(.2, .15, .35, '#d8694a', x, 0, 18.35); for (const [a, b] of [[0, 0], [.13, .08], [-.12, .07]]) q.ball(.13, '#ff8fb8', x + a, .48 + b, 18.35); }); }
      if (se.k === 'rain') at.forEach((x, i) => { q.cyl(.04, .04, 1.5, DARK, x, 0, 18.35, 6); q.cyl(.05, .6, .35, ['#257de0', '#ffcb3d', '#cf2f68'][i % 3], x, 1.4, 18.35, 10); });
      if (se.k === 'stock') at.forEach((x, i) => { carton(q, x, 0, 18.35, .6, i); carton(q, x + .1, .48, 18.35, .42, i * 2); });
      this.biz.add(q.build()); }
    // plots behind the street for other businesses
    for (let i = 0; i < 4; i++) { const v = S.ventures[i], x = 1.5 + i * 9, p = new Kit();
      if (v) { const t = TYPES[v.type]; p.box(6.4, 3.4, 5, PALE, 0, -.2, 0); p.box(6.8, .3, 5.4, t.color, 0, 3.2, 0); for (let j = 0; j < 8; j++) p.add(new THREE.BoxGeometry(.8, .07, 1.1), j % 2 ? '#fff' : t.color, -2.8 + j * .8, 2.05, 2.95, .35); p.box(2.4, 1.3, .1, '#bfeaf5', -1.5, .3, 2.5, 0, true); p.box(1.1, 1.8, .1, DARK, 1.3, -.1, 2.5); const g = p.build(), l = this.label(t.name, 5.4, .8, { bg: t.color }); l.position.set(0, 2.75, 2.56); g.add(l); g.position.set(x, 0, -11.2); this.biz.add(g); }
      else { p.box(6.4, .06, 5, '#c7b98d', 0, -.24, 0); p.box(.1, 1.3, .1, '#fff', -1, -.2, 1.6); p.box(.1, 1.3, .1, '#fff', 1, -.2, 1.6); const g = p.build(), l = this.label('Plot for sale', 2.6, .8, { bg: '#fff', fg: '#3a2f4a', size: .5 }); l.position.set(0, 1.35, 1.68); g.add(l); g.position.set(x, 0, -11.2); this.biz.add(g); } }
    const hq = Big.lv('hq'), fc = Big.lv('fac'); // the head office grows taller and the factory longer beside the land
    if (hq) { const p = new Kit(), h = 4 + hq * 4, bw = 4.6 + hq * .4; p.box(bw, h, 5, S.color, 0, -.2, 0); for (let y = 1; y < h - 1; y += 1.5) for (let x = -bw / 2 + .7; x < bw / 2 - .3; x += 1.15) p.box(.72, .85, .1, (x * 7 + y * 3 | 0) % 3 ? '#cfeefa' : '#ffe9a8', x, y, 2.5, 0, true); p.box(bw + .4, .35, 5.4, '#fff', 0, h - .2, 0); p.box(1.6, 1.4, .12, DARK, 0, -.1, 2.52); p.cyl(.08, .08, 2, DARK, 0, h, 0); p.ball(.2, '#ffcb3d', 0, h + 2.1, 0, true); const g = p.build(), l = this.label(S.name, bw - .6, 1, { size: .7 }); l.position.set(0, h - .9, 2.62); g.add(l); g.position.set(36.6, 0, 13); this.biz.add(g); }
    if (fc) { const p = new Kit(), fw = 4 + fc * 1.8; p.box(fw, 3, 5, '#d8dbe8', 0, -.2, 0); for (let i = 0; i < 2 + fc; i++) p.add(new THREE.BoxGeometry(fw / (2 + fc) - .1, .25, 5.3), S.color, -fw / 2 + (i + .5) * fw / (2 + fc), 3.2, 0, 0); for (let i = 0; i < fc; i++) p.cyl(.35, .45, 3.4, '#f3eee6', -fw / 2 + 1 + i * 1.4, 2.6, -1.2); for (let i = 0; i < 1 + fc; i++) p.box(1.5, 1.9, .1, DARK, -fw / 2 + 1.4 + i * 2.2, -.1, 2.52); const g = p.build(); g.rotation.y = -Math.PI / 2; g.position.set(36.6, 0, 3.6); this.biz.add(g); }
    S.rooms.forEach(r => { const g = this.room(r); this.rooms.set(r.id, g); this.scene.add(g); });
    this.scenery(); this.nav(); this.people.forEach(p => { p.path = null; p.goal = null; }); this.cust.forEach(c => { if (!c.leaving) c.goal = null; });
  },

  // Walking -----------------------------------------------------------------
  info(k) { const id = S.type + k; this.infos ||= {}; return this.infos[id] ||= PREFAB[k](new Kit(), S.type, S.color); },
  // Problems in a whole layout, by room id. Empty when everything fits and can be walked to.
  check(rooms) {
    const L = lot(), bad = new Map(), hit = (a, b) => a.x < b.x + ROOMS[b.k].w && b.x < a.x + ROOMS[a.k].w && a.z < b.z + ROOMS[b.k].d && b.z < a.z + ROOMS[a.k].d;
    rooms.forEach(r => { const d = ROOMS[r.k]; if (r.x < L.x0 || r.z < L.z0 || r.x + d.w - 1 > L.x1 || r.z + d.d > GD) bad.set(r.id, 'This is outside your land.'); else if (r.z + d.d > GD - 1 && r.x <= 16 && r.x + d.w > 14) bad.set(r.id, 'Keep the entrance clear.'); else { const o = rooms.find(o => o !== r && hit(r, o)); if (o) bad.set(r.id, `This overlaps the ${roomName(o.k, S.type).toLowerCase()}.`); } });
    if (bad.size) return bad;
    const n = this.nav(null, rooms), seen = this.flood(n, 15, 17); [...n.spots, ...n.cust, ...n.rest].forEach(s => { if (!seen || seen[s.z * GW + s.x] < 0) bad.set(s.room, 'People cannot walk to it. Leave a gap by its doors.'); }); return bad;
  },
  nav(extra, rooms) { // builds blocked cells and wall edges; with extra, returns whether every spot stays reachable
    const block = new Uint8Array(GW * GD), edge = new Set(), L = lot(), spots = [], cust = [], rest = [];
    for (let z = 0; z < GD; z++) for (let x = 0; x < GW; x++) if (x < L.x0 || x > L.x1 || z < L.z0) block[z * GW + x] = 1;
    const list = rooms || (extra ? [...S.rooms.filter(r => r.id !== extra.id), extra] : S.rooms);
    list.forEach(r => { const d = ROOMS[r.k], info = this.info(r.k), D = DOORS(r);
      info.block.forEach(([x, z]) => block[(r.z + z) * GW + r.x + x] = 1);
      if (!info.open) { for (let i = 0; i < d.w; i++) if (i !== D.n) edge.add(`v${r.x + i},${r.z}`); for (let i = 0; i < d.d; i++) if (i !== D.w) edge.add(`h${r.x},${r.z + i}`); }
      (info.spots || []).forEach((s, i) => spots.push({ room: r.id, i, x: r.x + s[0], z: r.z + s[1], face: info.face })); (info.cust || []).forEach(s => cust.push({ room: r.id, x: r.x + s[0], z: r.z + s[1], shop: r.k === 'shop' })); (info.rest || []).forEach(s => rest.push({ room: r.id, x: r.x + s[0], z: r.z + s[1] })); });
    const n = { block, edge, spots, cust: cust.sort((a, b) => b.shop - a.shop), rest };
    if (rooms) return n; if (!extra) { this.n = n; return true; }
    const seen = this.flood(n, 15, 17); return seen && [...spots, ...cust, ...rest].every(s => seen[s.z * GW + s.x] > -1);
  },
  open(n, x, z, dx, dz) { const a = x + dx, b = z + dz; if (a < 0 || b < 0 || a >= GW || b >= GD || n.block[b * GW + a]) return false; if (dz) return !n.edge.has(`v${x},${dz > 0 ? b : z}`); return !n.edge.has(`h${dx > 0 ? a : x},${z}`); },
  flood(n, x, z) { if (n.block[z * GW + x]) return null; const from = new Int16Array(GW * GD).fill(-1), q = [[x, z]]; from[z * GW + x] = z * GW + x; for (let i = 0; i < q.length; i++) { const [a, b] = q[i]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = (b + dz) * GW + a + dx; if (this.open(n, a, b, dx, dz) && from[c] < 0) { from[c] = b * GW + a; q.push([a + dx, b + dz]); } } } return from; },
  route(p, tx, tz) { // world position to target cell, going through the entrance if outside
    const out = [], sx = Math.floor(p.x), sz = Math.floor(p.z), inside = sz < GD && sx >= 0 && sz >= 0 && sx < GW; let ax = sx, az = sz;
    if (!inside) { out.push([15.5, 18.9]); ax = 15; az = 17; }
    const outside = tz >= GD, gx = outside ? 15 : tx, gz = outside ? 17 : tz; let f = this.flood(this.n, gx, gz); if (inside && this.n.block[az * GW + ax]) { out.push([p.x, p.z]); }
    if (f && f[az * GW + ax] > -1) { let c = az * GW + ax; const end = gz * GW + gx; if (!inside) out.push([15.5, 17.5]); while (c !== end) { c = f[c]; out.push([c % GW + .5, Math.floor(c / GW) + .5]); } } else out.push([gx + .5, gz + .5]);
    if (outside) out.push([15.5, 18.9], [tx, tz]); return out;
  },
  valid(k, x, z, id) { const d = ROOMS[k], L = lot(); if (x < L.x0 || z < L.z0 || x + d.w - 1 > L.x1 || z + d.d > GD) return 'Outside your lot';
    if (z + d.d > GD - 1 && x <= 16 && x + d.w > 14) return 'Keep the entrance clear';
    if (S.rooms.some(r => r.id !== id && x < r.x + ROOMS[r.k].w && r.x < x + d.w && z < r.z + ROOMS[r.k].d && r.z < z + d.d)) return 'Overlaps another room';
    return this.nav({ id: id || -1, k, x, z }) ? '' : 'This would block a walkway'; },
  roomAt(x, z) { return S.rooms.find(r => x >= r.x && z >= r.z && x < r.x + ROOMS[r.k].w && z < r.z + ROOMS[r.k].d); },
  freeSpot(k) { const L = lot(), d = ROOMS[k], c = []; for (let z = L.z0; z + d.d <= GD; z++) for (let x = L.x0; x + d.w - 1 <= L.x1; x++) c.push([x, z, Math.abs(x + d.w / 2 - 15) + Math.abs(z + d.d / 2 - 11) + (z + d.d > 14 && x < 18 && x + d.w > 12 ? 20 : 0)]); c.sort((a, b) => a[2] - b[2]); return c.find(([x, z]) => !this.valid(k, x, z)) || null; },

  // Characters --------------------------------------------------------------
  person(look, shirt, role, trousers = '#3a3f5c') {
    const g = new THREE.Group(), k = new Kit(), s = look.skin;
    k.add(new THREE.CapsuleGeometry(.2, .26, 4, 12), shirt, 0, .84, 0); k.cyl(.07, .07, .1, s, 0, 1.13, 0, 8); k.ball(.23, s, 0, 1.38, 0); k.ball(.028, '#241c28', -.08, 1.4, .215); k.ball(.028, '#241c28', .08, 1.4, .215); k.box(.09, .02, .02, '#b5574a', 0, 1.28, .222);
    k.add(new THREE.SphereGeometry(.25, 14, 8, 0, 6.29, 0, 1.45), look.hair, 0, 1.41, -.03, -.25); if (look.cut === 1) k.ball(.12, look.hair, 0, 1.68, -.06); if (look.cut === 2) k.box(.42, .42, .16, look.hair, 0, 1.08, -.16); if (look.cut === 3) { k.ball(.1, look.hair, -.25, 1.42, -.06); k.ball(.1, look.hair, .25, 1.42, -.06); }
    if (role === 'ops') { k.box(.3, .4, .06, '#fff', 0, .62, .2); k.cyl(.25, .25, .07, shirt, 0, 1.52, -.01); } if (role === 'fin') { k.box(.06, .26, .03, DARK, 0, .84, .2); k.ring(.06, .012, DARK, -.08, 1.4, .23); k.ring(.06, .012, DARK, .08, 1.4, .23); }
    if (role === 'mkt') { k.ring(.24, .025, DARK, 0, 1.42, 0); k.ball(.07, DARK, .25, 1.38, 0); } if (role === 'lab') { k.box(.42, .5, .04, '#fff', 0, .56, -.2); k.box(.06, .5, .3, '#fff', -.2, .56, 0); k.box(.06, .5, .3, '#fff', .2, .56, 0); } if (role === 'ppl') k.ball(.06, '#ffd166', .11, .98, .17);
    g.add(k.build()); const limb = (c, e, x, y, h, r) => { const q = new Kit(); q.add(new THREE.CapsuleGeometry(r, h, 3, 8), c, 0, -h / 2, 0); q.ball(r * 1.15, e, 0, -h - r * .4, r * .3); const m = q.build(); m.position.set(x, y, 0); g.add(m); return m; };
    const a = { g, legs: [limb(trousers, '#2b2433', -.1, .5, .3, .08), limb(trousers, '#2b2433', .1, .5, .3, .08)], arms: [limb(shirt, s, -.26, 1, .26, .06), limb(shirt, s, .26, 1, .26, .06)], phase: rnd(0, 6), path: null };
    g.scale.setScalar(look.h || 1); this.scene.add(g); return a;
  },
  addStaff(p) { const a = this.person(p.look, p.founder ? S.color : ROLES[p.role].color, p.role); a.role = p.role; a.id = p.id; a.g.position.set(rnd(0, 1) < .5 ? -8 : 38, 0, 19.2); this.people.set(p.id, a); return a; },
  removeStaff(id) { const a = this.people.get(id); if (a) { wipe(a.g); this.people.delete(id); } },
  addCust(id, ch) { if (this.cust.size > 22) return; const a = this.person(newLook(), pick(['#5fc9c0', '#ffd166', '#f7f3ea', '#e98f8f', '#8ea6ea', '#b98ad6', '#7fb069']), null, pick(['#3a3f5c', '#6b4b3a', '#4d5b4a', '#7a4f5e'])); a.id = id; this.cust.set(id, a);
    // three ways to arrive: across the zebra crossing, by auto-rickshaw, or along the pavement
    const u = Math.random(), gx = 15.5 + rnd(-.5, .5), p = a.g.position; a.pace = rnd(.9, 1.3); a.bob = pick([.6, 1, 1, 2.4]); a.stage = 'street';
    if (u < .3 && !this.calm && this.speed <= 2 && this.autos.length < 2) { a.stage = 'ride'; a.g.visible = false; p.set(-20, 0, 21); this.ride(a, gx); }
    else if (u < .75) { p.set(gx + rnd(-6, 6), 0, 28.2); a.path = [[gx, 28], [gx, 27.3]]; a.cross = true; a.gx = gx; }
    else { p.set(Math.random() < .5 ? 3 : 28, 0, rnd(18.8, 19.6)); a.path = [[gx, 18.9]]; } },
  autos: [], swing: 0,
  clearStreet() { this.cust.forEach(c => wipe(c.g)); this.cust.clear(); this.autos.forEach(a => wipe(a.g)); this.autos = []; },
  ride(c, gx) { const k = new Kit(), g = new THREE.Group(); // a yellow and green auto-rickshaw
    k.box(1.75, .5, 1.02, '#1f8a4c', 0, .22, 0); k.box(.5, .34, .8, '#1f8a4c', 1.02, .22, 0); k.box(1.5, .14, 1.12, '#ffc928', -.1, 1.42, 0); k.box(.08, .74, .98, '#ffc928', -.82, .7, 0); for (const z of [-.48, .48]) { k.box(.07, .74, .07, '#ffc928', .6, .7, z); k.box(.07, .74, .07, '#ffc928', -.1, .7, z); } k.box(.6, .2, .8, '#6b3a2e', -.45, .7, 0);
    k.ball(.17, '#a86a45', .3, 1.2, 0); k.box(.26, .34, .4, '#c9a06a', .3, .72, 0); k.rod(.2, .14, DARK, 1.02, .2, 0, 1.57); for (const z of [-.5, .5]) k.rod(.2, .14, DARK, -.55, .2, z, 1.57); k.ball(.08, '#fff3c4', 1.3, .46, 0, true);
    g.add(k.build()); g.position.set(-14, -.12, 21); this.scene.add(g); this.autos.push({ g, c, stop: gx - rnd(3, 4.2), gx, t: 0, v: 11 }); },
  autoStep(dt) { this.autos = this.autos.filter(a => { const p = a.g.position, left = a.stop - p.x;
    if (!a.done) { const ahead = this.autos.find(b => b !== a && b.g.position.x > p.x && b.g.position.x - p.x < 2.6); a.v = ahead ? 0 : clamp(left * 3, 0, 11); p.x += a.v * dt; a.g.rotation.z = -Math.max(0, 6 - left) * .004 * a.v;
      if (left < .06) { a.t += dt; a.g.rotation.z = 0; if (!a.out && a.t > .2) { a.out = true; const c = a.c; if (this.cust.get(c.id) === c) { c.g.visible = true; c.g.position.set(p.x - .3, 0, 20.3); c.hop = .4; c.stage = 'street'; if (!c.leaving) c.path = [[p.x - .1, 19.3], [a.gx, 18.9]]; } } if (a.t > .95) { a.done = true; a.v = 1; } } }
    else { a.v = this.busy && p.x < 12 ? 0 : Math.min(12, a.v + dt * 12); p.x += a.v * dt; }
    p.y = -.12 + Math.sin(this.t * 32) * .012; if (p.x < 52) return true; wipe(a.g); return false; }); },
  doorStep(dt) { let near = false; const look = a => { const p = a.g.position; if (a.g.visible && Math.abs(p.z - 17.6) < 1.75 && Math.abs(p.x - 15) < 2.3) near = true; }; this.cust.forEach(look); this.people.forEach(look);
    this.swing += ((near ? 1 : 0) - this.swing) * Math.min(1, dt * (near ? 9 : 3.5)); this.doors?.forEach((g, i) => g.rotation.y = (i ? -1 : 1) * this.swing * 1.45); },
  leave(id, happy) { const c = this.cust.get(id); if (!c) return; c.leaving = true; c.g.visible = true; if (happy && S.type === 'pack') { const k = new Kit(); carton(k, 0, .72, .33, .36); c.g.add(k.build()); c.carry = true; } const e = Math.random() < .5 ? -8 : 38; if (c.g.position.z > 20.2) { c.path = [[e, 28.3]]; if (c.g.position.z < 27) c.path.unshift([c.g.position.x, 28.3]); } else if (Math.random() < .5) { c.path = this.route(c.g.position, 15.6, 28.2); c.path.push([e, 28.4]); } else c.path = this.route(c.g.position, e, 19.2); },
  move(a, dt) {
    const p = a.g.position; let walking = false;
    if (a.path && a.path.length) { let step = dt * (a.leaving ? 3.1 : 2.8) * (a.pace || 1) * Math.sqrt(this.speed) * 1.25; walking = true;
      while (step > 0 && a.path.length) { const [x, z] = a.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d <= step) { p.x = x; p.z = z; step -= d; a.path.shift(); } else { p.x += dx / d * step; p.z += dz / d * step; a.turn = Math.atan2(dx, dz); step = 0; } } }
    if (a.turn !== undefined) { let d = a.turn - a.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.g.rotation.y += d * Math.min(1, dt * 10); }
    a.phase += dt * (walking ? 10 : 2.4); const s = Math.sin(a.phase);
    if (walking) { a.legs[0].rotation.x = s * .7; a.legs[1].rotation.x = -s * .7; a.arms[0].rotation.x = a.carry ? -1.2 : -s * .6; a.arms[1].rotation.x = a.carry ? -1.2 : s * .6; p.y = Math.abs(s) * .05 * (a.bob || 1); }
    else { a.legs[0].rotation.x = a.legs[1].rotation.x = 0; p.y = 0; if (a.busy) { a.arms[0].rotation.x = -1.15 + Math.sin(a.phase * 3) * .2; a.arms[1].rotation.x = -1.15 - Math.sin(a.phase * 3.4) * .2; } else { a.arms[0].rotation.x = s * .06; a.arms[1].rotation.x = -s * .06; } }
    if (a.hop > 0) { a.hop -= dt; p.y = Math.sin(clamp(a.hop / .4, 0, 1) * Math.PI) * .34; } if (a.wave > 0) { a.wave -= dt; a.arms[1].rotation.x = 0; a.arms[1].rotation.z = 2.5 + Math.sin(this.t * 17) * .4; } else a.arms[1].rotation.z = 0;
    return walking;
  },
  staffStep(dt) {
    S.staff.forEach(p => {
      const should = S.phase === 'day' && here(p) && (p.lateTill || 0) <= S.min; let a = this.people.get(p.id);
      if (a && a.role !== p.role) { const at = a.g.position.clone(); this.removeStaff(p.id); a = this.addStaff(p); a.g.position.copy(at); }
      if (should && !a) a = this.addStaff(p); if (!a) return;
      let goal, spot;
      if (!should) goal = 'out'; else { if (a.breakTill && this.t > a.breakTill) a.breakTill = 0; if (!a.breakTill && this.n.rest.length && Math.random() < dt * .012) { a.breakTill = this.t + rnd(5, 9); a.rest = pick(this.n.rest); }
        const s = S.seat[p.id]; spot = a.breakTill ? a.rest : s && this.n.spots.find(q => q.room === s.room && q.i === s.i); goal = spot ? `${spot.x},${spot.z}` : 'roam'; }
      if (goal === 'roam') { a.busy = false; if (!a.path?.length && this.t > (a.wait || 0)) { a.wait = this.t + rnd(2, 5); const x = Math.floor(rnd(11, 19)), z = Math.floor(rnd(14, 17)); if (!this.n.block[z * GW + x]) a.path = this.route(a.g.position, x, z); } }
      else if (a.goal !== goal) { a.goal = goal; a.busy = false; a.path = goal === 'out' ? this.route(a.g.position, p.id % 2 ? -8 : 38, 19.2) : this.route(a.g.position, spot.x, spot.z); }
      const w = this.move(a, dt); if (!w && spot) { a.busy = !a.breakTill; a.turn = spot.face || 0; } if (!w && goal === 'out') this.removeStaff(p.id);
    });
  },
  custStep(dt) {
    const f = dt * Math.sqrt(Math.max(1, this.speed)); this.autoStep(f); this.doorStep(f);
    this.cust.forEach((c, id) => { if (c.leaving || c.stage === 'in' || c.stage === 'ride' || c.path?.length) return;
      if (c.cross) { c.held = (c.held || 0) + f; c.turn = Math.PI; if (c.held < 1.6 && this.cars.some(q => { const d = (15.2 - q.position.x) * Math.sign(q.userData.v); return d > -4.5 && d < 5 && !q.userData.stop; })) return; c.cross = false; c.path = [[c.gx, 18.9]]; return; } // look before crossing
      if (c.stage === 'street') { c.stage = 'door'; c.t = 0; c.turn = Math.PI; if (!this.calm) { c.wave = .62; } bus.emit('bell'); return; }
      c.t += f; if (c.t > (this.calm ? .1 : .6)) { c.stage = 'in'; c.wave = 0; c.hop = this.calm ? 0 : .4; } });
    this.cust.forEach((c, id) => { if (c.bye && !c.leaving && (c.seen || c.bye.t < this.t)) { this.float(c.bye.text, c.g.position.clone(), c.bye.cls, 1.6, c.bye.pic); this.leave(id, c.bye.happy); } });
    const wait = [...this.cust.values()].filter(c => !c.leaving && c.stage === 'in');
    wait.forEach((c, i) => { let q = this.n.cust[i]; if (!q) { const j = i - this.n.cust.length; q = { x: clamp(15 + (j % 2) * (j % 4 < 2 ? 1 : -1), 10, 20), z: 17 - Math.floor(j / 3) % 3 }; if (this.n.block[q.z * GW + q.x]) q = { x: 15, z: 17 }; } const goal = `${q.x},${q.z}`; if (c.goal !== goal) { c.goal = goal; c.path = this.route(c.g.position, q.x, q.z); } });
    this.cust.forEach((c, id) => { const w = this.move(c, dt); if (!w) { if (c.leaving) { wipe(c.g); this.cust.delete(id); } else { c.turn = Math.PI; if (c.stage === 'in' && c.goal) c.seen = true; } } });
  },

  // Labels that float over the scene ---------------------------------------
  float(text, pos, cls, life = 1.6, pic = '') { if (this.floats.length > 16) this.floats.shift().el.remove(); const el = document.createElement('div'); el.className = 'fl ' + cls; el.textContent = text; if (pic) el.insertAdjacentHTML('afterbegin', pic); this.layer.append(el); this.floats.push({ el, pos, life, max: life, y: cls === 'say' ? 2.05 : 1.9, rise: cls === 'say' ? 0 : 1 }); },
  say(id, text) { const a = this.people.get(id); if (a) this.float(text, a.g.position, 'say', 3.6); },
  screen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.camera); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.hh, v.z]; },
  ground(px, py) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / this.w * 2 - 1, 1 - py / this.hh * 2), this.camera); const v = new THREE.Vector3(); return r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v) ? v : null; },
  personAt(px, py) { let best = null, bd = 30; this.people.forEach((a, id) => { const p = a.g.position, s = this.screen(p.x, .95, p.z), d = Math.hypot(s[0] - px, (s[1] - py) * .7); if (d < bd) { bd = d; best = id; } }); return best; },
  setGhost(b) { this.ghost.clear(); this.ghostRoom && wipe(this.ghostRoom); this.ghostRoom = null; if (!b) return; const d = ROOMS[b.k], g = this.room({ ...b, id: 0, lv: b.lv || 1 }); g.position.y = .12; const ok = !b.why, m = new THREE.Mesh(new THREE.PlaneGeometry(d.w + .3, d.d + .3), new THREE.MeshBasicMaterial({ color: ok ? '#35c46a' : '#ff4b4b', transparent: true, opacity: .55, depthWrite: false })); m.userData.own = true; m.rotation.x = -Math.PI / 2; m.position.set(d.w / 2, -.04, d.d / 2); g.add(m); this.ghostRoom = g; this.scene.add(g); },
  highlight(r) { if (this.hl) { wipe(this.hl); this.hl = null; } if (!r) return; const d = ROOMS[r.k], e = new THREE.EdgesGeometry(new THREE.BoxGeometry(d.w + .1, 1.5, d.d + .1)); this.hl = new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: '#fff' })); this.hl.userData.own = true; this.hl.position.set(r.x + d.w / 2, .78, r.z + d.d / 2); this.scene.add(this.hl); },

  // Every frame -------------------------------------------------------------
  light() {
    const h = S ? (S.phase === 'night' ? 21.5 : S.min / 60) : 10.5, keys = [[5, '#f7b89a', .35, '#ffc79a'], [8, '#9ad6ea', .85, '#ffe3bd'], [13, '#8fd0ea', 1, '#fff4de'], [17, '#f3c79a', .85, '#ffc48a'], [19, '#d9808f', .42, '#ff9e78'], [21, '#2b2a5c', .16, '#9fa8ff'], [24, '#2b2a5c', .16, '#9fa8ff']];
    let i = keys.findIndex(k => k[0] > h); i = Math.max(1, i < 0 ? keys.length - 1 : i); const a = keys[i - 1], b = keys[i], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1), grey = S && S.weather === 'rain' && S.phase === 'day' ? .55 : S && S.weather === 'cloud' ? .2 : 0;
    const sky = new THREE.Color(a[1]).lerp(new THREE.Color(b[1]), t).lerp(new THREE.Color('#8b9bb0'), grey); this.scene.background.lerp(sky, .08); this.scene.fog.color.copy(this.scene.background);
    const p = a[2] + (b[2] - a[2]) * t; this.sun.intensity += (p * .86 * (1 - grey * .6) - this.sun.intensity) * .08; this.sun.color.set(a[3]).lerp(new THREE.Color(b[3]), t); this.hemi.intensity += (.32 + p * .3 - this.hemi.intensity) * .08;
    const ang = clamp((h - 6) / 14, .12, .88) * Math.PI; this.sun.position.set(15 + Math.cos(ang) * 26, 10 + Math.sin(ang) * 24, 9 + 17); const dark = clamp(1 - p * 1.5, 0, 1); this.lamps.forEach(l => l.intensity = dark * 1.5); const g = .82 + dark * .3; this.glow.color.setRGB(g, g, g);
  },
  frame(dt) {
    this.t += dt; const c = this.cam, still = !S;
    if (still) c.a = .62 + (this.calm ? 0 : Math.sin(this.t * .12) * .12);
    const cp = Math.cos(c.tilt), sp = Math.sin(c.tilt); this.camera.position.set(c.x + Math.sin(c.a) * cp * c.d, sp * c.d, c.z + Math.cos(c.a) * cp * c.d); this.camera.lookAt(c.x, .4, c.z);
    const off = this.shift || [0, 0]; this.camera.setViewOffset(this.w, this.hh, off[0], off[1], this.w, this.hh); this.camera.updateMatrixWorld();
    this.light(); let busy = false; this.cust.forEach(c => { const p = c.g.position; if (p.z > 20.2 && p.z < 27.1 && p.x > 11 && p.x < 20 && c.g.visible) busy = true; }); this.busy = busy;
    this.cars.forEach(q => { const u = q.userData, dir = Math.sign(u.v), gap = (15.2 - q.position.x) * dir - 4.2, ahead = this.cars.some(o => o !== q && o.userData.v * dir > 0 && (o.position.x - q.position.x) * dir > 0 && (o.position.x - q.position.x) * dir < 3.6); u.stop = (busy && gap > 0 && gap < 2.4) || ahead; u.k = (u.k ?? 1) + ((u.stop ? 0 : 1) - (u.k ?? 1)) * Math.min(1, dt * 9);
      q.position.x += u.v * u.k * dt * Math.min(2, Math.max(.6, this.speed)); if (q.position.x > 85) q.position.x = -60; if (q.position.x < -60) q.position.x = 85; });
    this.wet.visible = !!(S && S.weather === 'rain' && S.phase === 'day'); if (this.wet.visible) this.wet.position.y = -(this.t * 14 % 6);
    if (S) { const live = this.speed > 0 ? dt : 0; if (live || S.phase === 'night') { this.staffStep(dt); this.custStep(dt); }
      this.rooms.forEach(g => g.userData.line?.forEach((m, i) => { const u = (this.t * .35 * Math.min(2, this.speed) + i * .9) % 3.4; m.position.set(.5 + u, .66, 2.5); m.visible = S.phase === 'day'; })); }
    this.liveStep(dt);
    this.floats = this.floats.filter(f => { f.life -= dt; if (f.life <= 0) { f.el.remove(); return false; } const s = this.screen(f.pos.x, f.y + (1 - f.life / f.max) * f.rise, f.pos.z); f.el.style.transform = `translate(${s[0].toFixed(1)}px,${s[1].toFixed(1)}px) translate(-50%,-100%)`; f.el.style.opacity = Math.min(1, f.life * 2.5); return true; });
    this.r.render(this.scene, this.camera);
  }
};
bus.on('arrive', (id, ch) => { if (W.ready) W.addCust(id, ch); });
bus.on('served', (id, amt, sat, ch, p) => { const c = W.cust.get(id); if (c && !c.leaving) c.bye = { pic: p && Prod.svg(p), text: '+' + money(amt), cls: 'pay', happy: true, t: W.t + 12 }; }); // paid once they have walked in
bus.on('lost', (id, why) => { const c = W.cust.get(id); if (c && !c.leaving) { if (why !== 'close' && c.stage === 'in') W.float(why === 'stock' ? 'Sold out' : 'Too slow', c.g.position.clone(), 'bad'); W.leave(id); } });
bus.on('say', (id, t) => W.say(id, t)); bus.on('gone', id => W.removeStaff(id)); bus.on('world', () => W.rebuild());
