/* Lanthanoids (Class 12): the lanthanoid contraction, the twins of the 4d and 5d rows, the charges 2+, 3+ and 4+ and five missions. */


/* ===== models/helpers ===== */
/* x to the right, y up, z towards the viewer. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, X = LAB.c4 = { V: 0xffa51e, B: 0x2f7df0, F: 0x18c463, MU: 4e-7 * Math.PI };
  X.signed = (v, d, u = '') => (v > 10 ** -d / 2 ? '+' : '') + LAB.num(v, d) + u;
  /* best line through zero for points [x, y] */
  X.slope = L => { const d = L.reduce((t, p) => t + p[0] * p[0], 0); return d ? L.reduce((t, p) => t + p[0] * p[1], 0) / d : 0; };
  /* points noted by hand, kept for each sample. add(sample, x, y); of(sample) */
  X.points = () => { let L = []; return { add(k, x, y) { if (!L.some(p => p[0] === k && Math.abs(p[1] - x) < 1e-9)) L.push([k, x, y]); }, of: k => L.filter(p => p[0] === k).map(p => [p[1], p[2]]), clear() { L = []; }, key: k => L.filter(p => p[0] === k).map(p => p[1].toFixed(4)).join() }; };
  /* Hall probe: the tip is at the origin, the handle goes up and to the back. put([x, y, z]) */
  X.probe = root => { const g = new T.Group(), b = new K.Batch(); b.add(K.cyl(.0035, .0035, .12, 14), M.steel(), [0, .06, 0]).add(K.cyl(.012, .01, .1, 24), M.paint(0xf2a31c), [0, .16, 0]).add(new T.SphereGeometry(.0075, 20, 14), M.glow(0x6dffa8, 1.6), [0, 0, 0]).add(K.cyl(.0125, .0125, .008, 24), M.black(), [0, .108, 0]); b.build(g); root.add(g); g.put = p => g.position.set(...p); return g; };
  X.tick = (t, a, b) => LAB.ease(t, a, b);
  X.sup = LAB.supply;
  /* arrow on a drawn board, in parts of the board */
  X.ink = (c, W, H, x0, y0, x1, y1, col, w = .018) => { const a = Math.atan2((y1 - y0) * H, (x1 - x0) * W), X1 = x1 * W, Y1 = y1 * H, h = H * w * 3.6; c.strokeStyle = c.fillStyle = col; c.lineWidth = H * w; c.beginPath(); c.moveTo(x0 * W, y0 * H); c.lineTo(X1 - Math.cos(a) * h * .7, Y1 - Math.sin(a) * h * .7); c.stroke(); c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X1 - h * Math.cos(a - .45), Y1 - h * Math.sin(a - .45)); c.lineTo(X1 - h * Math.cos(a + .45), Y1 - h * Math.sin(a + .45)); c.fill(); };
  /* round coil of wire with its axis along 'x' or 'z' */
  X.hoop = (b, R, at, ax = 'z', turns = 4, r = .006) => { const rot = ax === 'z' ? [0, 0, 0] : [0, HP, 0]; for (let i = 0; i < turns; i++) { const d = (i - (turns - 1) / 2) * r * 1.5, p = at.slice(); p[ax === 'z' ? 2 : 0] += d; b.add(new T.TorusGeometry(R + (i % 2) * r * .8, r, 10, 90), M.copper(), p, rot); } };
})();

/* ===== own place: a study room with a window ===== */
/* The desk top is y = 0. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, w0 = LAB.where, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0, envMapIntensity: .35 }, o));
  const study = span => {
    const S = LAB.engine.stage(span), g = new T.Group(), root = S.root, b = new K.Batch(), Z = -1.25; root.add(g); LAB.bright = true; S.scene.background = new T.Color(0xe9dcc4); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xfff4e2); q.groundColor.setHex(0x8a6a48); q.intensity = .55; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff0d2); q.intensity = 1.15; } else q.intensity = .18; } });
    const plank = K.canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#9a6638' : '#8d5b30'; c.fillRect(0, i * h / 5, w, h / 5); for (let k = 0; k < 90; k++) { c.fillStyle = k % 2 ? 'rgba(42,22,6,.13)' : 'rgba(255,240,220,.09)'; c.fillRect(rnd(k, i) * w * 1.1 - 60, (i + rnd(k, i + 7)) * h / 5, 60 + 300 * rnd(k, i + 9), 1 + 2 * rnd(k, 3)); } c.fillStyle = 'rgba(42,22,6,.5)'; c.fillRect(0, i * h / 5, w, 2); } });
    const view = K.canvasTex(512, 384, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5aa6e6'); q.addColorStop(.7, '#d8eef8'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = ['#3f7a34', '#4f8c3c', '#6aa448'][i % 3]; c.beginPath(); c.arc(rnd(i, 1) * w, h * (.84 + .2 * rnd(i, 2)), 16 + 30 * rnd(i, 3), 0, 7); c.fill(); } });
    root.add(K.mesh(new T.BoxGeometry(3.4, .05, 1.5), new T.MeshStandardMaterial({ map: plank, roughness: .6, envMapIntensity: .3 }), [0, -.026, -.15], null, false), K.mesh(new T.PlaneGeometry(12, 5), std(0xdcc596), [0, 1.1, Z], null, false), K.mesh(new T.PlaneGeometry(1.15, .92), new T.MeshBasicMaterial({ map: view }), [-1.42, .98, Z + .012], null, false), K.mesh(new T.PlaneGeometry(12, 6).rotateX(-HP), std(0x7a5c40), [0, -.86, 0], null, false));
    const wt = std(0xf2ece0), wd = std(0x7a4c2a), col = [0xb8322a, 0x2f6fa8, 0xe0a828, 0x3f8a5a, 0x7a4a8a, 0xd8d0c0]; for (const y of [.5, 1.46]) b.add(K.box(1.27, .06, .07), wt, [-1.42, y, Z + .035]); for (const x of [-2.025, -1.42, -.815]) b.add(K.box(x === -1.42 ? .03 : .06, .92, .06), wt, [x, .98, Z + .03]); b.add(K.box(1.21, .03, .04), wt, [-1.42, .98, Z + .025]);
    for (const [y, x0, n] of [[.9, .32, 21], [1.36, .4, 15]]) { b.add(K.rbox(1.35, .03, .2, .006), wd, [.92, y, Z + .11]); let x = x0; for (let i = 0; i < n; i++) { const h = .2 + .1 * rnd(i, y), w = .032 + .024 * rnd(i, 2 + y); b.add(K.rbox(w, h, .15, .004), std(col[(i * 5 + n) % 6]), [x + w / 2, y + .015 + h / 2, Z + .11]); x += w + .003; } }
    b.add(K.lathe([[0, 0], [.045, 0], [.052, .14], [.047, .14], [.042, .012], [0, .012]], 30), std(0x2f8f8a), [-.95, 0, -.72]); [[0, .23, 0xe0b040], [.018, .25, 0xd8402c], [-.018, .21, 0x2f6fd0]].forEach(([x, h, c]) => K.rod(b, std(c), [-.95 + x, .02, -.72], [-.95 + x * 2.6, h, -.72 + x], .005)); for (let i = 0; i < 3; i++) b.add(K.rbox(.34 - i * .03, .035, .25, .005), std(col[i + 1]), [1.12 + i * .01, .018 + i * .036, -.8], [0, .1 - i * .12, 0]);
    return { scene: S.scene, root, s0: { root }, g, b };
  };
  LAB.where = (n, span, L, D) => n === 'study' ? study(span) : w0(n, span, L, D);
})();

/* ===== own place: a blacksmith's workshop ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, w0 = LAB.where, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o));
  const forge = span => {
    const S = LAB.engine.stage(span), g = new T.Group(), root = S.root, b = new K.Batch(), Z = -1.3; root.add(g); LAB.bright = true; S.scene.background = new T.Color(0x6a4a38); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xffe6cc); q.groundColor.setHex(0x5a3a28); q.intensity = .55; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xffe2bc); q.intensity = 1.1; } else q.intensity = .22; } });
    const brick = K.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#6e5a4c'; c.fillRect(0, 0, w, h); for (let j = 0; j < 14; j++) for (let i = -1; i < 14; i++) { const v = Math.round(26 * rnd(i * 17 + j, 3)); c.fillStyle = `rgb(${138 + v},${78 + v * .7 | 0},${56 + v * .5 | 0})`; c.fillRect(i * w / 13 + (j % 2) * w / 26 + 3, j * h / 14 + 3, w / 13 - 6, h / 14 - 6); } });
    const glow = K.canvasTex(256, 256, (c, w) => { const q = c.createRadialGradient(w / 2, w * .62, 4, w / 2, w * .62, w * .5); q.addColorStop(0, '#fff0b0'); q.addColorStop(.3, '#ffa02e'); q.addColorStop(.7, '#a82e0a'); q.addColorStop(1, '#240a04'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
    root.add(K.mesh(new T.PlaneGeometry(8, 3.6), std(0xffffff, { map: brick }), [0, .9, Z], null, false), K.mesh(new T.PlaneGeometry(12, 6).rotateX(-HP), std(0x4a4038), [0, -.86, 0], null, false), K.mesh(new T.PlaneGeometry(.62, .46), new T.MeshBasicMaterial({ map: glow }), [-1.12, .42, Z + .33], null, false));
    const st = std(0x86786a), dk = std(0x33302e, { metalness: .5, roughness: .55 }), wd = std(0x7a4c2a), tp = std(0x8d5b30, { roughness: .7 }); for (let i = 0; i < 4; i++) b.add(K.rbox(3.2, .05, .27, .006, 1), i % 2 ? tp : wd, [0, -.026, (i - 1.5) * .28]); for (const x of [-1.4, 1.4]) b.add(K.box(.1, .8, .1), wd, [x, -.45, .3]).add(K.box(.1, .8, .1), wd, [x, -.45, -.3]);
    b.add(K.box(.94, .22, .5), st, [-1.12, .08, Z + .26]).add(K.box(.16, .5, .5), st, [-1.51, .42, Z + .26]).add(K.box(.16, .5, .5), st, [-.73, .42, Z + .26]).add(K.box(1.02, .14, .54), st, [-1.12, .73, Z + .27]).add(K.box(.6, 1.2, .3), st, [-1.12, 1.4, Z + .15]);
    b.add(K.rbox(1.5, .05, .04, .006), wd, [.75, 1.06, Z + .03]); for (let i = 0; i < 6; i++) { const x = .16 + i * .235, L = .3 + .1 * rnd(i, 2); b.add(K.cyl(.011, .013, L, 12), i % 2 ? wd : dk, [x, 1.0 - L / 2, Z + .07]).add(i % 2 ? K.rbox(.13, .055, .055, .008) : new T.TorusGeometry(.035, .009, 8, 24), dk, [x, 1.0 - L - (i % 2 ? 0 : .03), Z + .07]); }
    return { scene: S.scene, root, s0: { root }, g, b };
  };
  LAB.where = (n, span, L, D) => n === 'forge' ? forge(span) : w0(n, span, L, D);
})();

/* ===== own place: a bright museum hall ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, w0 = LAB.where, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o));
  const hall = span => {
    const S = LAB.engine.stage(span), g = new T.Group(), root = S.root, b = new K.Batch(), Z = -.5; root.add(g); LAB.bright = true; S.scene.background = new T.Color(0xcfdde6); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xffffff); q.groundColor.setHex(0xa08a70); q.intensity = .62; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff6e6); q.intensity = 1.1; } else q.intensity = .2; } });
    const wall = K.canvasTex(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1f4a63'); q.addColorStop(1, '#3f728c'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = w * (.2 + .3 * i), r = c.createRadialGradient(x, 0, 10, x, 0, h * .95); r.addColorStop(0, 'rgba(255,246,220,.42)'); r.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); } }), floor = K.canvasTex(1024, 512, (c, w, h) => { for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) { const v = Math.round(20 * rnd(i * 7 + j, 2)); c.fillStyle = `rgb(${176 + v},${134 + v},${92 + v})`; c.fillRect(i * w / 6 + (j % 2) * w / 12 + 1, j * h / 8 + 1, w / 6 - 2, h / 8 - 2); } });
    root.add(K.mesh(new T.PlaneGeometry(7, 3.2), std(0xffffff, { map: wall }), [0, 1.5, Z], null, false), K.mesh(new T.PlaneGeometry(7, 3.4).rotateX(-HP), std(0xffffff, { map: floor, roughness: .5 }), [0, 0, Z + 1.7], null, false)); b.add(K.box(7, .09, .02), std(0xf2ece0), [0, .045, Z + .01]);
    for (const x of [-1.38, 1.38]) { b.add(K.lathe([[0, 0], [.1, 0], [.14, .24], [.15, .24], [.15, .27], [.12, .27], [0, .25]], 30), std(0xf2ece0, { roughness: .4 }), [x, 0, -.3]); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = .25 + .35 * rnd(i, 4); K.rod(b, std([0x3f8a3a, 0x4f9a44, 0x2f7a34][i % 3]), [x, .25, -.3], [x + q * .55 * Math.cos(a), .3 + .42 * (1.1 - q), -.3 + q * .4 * Math.sin(a)], .011); b.add(new T.SphereGeometry(.055, 12, 8), std([0x3f8a3a, 0x4f9a44, 0x2f7a34][i % 3]), [x + q * .55 * Math.cos(a), .3 + .42 * (1.1 - q), -.3 + q * .4 * Math.sin(a)], [0, a, .5], [1.5, .35, .8]); } }
    return { scene: S.scene, root, s0: { root }, g, b };
  };
  LAB.where = (n, span, L, D) => n === 'hall' ? hall(span) : w0(n, span, L, D);
})();

/* ===== every control gives the picture its full time ===== */
/* A control or button that is used shortly before a run ends would stop the movement halfway. Here each use starts the time again. */
(function () {
  const act = LAB.act;
  LAB.act = cfg => { if (cfg.live !== 2) return act(cfg); const make = cfg.make; return act(Object.assign({}, cfg, { make(s, B) { const o = make(s, B), p = o.onParam, a = o.action, again = () => { s.t = s.ON; s.done = false; }; o.onParam = k => { if (p) p(k); if (s.t) again(); }; if (a) o.action = (k, v) => { const r = a(k, v); again(); LAB.app.playing = true; return r; }; return o; } })); };
})();

/* ===== models/helpers of this lab ===== */
(function () {
  const K = LAB.kit, T = THREE, X = LAB.c4;
  X.OK = 0x1f8f54; X.LN = 0x23a86a;
  X.std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .5, envMapIntensity: .4 }, o));
  X.panel = (root, x, y, w, h, c, z = -.03) => { const m = K.mesh(K.rbox(w, h, .02, .012), X.std(c, { roughness: .6 }), [x, y, z]); root.add(m); return m; };
  /* clear ball of an ion or atom: put(radius, colour, opacity) */
  X.orb = (root, pos, op = .5, order = 4) => { const m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: .8, transparent: op < 1, opacity: op, depthWrite: op === 1, emissiveIntensity: .22 }), g = K.mesh(new T.SphereGeometry(1, 52, 36), m, pos, null, op === 1); if (op < 1) g.renderOrder = order; root.add(g); g.put = (r, c) => { g.visible = r > .001; g.scale.setScalar(Math.max(r, .001)); m.color.setHex(c); m.emissive.setHex(c); }; return g; };
  /* smooth value that keeps the picture running until it is there */
  X.soft = (o, k, v, e = .0005) => { const q = LAB.glide(o, k, v, e); if (Math.abs(q - v) > e) LAB.moving = true; return q; };
  X.ion = (e, q) => e + (q > 1 ? LAB.sup(q) : '') + '⁺';
})();

/* ===== tab: the great squeeze ===== */
/* Radii of the ions Ln³⁺ in pm, NCERT Class 12 */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, R = [106, 103, 101, 99, 98, 96, 95, 94, 92, 91, 89, 88, 87, 86, 85], N = 15, xs = R.map((_, i) => -.868 + .124 * i), Y = r => .09 + Math.max(0, r - 70) * .0082, sy = n => LAB.SY[56 + n], nm = n => LAB.FULL[56 + n], BIG = .0017;
  LAB.act({
    nav: 'The great squeeze', title: 'Fifteen ions in a row', live: 2, startLabel: 'Run', hold: 3.4, place: 'study', cam: { target: [0, .485, 0], dir: [.02, .06, 1], w: 1.94, wNarrow: 1.94, h: 1.08 },
    explain: 'From lanthanum to lutetium each ion gets one more proton and one more 4f electron. Do the ions grow, stay or shrink? Guess how many picometres they lose. Then walk along the row.',
    params: [{ key: 'g', type: 'range', label: 'My guess: total loss', min: 0, max: 36, step: 1, dec: 0, unit: 'pm', def: 0 }, { key: 'n', type: 'range', label: 'Ion', min: 1, max: N, step: 1, dec: 0, unit: '', def: 1, fmt: v => X.ion(sy(v), 3) }, { key: 'k', type: 'choice', label: 'The 4f electrons shield', def: 'real', options: P(['real', 'Badly (real)'], ['all', 'Perfectly']) }, { key: 'w', type: 'pad', label: 'Notebook', options: P(['rec', 'Record ion']) }],
    reads: [{ k: 'i', label: 'Ion', c: 'net' }, { k: 'r', label: 'Radius', c: 'amber' }, { k: 'f', label: 'Protons, 4f electrons' }, { k: 'd', label: 'Smaller than La³⁺ by', c: 'cyan' }], table: true,
    steps: ['Set your guess. The red bar shows where lutetium would end.', 'Move the slider Ion slowly to the right and watch the stairs and the big ball.', 'At lutetium compare with your guess. Record the first, the middle and the last ion.', 'Now switch to Perfectly. What would the row look like then?'],
    remember: ['From La³⁺ (106 pm) to Lu³⁺ (85 pm) the ions shrink. This is the lanthanoid contraction.', 'Each step is small, but 14 steps add up to 21 pm.', '4f electrons shield the nuclear charge badly.', 'So the nucleus pulls all outer electrons closer, step by step.'],
    auto: [{ set: { n: 1, k: 'real' }, say: 'La³⁺ has no 4f electron. Its radius is 106 pm.' }, { set: { n: 8, k: 'real' }, say: 'Gd³⁺: 7 protons more, 7 electrons in 4f. Only 94 pm are left.' }, { set: { n: 15, k: 'real' }, say: 'Lu³⁺: 85 pm. The row has lost 21 pm.' }, { set: { n: 15, k: 'all' }, say: 'Perfect shielding: nothing would shrink. But 4f shields badly!' }],
    note: 'Radii of the 3+ ions from the NCERT book. It has no value for Lu³⁺: 85 pm continues the row. Columns start at 70 pm. Perfect shielding is a thought model.', start: { g: 0, n: 1, k: 'real' },
    make(s, { root, b }) {
      const o = {}, seen = { n: 1 }, BX = [-.64, .64], BY = .76, pad = BX.map(x => { X.panel(root, x, BY, .5, .44, 0x2b6f92, -.24); return x; }), la = X.orb(root, [BX[0], BY, 0], .5), me = X.orb(root, [BX[1], BY, 0], .55, 5), ghost = X.orb(root, [BX[1], BY, 0], .2, 4), nuc = BX.map(x => X.orb(root, [x, BY, 0], 1)), dots = LAB.balls(root, 14, .014, 0x2fe07a, 1), card = LAB.card(root, .62, .34, 760), cols = xs.map((x, i) => { const c = K.mesh(K.rbox(.1, 1, .11, .008), X.std(LAB.mix(0x35c27a, 0x1a6fb0, i / 14))), q = X.orb(root, [x, 0, 0], 1), t = LAB.card(root, .112, .078, 200); root.add(c); t.position.set(x, .045, .085); return { c, q, t, x }; });
      card.position.set(0, BY, -.03); b.add(K.rbox(1.9, .02, .24, .006), M.wood(), [0, .0, 0]); for (const x of [...BX, 0]) b.add(K.cyl(.01, .01, BY, 14), M.steel(), [x, BY / 2, -.25]); const bar = K.mesh(K.rbox(1.88, .008, .012, .003), new T.MeshBasicMaterial({ color: 0xe01f3c }), [0, 0, .075], null, false); root.add(bar);
      const r = n => s.P.k === 'all' ? R[0] : R[n - 1], auto = () => LAB.app.mode === 'auto';
      return {
        tmax: 6, rad: () => r(s.P.n), lost: () => R[0] - r(s.P.n), f: () => s.P.n - 1, seen: () => seen.n, clock: () => X.ion(sy(s.P.n), 3), onParam(k) { if (k === 'n') seen.n = Math.max(seen.n, s.P.n); }, clear() { s.rows.length = 0; seen.n = s.P.n; },
        action() { const p = s.P; s.note([X.ion(sy(p.n), 3), 56 + p.n + '', p.n - 1 + '', r(p.n) + ' pm' + (p.k === 'all' ? ' (model)' : '')]); },
        sync() {
          const p = s.P, top = auto() ? p.n : Math.max(seen.n, p.n), c0 = 0x35c27a, rr = X.soft(o, 'r', r(p.n) * BIG); la.put(R[0] * BIG, 0x35c27a); me.put(rr, 0xffae14); ghost.put(R[0] * BIG, 0xffffff); nuc[0].put(.04, 0xe2304a); nuc[1].put(.04 * Math.cbrt((56 + p.n) / 57) * (1 + .012 * (p.n - 1)), 0xe2304a); dots.put(Array.from({ length: p.n - 1 }, (_, i) => { const a = i * 2.4 + s.k * .5, e = Math.acos(1 - 2 * (i + .5) / Math.max(1, p.n - 1)), q = rr * .66; return [BX[1] + q * Math.sin(e) * Math.cos(a), BY + q * Math.cos(e), q * Math.sin(e) * Math.sin(a) + .02]; }));
          cols.forEach((c, i) => { const on = i + 1 <= top, h = X.soft(o, i, on ? Y(r(i + 1)) - .02 : .001), cr = r(i + 1) / 106 * .058; c.c.visible = h > .004; c.c.scale.y = Math.max(h, .001); c.c.position.set(c.x, .01 + h / 2, 0); c.q.visible = on; if (on) { c.q.put(cr, i + 1 === p.n ? 0xffc21a : LAB.mix(c0, 0x1a6fb0, i / 14)); c.q.position.y = .01 + h + cr; } c.t.put('', sy(i + 1), '', i + 1 === p.n ? 0xb86a06 : on ? 0x1d7a50 : 0x44596c); });
          bar.visible = p.g > 0 && !auto(); bar.position.y = Y(106 - p.g) - .01; card.put(nm(p.n) + ', Z = ' + (56 + p.n), X.ion(sy(p.n), 3), r(p.n) + ' pm' + (p.k === 'all' ? ', model' : ''), p.k === 'all' ? 0x6a3aa8 : 0x14663a);
        },
        read() {
          const p = s.P, d = R[0] - r(p.n), n = nm(p.n).toLowerCase(), G = Math.abs(p.g - 21), one = p.n > 1 ? R[p.n - 2] - R[p.n - 1] : 0;
          const v = p.k === 'all' ? ['equation', 'A thought model: nothing shrinks', 'If each 4f electron hid one proton completely, all ions would stay at about 106 pm. Nature is different.'] : p.n === N ? ['equation rest', 'The whole row has lost 21 pm', `${p.g && !auto() ? (G === 0 ? 'Your guess was exact! ' : G <= 3 ? `Very close, you said ${p.g} pm. ` : `You said ${p.g} pm. `) : ''}Many small steps add up. This is the lanthanoid contraction.`] : p.n === 1 ? ['equation', 'La³⁺: the largest ion, 106 pm', auto() || p.g ? 'It has no 4f electron yet. Walk along the row and add one proton and one electron each time.' : 'How much smaller will lutetium be? Set your guess first. Then walk along the row.'] : ['equation', `${X.ion(sy(p.n), 3)}: ${d} pm smaller than La³⁺`, `The last step cost only ${one} pm. ${p.n - 1} more ${p.n === 2 ? 'proton pulls' : 'protons pull'}, and the 4f electrons shield badly.`];
          return { r: { i: nm(p.n), r: r(p.n) + ' pm', f: 56 + p.n + ', ' + (p.n - 1), d: d + ' pm' }, verdict: v, table: LAB.rec(s, ['Ion', 'Protons', '4f', 'Radius'], 'Record one') };
        },
        labels: [{ text: 'La³⁺', at: v => v.set(BX[0], BY - .18, .12), pr: 5, lift: -4 }, { cls: 'gold', text: () => s.P.n > 1 ? X.ion(sy(s.P.n), 3) : '', at: v => v.set(BX[1], BY - .18, .12), pr: 5, lift: -4 }, { cls: 'amber', text: () => s.P.g > 0 && !auto() ? 'my guess' : '', at: v => v.set(xs[13], bar.position.y, .08), pr: 7, lift: 10 }]
      };
    }
  });
})();

/* ===== tab: the twins ===== */
/* Metallic radii in pm and densities in g/cm³ (rounded) of the groups 4 to 11 */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE;
  const G = { 4: [[22, 147, 4.5], [40, 160, 6.5], [72, 159, 13.3]], 5: [[23, 135, 6.1], [41, 146, 8.6], [73, 146, 16.6]], 6: [[24, 129, 7.2], [42, 139, 10.2], [74, 139, 19.3]], 7: [[25, 137, 7.4], [43, 136, 11.5], [75, 137, 21.0]], 8: [[26, 126, 7.9], [44, 134, 12.4], [76, 135, 22.6]], 9: [[27, 125, 8.9], [45, 134, 12.4], [77, 136, 22.6]], 10: [[28, 125, 8.9], [46, 137, 12.0], [78, 138, 21.5]], 11: [[29, 128, 8.9], [47, 144, 10.5], [79, 144, 19.3]] }, COL = [0x3f8cf0, 0xf0960c, 0x1fa862], XS = [-.6, 0, .6], BY = .66, k = .00118;
  LAB.act({
    nav: 'The twins', title: 'How large is the third atom?', live: 2, startLabel: 'Run', hold: 3.6, place: 'forge', cam: { target: [0, .41, 0], dir: [.02, .1, 1], w: 1.88, wNarrow: 1.84, h: 1.14 },
    explain: 'Three metals of one group: rows 3d, 4d and 5d. The second atom is usually larger than the first. Guess the radius of the third one. Then show it, and weigh 1 cm³ of each metal.',
    params: [{ key: 'q', type: 'range', label: 'Group', min: 4, max: 11, step: 1, dec: 0, unit: '', def: 4, fmt: v => v + ': ' + G[v].map(a => LAB.SY[a[0]]).join(', ') }, { key: 'r', type: 'range', label: 'My guess for 5d', min: 120, max: 200, step: 1, dec: 0, unit: 'pm', def: 120 }, { key: 'w', type: 'pad', label: 'Experiment', options: P(['show', 'Show 5d'], ['mass', 'Weigh 1 cm³']) }],
    reads: [{ k: 'a', label: '3d atom' }, { k: 'b', label: '4d atom', c: 'amber' }, { k: 'c', label: '5d atom', c: 'net' }, { k: 'm', label: '1 cm³ of 4d and 5d', c: 'cyan' }], table: true,
    steps: ['Group 4: Ti has 147 pm, Zr has 160 pm. Guess hafnium and press Show 5d.', 'Weigh 1 cm³ of zirconium and of hafnium. Same size, same mass?', 'Try the groups 5 and 6. Can you guess the third atom now?', 'Which 14 elements stand between the 4d and the 5d metals, and what did they do?'],
    remember: ['Zr 160 pm and Hf 159 pm: almost the same size.', '14 lanthanoids stand before hafnium. Their contraction cancels the growth.', 'Twins have similar chemistry. They occur together and are hard to separate.', 'Same size, but far heavier atoms: 5d metals have about twice the density.'],
    auto: [{ set: { q: 4, r: 173, on: 0, we: 0 }, say: 'Ti 147 pm, Zr 160 pm. The next one should be about 173 pm?' }, { set: { q: 4, r: 173, on: 1, we: 0 }, say: 'Surprise: hafnium has only 159 pm. It is a twin of zirconium!' }, { set: { q: 4, r: 173, on: 1, we: 1 }, say: 'The same size, but 1 cm³ weighs 13.3 g and not 6.5 g.' }, { set: { q: 6, r: 139, on: 1, we: 1 }, say: 'Molybdenum and tungsten are twins too: both 139 pm.' }],
    note: 'Radii of the atoms in the metal. Radii and densities are rounded. The balls are about 1.2 billion times larger than the atoms.', start: { q: 4, r: 120, on: 0, we: 0 },
    make(s, { root, b }) {
      const o = {}, done = {}, rd = { 4: 1 }, ball = XS.map(x => X.orb(root, [x, BY, 0], 1)), ghost = X.orb(root, [XS[2], BY, 0], .42, 5), cards = XS.map((x, i) => { X.panel(root, x, BY, .54, .5, [0x23507c, 0x7a4c12, 0x1c5f40][i], -.24); b.add(K.cyl(.012, .012, BY, 14), M.steel(), [x, BY / 2, -.25]); const c = LAB.card(root, .44, .19, 560); c.position.set(x, .35, .0); return c; }), sc = XS.map(x => LAB.scales(root, b, x, .12, .34)), cube = XS.map((x, i) => { const c = K.mesh(K.rbox(.09, .09, .09, .006), new T.MeshStandardMaterial({ color: [0xb9c6d4, 0xd9d2c4, 0xaab4bd][i], metalness: .85, roughness: .28, envMapIntensity: 1.1 }), [x, .13, .14]); root.add(c); return c; }), ring = K.mesh(new T.TorusGeometry(1, .03, 10, 90), new T.MeshBasicMaterial({ color: 0xd9a8ff }), [XS[2], BY, 0], null, false); root.add(ring);
      const line = [1, -1].map(() => { const m = K.mesh(K.rbox(1.02, .007, .007, .002), new T.MeshBasicMaterial({ color: 0xffe08a }), [.3, 0, .0], null, false); root.add(m); return m; }), row = () => G[s.P.q], on = () => !!s.P.on, near = () => Math.abs(s.P.r - row()[2][1]), name = i => LAB.FULL[row()[i][0]];
      return {
        tmax: 6, row, near, shown: on, score: () => Object.values(done).filter(v => v <= 5).length, clock: () => 'group ' + s.P.q, manual() { Object.assign(s.P, { q: 4, r: 120, on: 0, we: 0 }); }, clear() { s.rows.length = 0; for (const e in done) delete done[e]; },
        onParam(e) { if (e === 'q') { s.P.on = s.P.we = 0; } if (e === 'r' && s.P.on) { s.P.on = s.P.we = 0; } s.ask = 0; },
        action(e, v) { const p = s.P; s.ask = 0; if (v === 'show') { if (p.on) return; if (p.r === 120) { s.ask = 1; return; } p.on = 1; if (done[p.q] === undefined) done[p.q] = near(); s.note([p.q + '', LAB.SY[row()[1][0]] + ' ' + row()[1][1], LAB.SY[row()[2][0]] + ' ' + row()[2][1], p.r + ' pm']); } else { if (!p.on) { s.ask = 2; return; } p.we = 1; } },
        sync() {
          const p = s.P, q = row(); q.forEach(([Z, r, d], i) => { const vis = i < 2 || on(); ball[i].put(X.soft(o, 'b' + i, vis ? r * k : .03), vis ? COL[i] : 0x5a4a8a); cards[i].put(LAB.FULL[Z], LAB.SY[Z], vis ? r + ' pm' : 'how large?', [0x1c4f86, 0x96580a, 0x17693f][i]); sc[i].show(p.we ? LAB.num(d, 1) + ' g' : '– g'); cube[i].visible = true; cube[i].position.y = X.soft(o, 'c' + i, p.we ? .124 : .17); }); ghost.put(on() ? 0 : X.soft(o, 'g', p.r * k), 0xe7c8ff); ring.visible = on(); ring.scale.setScalar(p.r * k); line.forEach((m, i) => { m.position.y = BY + (i ? -1 : 1) * X.soft(o, 'l', q[1][1] * k); });
        },
        read() {
          const p = s.P, q = row(), n = [0, 1, 2].map(i => name(i)), low = n.map(x => x.toLowerCase()), d = q[2][1] - q[1][1], step = q[1][1] - q[0][1], f = q[2][2] / q[1][2], e = near(), a = LAB.app.mode === 'auto';
          const v = s.ask === 1 ? ['equation', 'Guess first', `Move the slider. ${n[0]} has ${q[0][1]} pm and ${low[1]} has ${q[1][1]} pm. What comes next?`] : s.ask === 2 ? ['equation', 'Show the 5d metal first', 'You need all three metals for the scales.'] : p.we ? ['equation rest', `Same size, ${LAB.num(f, 1)} times the mass`, `1 cm³ of ${low[1]} weighs ${LAB.num(q[1][2], 1)} g, of ${low[2]} ${LAB.num(q[2][2], 1)} g. The atoms are as large, but much heavier.`] : on() ? [e <= 5 || a ? 'equation rest' : 'equation', e <= 5 && !a ? `Well guessed: ${q[2][1]} pm` : `Surprise: only ${q[2][1]} pm`, `${n[2]} is ${d === 0 ? 'exactly as large as' : Math.abs(d) + ' pm ' + (d < 0 ? 'smaller' : 'larger') + ' than'} ${low[1]}. The 14 lanthanoids before the 5d metals have shrunk the atoms.`] : ['equation', `How large is the 5d atom?`, `${n[0]} ${q[0][1]} pm, ${low[1]} ${q[1][1]} pm: ${step > 0 ? step + ' pm more' : 'about the same'}. What do you expect for the third one?`];
          return { r: { a: LAB.SY[q[0][0]] + ' ' + q[0][1] + ' pm', b: LAB.SY[q[1][0]] + ' ' + q[1][1] + ' pm', c: on() ? LAB.SY[q[2][0]] + ' ' + q[2][1] + ' pm' : '?', m: p.we ? LAB.num(q[1][2], 1) + ' g, ' + LAB.num(q[2][2], 1) + ' g' : 'not weighed' }, verdict: v, table: LAB.rec(s, ['Group', '4d, pm', '5d, pm', 'My guess'], 'Show one') };
        },
        labels: [...['3d', '4d', '5d'].map((t, i) => ({ cls: ['cyan', 'gold', 'net'][i], text: t, at: v => v.set(XS[i] - .2, BY + .2, -.2), pr: 5, lift: 0 })), { text: () => s.P.r > 120 && !(on() && near() < 6) ? 'my guess' : '', at: v => v.set(XS[2], BY + s.P.r * k, 0), pr: 6, lift: 10 }]
      };
    }
  });
})();

/* ===== tab: home is +3 ===== */
/* Each lanthanoid: 4f electrons for the charges 2, 3 and 4, and the other common charge, if there is one */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, E = [['La', 0, 0], ['Ce', 1, 4], ['Eu', 6, 2], ['Gd', 7, 0], ['Tb', 8, 4], ['Ho', 10, 0], ['Yb', 13, 2], ['Lu', 14, 0]], XS = [-.62, 0, .62], C = [2, 3, 4], sp = f => f === 0 ? 'empty' : f === 7 ? 'half filled' : f === 14 ? 'full' : '';
  const f4 = (m, q) => E[m][1] + 3 - q, txt = (m, q) => { const e = E[m][0], f = f4(m, q); return e === 'La' && q === 4 ? 'not possible' : e === 'La' && q === 2 ? '4f⁰ 5d¹' : e === 'Gd' && q === 2 ? '4f⁷ 5d¹' : e === 'Lu' && q === 2 ? '4f¹⁴ 5d¹' : '4f' + LAB.sup(f); }, box = (m, q) => E[m][0] === 'La' ? 0 : E[m][0] === 'Gd' && q === 2 ? 7 : Math.min(14, f4(m, q)), dif = (m, q) => E[m][0] === 'La' && q !== 3 || E[m][0] === 'Lu' && q === 2 || E[m][0] === 'Gd' && q === 2;
  LAB.act({
    nav: 'Home is +3', title: 'Who leaves home?', live: 2, startLabel: 'Run', hold: 3.6, place: 'hall', cam: { target: [0, .445, 0], dir: [.02, .08, 1], w: 1.94, wNarrow: 1.94, h: 1.16 },
    explain: 'All lanthanoids feel at home with the charge 3+. A few also live as 2+ or 4+. Compare the 4f boxes: empty, half filled and full are special. Predict who leaves home, and how it gets back.',
    params: [{ key: 'm', type: 'range', label: 'Metal', min: 0, max: 7, step: 1, dec: 0, unit: '', def: 0, fmt: v => LAB.FULL[LAB.zOf(E[v][0])] }, { key: 'j', type: 'choice', label: 'It also lives as', def: '', options: P([2, '2+'], [0, 'Only 3+'], [4, '4+']) }, { key: 'w', type: 'pad', label: 'How does it get home?', options: P(['give', 'Gives e⁻'], ['take', 'Takes e⁻']) }],
    reads: [{ k: 'h', label: 'At home, 3+', c: 'net' }, { k: 'x', label: 'Away from home', c: 'amber' }, { k: 'u', label: 'Its job', c: 'cyan' }, { k: 'f', label: 'Metals solved' }], table: true,
    steps: ['Cerium: look at the three boards. Which one has an empty, half filled or full 4f?', 'Choose 2+, Only 3+ or 4+. If you are right, the ion moves there.', 'How does it get home to 3+: does it give an electron or take one?', 'Try all eight metals. Who never leaves home, and why?'],
    remember: ['+3 is the common oxidation state of all lanthanoids.', 'Ce⁴⁺ (4f⁰) takes an electron: a strong oxidising agent.', 'Eu²⁺ (4f⁷) and Yb²⁺ (4f¹⁴) give an electron: reducing agents.', 'Tb⁴⁺ has 4f⁷, half filled. It is an oxidising agent like Ce⁴⁺.'],
    auto: [{ set: { m: 1, at: 4 }, say: 'Cerium leaves home: Ce⁴⁺ has an empty 4f subshell.' }, { set: { m: 1, at: 3 }, say: 'Ce⁴⁺ takes an electron and is home again: an oxidising agent.' }, { set: { m: 2, at: 2 }, say: 'Europium goes the other way: Eu²⁺ is half filled, 4f⁷.' }, { set: { m: 3, at: 3 }, say: 'Gadolinium stays. At home it is already half filled.' }],
    note: 'Only the best known cases. Samarium (2+) and praseodymium (4+) also leave home, without 4f⁰, 4f⁷ or 4f¹⁴.', start: { m: 0, j: '', at: 3 },
    make(s, { root, b }) {
      const o = {}, done = {}, H = [.16, .1, .16], bx = .064, B = XS.map((x, i) => { X.panel(root, x, .815, .6, .36, [0x8a5a10, 0x1c6b46, 0x6a3a98][i], -.16); const rk = LAB.rack(root, b, x - .19, -.13, [['4f', 7]], { box: bx, y: { '4f': .735 }, x: { '4f': 0 } }), c = LAB.card(root, .5, .18, 620); c.position.set(x, .885, -.13); b.add(K.cyl(.01, .01, .7, 12), M.steel(), [x, .35, -.17]).add(K.cyl(.2, .215, H[i], 52), X.std([0xe0900c, 0x25a065, 0x8a4fd0][i]), [x, H[i] / 2, .05]); return { rk, c }; });
      const roof = K.mesh(new T.ConeGeometry(.27, .14, 4).rotateY(Math.PI / 4), X.std(0xd8344f), [0, .565, .05]); root.add(roof); for (const x of [-.165, .165]) b.add(K.cyl(.013, .013, .4, 14), X.std(0xf2ece0), [x, .3, .05]); b.add(K.rbox(1.9, .014, .5, .006), M.wood(), [0, -.006, .05]);
      const ball = X.orb(root, [0, 0, 0], 1), tag = LAB.card(root, .24, .115, 360), e1 = LAB.balls(root, 1, .03, 0xffe04a, 1), m0 = () => E[s.P.m], solved = () => Object.keys(done).length, at = () => C.indexOf(s.P.at);
      return {
        tmax: 6, f: q => box(s.P.m, q), other: () => m0()[2], at: () => s.P.at, solved, clock: () => LAB.app.mode === 'auto' ? LAB.SY[LAB.zOf(m0()[0])] : solved() + ' of 8 solved', manual() { Object.assign(s.P, { m: 0, j: '', at: 3 }); s.res = ''; }, clear() { s.rows.length = 0; for (const k in done) delete done[k]; s.res = ''; s.P.j = ''; s.P.at = 3; },
        onParam(k) { const p = s.P, [e, , q] = m0(); if (k === 'm') { p.j = ''; p.at = 3; s.res = ''; } if (k === 'j') { p.at = 3; if (p.j === q) { s.res = q ? 'away' : 'stay'; p.at = q || 3; if (!q && !done[e]) { done[e] = 1; s.note([LAB.FULL[LAB.zOf(e)], txt(p.m, 3), 'only 3+', 'none']); } } else s.res = q ? p.j === 0 ? 'miss' : 'wrong' : 'never'; } },
        action(k, v) { const p = s.P, [e, , q] = m0(); if (p.at === 3) { s.res = s.res === 'back' ? 'back' : 'home'; return; } const ok = v === (q === 4 ? 'take' : 'give'); if (!ok) { s.res = 'badway'; return; } s.fl = s.k; s.dir = q === 4 ? 1 : -1; s.from = C.indexOf(q); p.at = 3; s.res = 'back'; if (!done[e]) { done[e] = 1; s.note([LAB.FULL[LAB.zOf(e)], X.ion(e, q) + ' ' + txt(p.m, q), v === 'take' ? 'takes e⁻' : 'gives e⁻', v === 'take' ? 'oxidising' : 'reducing']); } },
        sync() {
          const p = s.P, i = at(), e = m0()[0], x = X.soft(o, 'x', XS[i], .002), u = K.clamp(Math.abs(x - XS[i]) / .62, 0, 1), r = .118 + .008 * (3 - p.at), y = .1 + .06 * Math.min(1, Math.abs(x) / .62) + r + .16 * Math.sin(Math.PI * u); ball.put(X.soft(o, 'r', r), p.at === 3 ? 0x2fc47a : p.at === 2 ? 0xffa51e : 0xa868f0); ball.position.set(x, y, .05); tag.position.set(x, .078, .285); tag.put('', X.ion(e, p.at), '', p.at === 3 ? 0x17693f : p.at === 2 ? 0x96580a : 0x5f2f9c);
          B.forEach((q, j) => { const c = C[j], f = box(p.m, c), here = j === i; q.rk.put({ '4f': LAB.hund(f, 7) }, sp(f) && !dif(p.m, c) ? '4f' : ''); q.c.put(X.ion(e, c), txt(p.m, c), sp(f) && !dif(p.m, c) ? sp(f) : '', here ? 0xb86a06 : [0x5c3d0c, 0x124a30, 0x45246a][j]); });
          const w = s.fl === undefined ? 9 : (s.k - s.fl) / 1.1, a = s.dir > 0 ? 1 - w : w, fx = XS[s.from || 0]; e1.put(w < 1 ? [[fx + (x - fx) * .5 + .3 * a * (fx < 0 ? -1 : 1), .3 + .2 * a, .18 + .1 * a]] : []);
        },
        read() {
          const p = s.P, [e, , q] = m0(), n = LAB.FULL[LAB.zOf(e)], low = n.toLowerCase(), h = box(p.m, 3), a = LAB.app.mode === 'auto', r = a ? (p.at === 3 ? q ? 'back' : 'stay' : 'away') : s.res, ox = q === 4, I = q ? X.ion(e, q) : '', F = q ? sp(box(p.m, q)) : '';
          const v = r === 'away' ? ['equation rest', `${I}: 4f is ${F}`, `So ${low} can also live as ${q}+. But 3+ is still its home. ${a ? 'It wants to go back.' : 'How does it get back: does it give or take an electron?'}`] : r === 'back' ? ['equation rest', `${I} is ${ox ? 'an oxidising' : 'a reducing'} agent`, ox ? `It takes one electron from a partner and becomes ${X.ion(e, 3)}. The partner is oxidised.` : `It gives one electron to a partner and becomes ${X.ion(e, 3)}. The partner is reduced.`] : r === 'stay' ? ['equation rest', `Right: ${low} stays at home`, sp(h) ? `${X.ion(e, 3)} already has ${h === 0 ? 'an empty' : 'a ' + sp(h)} 4f subshell. There is no reason to leave.` : `Neither 2+ nor 4+ gives an empty, half filled or full 4f subshell.`] : r === 'miss' ? ['equation', 'It does leave home', 'Look again: one of the two outer boards has an empty, half filled or full 4f subshell.'] : r === 'wrong' ? ['equation', 'Not this way', 'Compare the lit boxes. Only one outer board has an empty, half filled or full 4f.'] : r === 'never' ? ['equation', 'It does not want to go', sp(h) ? `Look at the board in the middle: 4f is already ${sp(h)} at home.` : 'This charge does not give a special 4f subshell. Look at the numbers 0, 7 and 14.'] : r === 'badway' ? ['equation', 'That leads further away', `${I} must come back to 3+. ${ox ? 'Its charge has to go down.' : 'Its charge has to go up.'} An electron is negative.`] : r === 'home' ? ['equation', 'It is at home already', 'First choose the other charge of this metal. Then bring the ion back.'] : ['equation', `${X.ion(e, 3)}: ${txt(p.m, 3)}`, `This is ${low} at home. Does it also live as 2+ or as 4+? Look for 0, 7 or 14 electrons.`];
          const known = a || done[e] || r === 'away' || r === 'badway';
          return { r: { h: X.ion(e, 3) + ', ' + txt(p.m, 3), x: known ? q ? I + ', ' + txt(p.m, q) : 'never' : '?', u: a && q || done[e] && q ? ox ? 'oxidising agent' : 'reducing agent' : known && !q ? 'none' : '?', f: solved() + ' of 8' }, verdict: v, table: LAB.rec(s, ['Metal', 'Ion', 'Way home', 'Agent'], 'Solve one') };
        },
        labels: [{ cls: 'net', text: 'home', at: v => v.set(0, .6, .2), pr: 6, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Lanthanoid hunter', place: 'stage', note: 'Xenon has 54 electrons. Radii are rounded.', explain: 'Five questions about the lanthanoids: 4f electrons, twins, charges and hydroxides.',
  params: [{ key: 'f', type: 'range', label: '4f electrons', min: 0, max: 14, step: 1, dec: 0, unit: '', def: 0 }, { key: 'h', type: 'choice', label: 'Radius of hafnium', options: LAB.pick('140 pm', '159 pm', '187 pm') }, { key: 'o', type: 'choice', label: 'Oxidising agent', options: LAB.pick('Ce⁴⁺', 'Eu²⁺', 'La³⁺') }, { key: 'z', type: 'range', label: 'Atomic number', min: 57, max: 71, step: 1, dec: 0, unit: '', def: 57 }, { key: 'b', type: 'choice', label: 'Strongest base', options: LAB.pick('La(OH)₃', 'Gd(OH)₃', 'Lu(OH)₃') }],
  missions: {
    1: { n: 'Count in the middle', q: 'Gadolinium has Z = 64. How many 4f electrons does the ion Gd³⁺ have?', use: ['f'], check: P => P.f === 7 || (P.f === 10 ? 'You forgot the three lost electrons.' : 'Take 64, minus 54 of xenon, minus the charge.'), eff: '64 − 54 − 3 = 7: half filled, and very stable.' },
    2: { n: 'Find the twin', q: 'A titanium atom has 147 pm, zirconium below it has 160 pm. How large is hafnium, the next one below?', use: ['h'], check: P => P.h === '159 pm' || (P.h === '187 pm' ? 'That would be without the lanthanoids in between.' : 'It does not become smaller than titanium.'), eff: 'Hafnium is a twin of zirconium: 159 pm, because of the lanthanoid contraction.' },
    3: { n: 'Electron thief', q: 'Which of these ions likes to take an electron and is a strong oxidising agent?', use: ['o'], check: P => P.o === 'Ce⁴⁺' || (P.o === 'Eu²⁺' ? 'It gives an electron to reach 3+.' : 'It is already at home with 3+.'), eff: 'Ce⁴⁺ takes one electron and becomes Ce³⁺.' },
    4: { n: 'Full house', q: 'An ion Ln²⁺ has a full 4f subshell with 14 electrons. What is the atomic number of this lanthanoid?', use: ['z'], check: P => P.z === 70 || (P.z === 68 ? 'Add the two lost electrons.' : P.z === 71 ? 'Lutetium has 4f¹⁴ as the ion 3+.' : 'Add: 54, the 4f electrons and the charge.'), eff: '54 + 14 + 2 = 70: ytterbium, Yb²⁺.' },
    5: { n: 'The strongest base', q: 'The smaller the ion, the more tightly it holds OH⁻. Which hydroxide gives it away most easily?', use: ['b'], check: P => P.b === 'La(OH)₃' || (P.b === 'Lu(OH)₃' ? 'Lu³⁺ is the smallest ion. It holds OH⁻ most tightly.' : 'There is an even larger ion at the start of the row.'), eff: 'La³⁺ is the largest ion. From La(OH)₃ to Lu(OH)₃ the bases become weaker.' }
  },
  steps: ['Read the mission.', 'Think of the row that shrinks.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['4f electrons of an ion = Z − 54 − charge.', 'Zr and Hf are twins.', 'Ce⁴⁺ oxidises, Eu²⁺ reduces.', 'The basic character falls from La(OH)₃ to Lu(OH)₃.'],
  auto: [{ set: { m: 1, f: 10 }, say: '64 − 54 is 10. But the ion has lost three electrons.' }, { set: { m: 1, f: 7 }, say: 'Seven 4f electrons: half filled. Correct.' }, { set: { m: 2, h: '159 pm' }, say: 'Hafnium is as large as zirconium. Correct.' }]
}, { 1: [['gadolinium', '64', 'Gd'], ['xenon core', '54', 'electrons'], ['4f', '7', 'half filled']], 2: [['row 3d', '147', 'titanium, pm'], ['row 4d', '160', 'zirconium, pm'], ['row 5d', '159', 'hafnium, pm']], 3: [['home', '3+', 'all lanthanoids'], ['special', '4f⁰', '4f⁷, 4f¹⁴'], ['takes e⁻', 'Ce⁴⁺', 'to Ce³⁺']], 4: [['ion', 'Ln²⁺', 'two lost'], ['subshell', '4f¹⁴', 'full'], ['ytterbium', '70', 'Yb']], 5: [['La³⁺', '106', 'pm'], ['Lu³⁺', '85', 'pm'], ['strongest', 'La(OH)₃', 'largest ion']] });
