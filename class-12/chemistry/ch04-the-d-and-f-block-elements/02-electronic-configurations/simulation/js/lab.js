/* Electronic configurations of the d-block (Class 12): ten towers, a counting model for half filled and full subshells, mystery ions and five missions. */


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

/* ===== models/blocks with spin ===== */
/* X.bricks(root, n, [w, h, d]) → put(L): L[i] = [x, y, z, colour, size 0..1, spin 1 | -1 | 0]. Blocks grow and shrink smoothly. */
(function () {
  const K = LAB.kit, T = THREE, X = LAB.c4;
  X.bricks = (root, n, [w, h, d], o = {}) => {
    const geo = o.coin ? new T.CylinderGeometry(w / 2, w / 2, h, 32) : K.rbox(w, h, d, Math.min(w, h) * .14, 2), im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .35, metalness: .05, envMapIntensity: .5 }), n), ar = new T.InstancedMesh(K.lathe([[0, -.34], [.06, -.34], [.06, .06], [.19, .06], [0, .36]], 18), new T.MeshBasicMaterial({ color: 0xffffff }), n), ob = new T.Object3D(), col = new T.Color(), now = new Float32Array(n), at = Array.from({ length: n }, () => [0, 0, 0, 0xffffff, 0, 0]);
    im.castShadow = im.receiveShadow = true; im.frustumCulled = ar.frustumCulled = false; root.add(im, ar); for (let i = 0; i < n; i++) im.setColorAt(i, col.setHex(0xffffff));
    return { size: i => now[i], put(L) { for (let i = 0; i < n; i++) { const q = L[i], t = q ? q[4] === undefined ? 1 : q[4] : 0; if (q) at[i] = q; const D = t - now[i]; if (Math.abs(D) > .01) { now[i] += D * .22; LAB.moving = true; } else now[i] = t; const [x, y, z, c, , s] = at[i], k = now[i] < .02 ? 0 : now[i]; ob.rotation.set(0, 0, 0); ob.position.set(x, y, z); ob.scale.setScalar(k); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); im.setColorAt(i, col.setHex(c)); ob.position.z = z + d / 2 + .004; ob.rotation.z = s < 0 ? Math.PI : 0; ob.scale.setScalar(s ? k * h * .95 : 0); ob.updateMatrix(); ar.setMatrixAt(i, ob.matrix); } im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = ar.instanceMatrix.needsUpdate = true; } };
  };
  X.UP = 0xf0960c; X.DN = 0x2478ee; X.SS = 0xd92f4e; X.OK = 0x1f8f54;
  /* 3d and 4s electrons of the real atom */
  X.real = Z => { const o = LAB.fill(Z); return { s: o['4s'] || 0, d: o['3d'] || 0 }; };
  X.cfg = (d, s, n = '3d', m = '4s') => [d ? n + LAB.sup(d) : '', s ? m + LAB.sup(s) : ''].filter(Boolean).join(' ') || 'empty';
  X.panel = (root, x, y, w, h, c, z = -.03) => { const m = K.mesh(K.rbox(w, h, .02, .012), new T.MeshStandardMaterial({ color: c, roughness: .6, envMapIntensity: .3 }), [x, y, z]); root.add(m); return m; };
})();

/* ===== tab: fill the row ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, N = 10, xs = Array.from({ length: N }, (_, i) => -.765 + .178 * i), nm = n => LAB.FULL[20 + n], sy = n => LAB.SY[20 + n];
  LAB.act({
    nav: 'Fill the row', title: 'Build ten atoms', live: 2, startLabel: 'Run', hold: 3.2, place: 'hall', cam: { target: [.02, .5, 0], dir: [.02, .06, 1], w: 1.94, wNarrow: 1.94, h: 1.08 },
    explain: 'From scandium to zinc, electrons go into 4s and 3d. Set both numbers for each atom and press Check. The simple rule works for eight atoms. Can you find the two that break it?',
    params: [{ key: 'n', type: 'range', label: 'Atom', min: 1, max: N, step: 1, dec: 0, unit: '', def: 1, fmt: v => nm(v) + ', ' + (20 + v) }, { key: 's', type: 'choice', label: 'Electrons in 4s', def: 0, options: P(0, 1, 2) }, { key: 'd', type: 'range', label: 'Electrons in 3d', min: 0, max: 10, step: 1, dec: 0, unit: '', def: 0 }, { key: 'w', type: 'pad', label: 'Notebook', options: P(['chk', 'Check my atom']) }],
    reads: [{ k: 'e', label: 'After the argon core', c: 'net' }, { k: 'c', label: 'You have set', c: 'amber' }, { k: 'u', label: 'Single electrons' }, { k: 'f', label: 'Atoms solved', c: 'cyan' }], table: true,
    steps: ['Scandium has Z = 21. Argon has 18 electrons. How many are left for 4s and 3d?', 'Fill 4s first, then 3d. Check your atom and go on to the next one.', 'Watch the towers: the orange side (spin up) fills before the blue side.', 'Two atoms keep only one electron in 4s. Which two?'],
    remember: ['General form of the d-block: (n−1)d¹⁻¹⁰ ns¹⁻².', '4s fills before 3d. Each new proton brings one new electron.', 'Chromium: 3d⁵ 4s¹, not 3d⁴ 4s².', 'Copper: 3d¹⁰ 4s¹, not 3d⁹ 4s².'],
    auto: [{ set: { n: 1, s: 2, d: 1 }, say: 'Scandium: 4s is full, and the first electron goes into 3d.' }, { set: { n: 4, s: 1, d: 5 }, say: 'Chromium: 3d⁵ 4s¹. Five single electrons in 3d, and one in 4s.' }, { set: { n: 5, s: 2, d: 5 }, say: 'Manganese: 3d⁵ again, and 4s is full.' }, { set: { n: 9, s: 1, d: 10 }, say: 'Copper: 3d¹⁰ 4s¹. Again one 4s electron has moved.' }, { set: { n: 10, s: 2, d: 10 }, say: 'Zinc: everything is full.' }],
    note: 'Single atoms in a gas are shown. Every atom also has the 18 electrons of argon inside: 1s² 2s² 2p⁶ 3s² 3p⁶.', start: { n: 1, s: 0, d: 0 },
    make(s, { root, b }) {
      const solved = {}, tries = {}, R = .07, Y3 = .245, Y4 = .15, br = X.bricks(root, N * 12, [.062, .062, .05]), cards = xs.map(x => { const c = LAB.card(root, .135, .084, 220); c.position.set(x, .058, .03); return c; }), pn = xs.map(x => X.panel(root, x, .345, .158, .48, 0x4f93b8, -.034)), big = LAB.card(root, .42, .25, 640), rk = LAB.rack(root, b, -.17, .01, [['4s', 1], ['3d', 5]], { box: .136, y: { '4s': .815, '3d': .815 }, x: { '4s': 0, '3d': .33 } });
      big.position.set(-.59, .815, .0); [['3d', .385, X.UP], ['4s', .15, X.SS]].forEach(([t, y, c]) => { const q = LAB.card(root, .075, .075, 128); q.position.set(-.897, y, 0); q.put('', t, '', c); }); X.panel(root, .28, .815, 1.2, .25, 0x1d5675); b.add(K.rbox(1.84, .02, .2, .006), M.wood(), [.036, .005, 0]); const cellM = new THREE.MeshStandardMaterial({ color: 0x23587a, roughness: .8 }); for (const x of xs) { for (const k of [-1, 1]) for (let i = 0; i < 6; i++) b.add(K.rbox(.064, .064, .006, .004, 1), cellM, [x + k * .036, i ? Y3 + (i - 1) * R : Y4, -.022]); }
      const all = () => Object.keys(solved).length, left = n => n + 2, own = i => { const a = LAB.app.mode === 'auto', p = s.P, n = i + 1; return n === p.n ? [p.d, p.s] : a ? n < p.n ? [X.real(20 + n).d, X.real(20 + n).s] : null : solved[n] ? [X.real(20 + n).d, X.real(20 + n).s] : null; };
      return {
        tmax: 6, need: () => left(s.P.n), solved: all, right: () => { const q = X.real(20 + s.P.n); return q.d === s.P.d && q.s === s.P.s; }, clock: () => LAB.app.mode === 'auto' ? sy(s.P.n) : all() + ' of 10 solved', clear() { s.rows.length = 0; for (const k in solved) delete solved[k]; for (const k in tries) delete tries[k]; s.res = ''; },
        onParam(k) { s.res = ''; if (k === 'n' && solved[s.P.n]) Object.assign(s.P, X.real(20 + s.P.n)); },
        action() { const p = s.P, t = left(p.n) - p.d - p.s, q = X.real(20 + p.n); if (solved[p.n] && s.right()) { s.res = 'ok'; return; } tries[p.n] = (tries[p.n] || 0) + 1; s.res = s.right() ? 'ok' : t > 0 ? 'few' : t < 0 ? 'many' : p.s === 2 ? 'rule' : 'swap'; if (s.res === 'ok') { solved[p.n] = 1; s.note([nm(p.n), '3d' + LAB.sup(q.d), '4s' + LAB.sup(q.s), tries[p.n] === 1 ? 'first try' : tries[p.n] + ' tries']); } },
        sync() {
          const p = s.P, L = []; xs.forEach((x, i) => { const q = own(i); for (let j = 0; j < 5; j++) { L[i * 12 + j] = [x - .036, Y3 + j * R, 0, X.UP, q && q[0] > j ? 1 : 0, 1]; L[i * 12 + 5 + j] = [x + .036, Y3 + j * R, 0, X.DN, q && q[0] > 5 + j ? 1 : 0, -1]; } L[i * 12 + 10] = [x - .036, Y4, 0, X.SS, q && q[1] > 0 ? 1 : 0, 1]; L[i * 12 + 11] = [x + .036, Y4, 0, X.SS, q && q[1] > 1 ? 1 : 0, -1]; const on = i + 1 === p.n, d = solved[i + 1]; cards[i].put('', sy(i + 1), '', d ? X.OK : on ? 0xb86a06 : 0x2b4a63); pn[i].material.color.setHex(on ? 0xffd66b : 0x4f93b8); }); br.put(L);
          big.put(nm(p.n) + ', Z = ' + (20 + p.n), sy(p.n), '[Ar] ' + X.cfg(p.d, p.s), s.res === 'ok' ? X.OK : s.res ? 0xa3243c : 0x8a5606); rk.put({ '3d': LAB.hund(p.d, 5), '4s': LAB.hund(p.s, 1) }, '', '');
        },
        read() {
          const p = s.P, n = nm(p.n), low = n.toLowerCase(), q = X.real(20 + p.n), t = left(p.n), have = p.d + p.s, un = (p.d > 5 ? 10 - p.d : p.d) + (p.s === 1 ? 1 : 0), odd = p.n === 4 || p.n === 9, r = s.res;
          const v = r === 'ok' ? ['equation rest', all() === N ? 'All ten atoms are built!' : 'Right: ' + X.cfg(q.d, q.s), odd ? (p.n === 4 ? 'Chromium takes one electron out of 4s. So all five 3d orbitals hold one electron each.' : 'Copper takes one electron out of 4s. So 3d is completely full.') : p.n === 10 ? 'Zinc is the last one: 3d and 4s are both full.' : 'It follows the simple rule: 4s² first, the rest in 3d.'] : r === 'few' || r === 'many' ? ['equation', r === 'few' ? 'Electrons are missing' : 'Too many electrons', `${n}: ${20 + p.n} − 18 = ${t} electrons for 4s and 3d. You have set ${have}.`] : r === 'rule' ? ['equation', 'The simple rule fails here!', `The number is right, but the real ${low} atom does not look like this. Move one electron from 4s to 3d.`] : r === 'swap' ? ['equation', 'The number is right', `But in the real ${low} atom ${p.s < q.s ? 'more' : 'fewer'} electrons stand in 4s. Which subshell fills first?`] : LAB.app.mode === 'auto' ? ['equation rest', n + ': ' + X.cfg(q.d, q.s), odd ? 'This atom breaks the simple rule. One electron has moved from 4s to 3d.' : `${20 + p.n} − 18 = ${t} electrons: ${q.s} in 4s and ${q.d} in 3d.`] : ['equation', `Build ${low}`, `${20 + p.n} − 18 = ${t} electrons for 4s and 3d. ${have === t ? 'You have placed them all. Press Check.' : 'You have set ' + have + '.'}`];
          return { r: { e: t + ' electrons', c: X.cfg(p.d, p.s), u: un + '', f: all() + ' of 10' }, verdict: v, table: LAB.rec(s, ['Atom', '3d', '4s', 'How'], 'Solve one') };
        },
        labels: []
      };
    }
  });
})();

/* ===== tab: why half or full ===== */
/* Counting model: every pair of electrons with parallel spins in one d subshell counts as one coin. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, c2 = n => n * (n - 1) / 2, UP = d => Math.min(5, d), pairs = d => [c2(UP(d)), c2(d - UP(d))], sum = d => pairs(d)[0] + pairs(d)[1], gain = n => sum(n + 1) - sum(n);
  const Z = { '3d': [21, 22, 23, 24, 25, 26, 27, 28, 29], '4d': [39, 40, 41, 42, 43, 44, 45, 46, 47], '5d': [57, 72, 73, 74, 75, 76, 77, 78, 79] }, S = { '3d': '4s', '4d': '5s', '5d': '6s' };
  /* real atoms: [electrons in d, electrons in s] */
  const REAL = { '3d': [[1, 2], [2, 2], [3, 2], [5, 1], [5, 2], [6, 2], [7, 2], [8, 2], [10, 1]], '4d': [[1, 2], [2, 2], [4, 1], [5, 1], [5, 2], [7, 1], [8, 1], [10, 0], [10, 1]], '5d': [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [9, 1], [10, 1]] }, xs = Array.from({ length: 9 }, (_, i) => -.76 + .19 * i), BX = [-.45, .45];
  LAB.act({
    nav: 'Why half or full?', title: 'Move one electron', live: 2, startLabel: 'Run', hold: 3.6, place: 'study', cam: { target: [0, .5, 0], dir: [.02, .05, 1], w: 1.9, wNarrow: 1.9, h: 1.1 },
    explain: 'Two d electrons with parallel spins make a d subshell more stable. Each such pair is one coin here. Move one s electron into d and count the new coins. Who wins the most?',
    params: [{ key: 'r', type: 'choice', label: 'Row', def: '3d', options: P('3d', '4d', '5d') }, { key: 'n', type: 'range', label: 'Metal in this row', min: 1, max: 9, step: 1, dec: 0, unit: '', def: 1 }, { key: 'w', type: 'pad', label: 'Experiment', options: P(['mv', 'Move one electron']) }, { key: 'j', type: 'choice', label: 'Does the real atom do it?', def: '', options: P('Yes', 'No') }],
    reads: [{ k: 'a', label: 'Coins before' }, { k: 'b', label: 'Coins after', c: 'amber' }, { k: 'g', label: 'Won', c: 'net' }, { k: 'x', label: 'Real atom', c: 'cyan' }], table: true,
    steps: ['Row 3d: move one electron in every metal. Which two win 4 coins?', 'What is special about 3d in these two after the move?', 'Say for each metal if the real atom does it. Green means yes, blue means no.', 'Now try the rows 4d and 5d. Tungsten and palladium have surprises!'],
    remember: ['Half filled (d⁵) and full (d¹⁰) subshells are extra stable.', 'd⁴ has 6 parallel pairs, d⁵ has 10. d⁹ has 16, d¹⁰ has 20.', 'The energies of 4s and 3d are close. So a small gain can move an electron.', 'It is no strict law: tungsten stays 5d⁴ 6s², palladium is 4d¹⁰ 5s⁰.'],
    auto: [{ set: { r: '3d', n: 3, mv: 1 }, say: 'Vanadium: 3 coins before, 6 after. It wins 3, but that is not enough.' }, { set: { r: '3d', n: 4, mv: 1 }, say: 'Chromium: from 6 to 10 coins. The real atom does it: 3d⁵ 4s¹.' }, { set: { r: '3d', n: 9, mv: 1 }, say: 'Copper: from 16 to 20 coins. The real atom does it: 3d¹⁰ 4s¹.' }, { set: { r: '5d', n: 4, mv: 1 }, say: 'Tungsten would also win 4, but it stays 5d⁴ 6s². No strict law!' }],
    note: 'A simple counting model. Real energies also depend on the distance between s and d and on the repulsion of the electrons.', start: { r: '3d', n: 1, mv: 0, j: '' },
    make(s, { root, b }) {
      const moved = {}, judged = {}, key = (n = s.P.n, r = s.P.r) => r + n, auto = () => LAB.app.mode === 'auto', isM = (n = s.P.n) => auto() ? n < s.P.n || n === s.P.n && !!s.P.mv : !!moved[key(n)], real = (n = s.P.n, r = s.P.r) => REAL[r][n - 1][1] < 2, seen = (n = s.P.n) => auto() ? isM(n) : !!judged[key(n)], sym = n => LAB.SY[Z[s.P.r][n - 1]], full = (n = s.P.n) => LAB.FULL[Z[s.P.r][n - 1]];
      const cubes = X.bricks(root, 36, [.12, .086, .1]), coins = X.bricks(root, 40, [.094, .021, .094], { coin: 1 }), cards = xs.map(x => { const c = LAB.card(root, .15, .09, 240); c.position.set(x, .062, .07); return c; }), sides = BX.map((x, i) => { X.panel(root, x, .78, .86, .36, i ? 0x8a5a10 : 0x1f6a8c); const rk = ['3d', '4d', '5d'].map(r => { const g = new THREE.Group(), q = new K.Batch(), k = LAB.rack(g, q, x - .3, .004, [[r, 5], [S[r], 1]], { box: .082, y: { [r]: .885, [S[r]]: .72 }, x: { [r]: 0, [S[r]]: 0 } }); q.build(g); root.add(g); return { r, g, k }; }), card = LAB.card(root, .34, .17, 520); card.position.set(x - .02, .712, .002); b.add(K.rbox(.25, .014, .11, .004), M.wood(), [x + .28, .625, .035]); return { x, rk, card }; }), fly = LAB.balls(root, 1, .02, 0xffe04a, 1);
      b.add(K.rbox(1.8, .02, .26, .006), M.wood(), [0, .01, .02]); for (const x of BX) for (const q of [-.3, .3]) b.add(K.cyl(.008, .008, .6, 12), M.steel(), [x + q, .3, -.06]);
      return {
        tmax: 6, clock: () => full(), gain: () => gain(s.P.n), pairs: d => sum(d), moves: (r, n) => real(n, r), score: () => Object.values(judged).filter(v => v === 'ok').length, judged: () => judged[key()] || '', clear() { s.rows.length = 0; for (const o of [moved, judged]) for (const k in o) delete o[k]; s.P.j = ''; },
        onParam(k) { const p = s.P; if (k === 'r' || k === 'n') { s.ask = 0; p.j = judged[key()] ? judged[key()] === 'ok' === real() ? 'Yes' : 'No' : ''; } if (k === 'j') { if (!moved[key()]) { p.j = ''; s.ask = 1; return; } const first = !judged[key()]; judged[key()] = (p.j === 'Yes') === real() ? 'ok' : 'no'; if (first) { const q = REAL[p.r][p.n - 1]; s.note([full(), sum(p.n) + ' to ' + sum(p.n + 1), '+' + gain(p.n), X.cfg(q[0], q[1], p.r, S[p.r])]); } } },
        action() { s.ask = 0; moved[key()] = 1; s.fl = s.k; },
        sync() {
          const p = s.P, L = [], C = [], put = (i, d, x) => { const [u, w] = pairs(d); for (let q = 0; q < 10; q++) { C[i * 20 + q] = [x + .215, .645 + q * .0245, .035, X.UP, isM() || !i ? q < u ? 1 : 0 : 0, 0]; C[i * 20 + 10 + q] = [x + .335, .645 + q * .0245, .035, X.DN, isM() || !i ? q < w ? 1 : 0 : 0, 0]; } };
          for (let i = 0; i < 9; i++) { const n = i + 1, m = isM(n), g = gain(n), c = !seen(n) ? 0xe0b020 : real(n) ? X.OK : 0x3f86d8; for (let q = 0; q < 4; q++) L[i * 4 + q] = [xs[i], q * .094 + .155, -.01, c, m && q < g ? 1 : 0, 0]; cards[i].put('', sym(n), '', n === p.n ? 0xb86a06 : seen(n) ? real(n) ? X.OK : 0x2c66ac : 0x2b4a63); } cubes.put(L);
          sides.forEach((e, i) => { const on = !i || isM(), d = p.n + i, q = on ? { [p.r]: LAB.hund(d, 5), [S[p.r]]: LAB.hund(2 - i, 1) } : {}; for (const k of e.rk) { k.g.visible = k.r === p.r; if (k.g.visible) k.k.put(q, i && on && (d === 5 || d === 10) ? p.r : ''); } e.card.put(i ? 'after the move' : 'simple rule', on ? X.cfg(d, 2 - i, p.r, S[p.r]) : '?', on ? i ? 'one ' + S[p.r] + ' electron moved' : full() : 'press Move one', i ? 0x7a4a08 : 0x17506c); put(i, d, e.x); }); coins.put(C);
          const u = s.fl === undefined ? 9 : (s.k - s.fl) / .9, e = K.clamp(u, 0, 1); fly.put(u < 1 ? [[BX[0] - .3 + e * (BX[1] - BX[0] + (p.n % 5) * .09), .72 + .165 * e + .12 * Math.sin(Math.PI * e), .09]] : []);
        },
        read() {
          const p = s.P, g = gain(p.n), m = isM(), q = REAL[p.r][p.n - 1], rc = X.cfg(q[0], q[1], p.r, S[p.r]), yes = real(), d = p.n + 1, j = judged[key()], f = full(), low = f.toLowerCase(), pd = p.r === '4d' && p.n === 8, w = p.r === '5d' && p.n === 4, half = d === 5 ? 'half filled' : d === 10 ? 'full' : '';
          const v = s.ask ? ['equation', 'Move one electron first', 'Then count the coins and decide if the real atom does it.'] : !m ? ['equation', `${f}: ${sum(p.n)} ${sum(p.n) === 1 ? 'coin' : 'coins'}`, `By the simple rule it has ${X.cfg(p.n, 2, p.r, S[p.r])}. Move one ${S[p.r]} electron into ${p.r}. How many coins do you win?`] : !seen() ? ['equation', `${f} wins ${g} ${g === 1 ? 'coin' : 'coins'}`, `${half ? p.r + ' is now ' + half + '. ' : g === 0 ? 'The new electron has the other spin and finds no partner. ' : ''}Does the real atom do it? Say Yes or No.`] : [auto() || j === 'ok' ? 'equation rest' : 'equation', (auto() ? '' : j === 'ok' ? 'Right! ' : 'No. ') + f + ': ' + rc, w ? 'It would win 4 coins, like chromium, but it stays as it is. In row 5d the 6s electrons are held more strongly.' : pd ? 'Palladium even moves both 5s electrons. So 4d is full and 5s is empty.' : yes ? half ? `The real atom moves one electron. Its ${p.r} subshell is ${half}, and that is extra stable.` : `The real atom moves one electron, although ${p.r} is not half filled or full. The counting rule is no strict law.` : g === 0 ? `No new coin, no reason to move. ${f} already has five parallel spins.` : `It wins only ${g}. That does not pay for the move, so ${low} keeps two ${S[p.r]} electrons.`];
          return { r: { a: sum(p.n) + '', b: m ? sum(p.n + 1) + '' : '?', g: m ? '+' + g : '?', x: seen() ? rc : 'still secret' }, verdict: v, table: LAB.rec(s, ['Metal', 'Coins', 'Won', 'Real atom'], 'Judge one') };
        },
        labels: [{ text: 'coins won', at: v => v.set(xs[4], .2, .03), pr: 4, lift: 0 }, ...[0, 1].map(i => ({ cls: i ? 'gold' : 'cyan', text: () => i && !isM() ? '' : sum(s.P.n + i) + (sum(s.P.n + i) === 1 ? ' coin' : ' coins'), at: v => v.set(BX[i] + .28, .65 + .0245 * Math.max(1, pairs(s.P.n + i)[0]), .09), pr: 7, lift: 12 }))]
      };
    }
  });
})();

/* ===== tab: whose ion ===== */
/* Atoms lose 4s first. So an ion with the charge q and d electrons in 3d belongs to the atom with Z = 18 + d + q. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, ION = [[3, 5], [2, 5], [2, 7], [3, 1], [2, 9], [3, 3], [2, 8], [3, 6], [1, 10], [3, 2], [2, 10], [3, 0]], Zof = ([q, d]) => 18 + q + d, COL = [0xcfc9bd, 0x9a9da1, 0x97a1ab, 0xb7c2cb, 0x8f8a8c, 0x7d848c, 0x8790a8, 0xb4ae9c, 0xc8703c, 0xa9b4bd], xs = Array.from({ length: 10 }, (_, i) => -.81 + .18 * i), sg = q => (q > 1 ? LAB.sup(q) : '') + '⁺';
  LAB.act({
    nav: 'Whose ion is it?', title: 'Find the lost atom', live: 2, startLabel: 'Run', hold: 3.4, place: 'lab', cam: { target: [0, .5, 0], dir: [.02, .1, 1], w: 1.94, wNarrow: 1.94, h: 1.1 },
    explain: 'A mystery ion M lies on the bench. You know its charge and its 3d electrons. Put the lost electrons back, count, and find the metal. Atoms lose their 4s electrons first!',
    params: [{ key: 'e', type: 'pad', label: 'Put an electron back', options: P(['s', 'Into 4s'], ['d', 'Into 3d'], ['u', 'Undo']) }, { key: 'n', type: 'range', label: 'The metal is', min: 1, max: 10, step: 1, dec: 0, unit: '', def: 1, fmt: v => LAB.FULL[20 + v] + ', ' + (20 + v) }, { key: 'w', type: 'pad', label: 'Detective', options: P(['chk', 'Check'], ['new', 'Next ion']) }],
    reads: [{ k: 'i', label: 'Mystery ion', c: 'amber' }, { k: 'l', label: 'Still missing', c: 'net' }, { k: 'z', label: 'Electrons now', c: 'cyan' }, { k: 'f', label: 'Ions solved' }], table: true,
    steps: ['The ion M³⁺ has lost three electrons. Put them back: two into 4s, one into 3d.', 'Count all: 18 of argon + 3d + 4s. This is the atomic number of the metal.', 'Choose the metal and check. Then take the next ion.', 'Two ions can have the same 3d⁵ but another charge. Are they the same metal?'],
    remember: ['Ions of the d-block lose ns electrons first, then (n−1)d electrons.', 'Fe is 3d⁶ 4s². So Fe²⁺ is 3d⁶ and Fe³⁺ is 3d⁵.', 'Atomic number = 18 + 3d electrons + charge, for ions of the first row.', 'Mn²⁺ and Fe³⁺ both have 3d⁵. Only the charge tells them apart.'],
    auto: [{ set: { k: 0, ps: 0, pd: 0, n: 1 }, say: 'An ion M³⁺ with 3d⁵. Three electrons are lost. Whose ion is it?' }, { set: { k: 0, ps: 2, pd: 1, n: 6 }, say: 'Put back: two into 4s and one into 3d. 18 + 8 = 26: iron!' }, { set: { k: 1, ps: 2, pd: 0, n: 5 }, say: 'M²⁺ with 3d⁵: two go back into 4s. 18 + 7 = 25: manganese.' }, { set: { k: 4, ps: 1, pd: 1, n: 9 }, say: 'M²⁺ with 3d⁹: 18 + 11 = 29. Copper, with its special 3d¹⁰ 4s¹.' }],
    note: 'The balls are a model. Real atoms have no sharp edge, but the atom is always larger than its ion.', start: { k: 0, ps: 0, pd: 0, n: 1 },
    make(s, { root, b }) {
      const o = {}, done = {}, order = [], AX = -.6, AY = .66, mat = (c, op) => new T.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6, emissive: c, emissiveIntensity: .25, transparent: true, opacity: op, depthWrite: op > .9 }), core = K.mesh(new T.SphereGeometry(.07, 36, 24), mat(0x7b52d6, 1), [AX, AY, 0]), cl = K.mesh(new T.SphereGeometry(1, 44, 30), mat(X.UP, .5), [AX, AY, 0], null, false), sh = K.mesh(new T.SphereGeometry(1, 48, 32), mat(X.SS, .3), [AX, AY, 0], null, false); cl.renderOrder = 4; sh.renderOrder = 5; root.add(core, cl, sh);
      X.panel(root, .3, .75, 1.12, .44, 0x1f6a8c); const rk = LAB.rack(root, b, -.06, .01, [['3d', 5], ['4s', 1]], { box: .118, y: { '3d': .865, '4s': .655 }, x: { '3d': 0, '4s': 0 } }), card = LAB.card(root, .42, .2, 640); card.position.set(.5, .65, .002); for (const x of [-.1, .7]) b.add(K.cyl(.009, .009, .56, 12), M.steel(), [x, .28, -.06]); b.add(K.cyl(.009, .009, .46, 12), M.steel(), [AX, .23, 0]).add(K.cyl(.09, .1, .016, 40), M.black(), [AX, .01, 0]);
      const wait = LAB.balls(root, 3, .038, 0xffc21a, 1), met = xs.map((x, i) => { const c = K.mesh(new T.SphereGeometry(.066, 36, 24), new T.MeshStandardMaterial({ color: COL[i], metalness: .8, roughness: .28, envMapIntensity: 1.1 })), pd = K.mesh(K.cyl(.078, .084, 1, 40), new T.MeshStandardMaterial({ color: 0x3f6d8c, roughness: .6 })), t = LAB.card(root, .15, .09, 240); root.add(c, pd); t.position.set(x, .055, .15); return { c, pd, t, x }; });
      const ion = () => ION[s.P.k], left = () => ion()[0] - s.P.ps - s.P.pd;
      return {
        tmax: 6, ion, left, answer: () => Zof(ion()), ions: () => ION, solved: () => Object.keys(done).length, clock: () => 'ion ' + (s.P.k + 1) + ' of ' + ION.length, total: () => 18 + ion()[1] + s.P.ps + s.P.pd, clear() { s.rows.length = 0; for (const k in done) delete done[k]; Object.assign(s.P, { k: 0, ps: 0, pd: 0, n: 1 }); order.length = 0; s.res = ''; }, manual() { Object.assign(s.P, { k: 0, ps: 0, pd: 0, n: 1 }); order.length = 0; s.res = ''; },
        onParam(k) { if (k === 'n') s.res = ''; },
        action(k, v) {
          const p = s.P, [q, d] = ion(); s.res = ''; if (k === 'e') { if (v === 'u') { const x = order.pop(); if (x) p[x]--; return; } if (!left()) { s.res = 'enough'; return; } if (v === 's' && p.ps === 2) { s.res = 'sfull'; return; } if (v === 'd' && d + p.pd === 10) { s.res = 'dfull'; return; } const x = v === 's' ? 'ps' : 'pd'; p[x]++; order.push(x); return; }
          if (v === 'new') { p.k = (p.k + 1) % ION.length; p.ps = p.pd = 0; order.length = 0; return; } const Z = Zof(ion()); if (20 + p.n !== Z) { s.res = 20 + p.n === 18 + d + 2 && q !== 2 || 20 + p.n === 18 + d ? 'forgot' : 'no'; return; } const R = X.real(Z); s.res = 'ok'; if (!done[p.k]) { done[p.k] = 1; s.note(['M' + sg(q), '3d' + LAB.sup(d), LAB.SY[Z] + ', ' + Z, X.cfg(R.d, R.s)]); } p.ps = R.s; p.pd = R.d - d; order.length = 0; for (let i = 0; i < R.s; i++) order.push('ps'); for (let i = 0; i < R.d - d; i++) order.push('pd');
        },
        sync() {
          const p = s.P, [q, d] = ion(), D = d + p.pd, L = left(), ok = s.res === 'ok' || LAB.app.mode === 'auto' && !L; rk.put({ '3d': LAB.hund(D, 5), '4s': LAB.hund(p.ps, 1) }, '', s.res === 'sfull' ? '4s' : s.res === 'dfull' ? '3d' : ''); const r1 = LAB.glide(o, 'd', D ? .1 + .0055 * D : .072, .0005), r2 = LAB.glide(o, 's', p.ps ? .215 : .07, .0005); if (Math.abs(r2 - (p.ps ? .215 : .07)) > .001) LAB.moving = true; cl.scale.setScalar(r1); cl.visible = D > 0; sh.scale.setScalar(r2); sh.visible = r2 > .1;
          card.put(ok ? 'solved' : 'mystery ion ' + (p.k + 1), ok ? LAB.SY[Zof(ion())] + sg(q) : 'M' + sg(q), '[Ar] ' + (d ? '3d' + LAB.sup(d) : '3d⁰'), ok ? X.OK : 0x6a3aa8); wait.put(Array.from({ length: L }, (_, i) => [.3 + i * .1, .465 + .012 * Math.sin(s.k * 3 + i), .06])); met.forEach((m, i) => { const on = i + 1 === p.n, y = LAB.glide(o, 'm' + i, on ? .2 : .11, .001); if (Math.abs(y - (on ? .2 : .11)) > .002) LAB.moving = true; m.pd.scale.y = y; m.pd.position.set(m.x, y / 2, 0); m.pd.material.color.setHex(on ? ok ? X.OK : 0xe08a10 : 0x3f6d8c); m.c.position.set(m.x, y + .064, 0); m.t.put('', LAB.SY[21 + i], '', on ? ok ? X.OK : 0xb86a06 : 0x2b4a63); });
        },
        read() {
          const p = s.P, [q, d] = ion(), L = left(), Z = Zof(ion()), n = LAB.FULL[Z], low = LAB.FULL[20 + p.n].toLowerCase(), R = X.real(Z), r = s.res, tot = 18 + d + p.ps + p.pd, auto = LAB.app.mode === 'auto', name = 'M' + sg(q) + ', 3d' + LAB.sup(d);
          const v = r === 'ok' || auto && !L ? ['equation rest', `Found: ${n.toLowerCase()}, Z = ${Z}`, `18 + ${d} + ${q} = ${Z}. The atom is ${X.cfg(R.d, R.s)}. ${R.s === 1 ? 'Remember: it keeps only one 4s electron.' : q > 2 ? 'It lost both 4s electrons and one 3d electron.' : 'It lost its 4s electrons.'}`] : r === 'forgot' ? ['equation', 'Count the charge too', `The ion has 18 + ${d} electrons. But the atom had ${q} more. That makes another metal than ${low}.`] : r === 'no' ? ['equation', `Not ${low}`, L ? `Put back all lost electrons first. ${L} ${L === 1 ? 'is' : 'are'} still missing.` : `Count again: 18 + 3d + 4s = ${tot}. Which metal has this atomic number?`] : r === 'sfull' ? ['equation', '4s is full', 'An s orbital holds two electrons. The next one goes into 3d.'] : r === 'dfull' ? ['equation', '3d is full', 'Five d orbitals hold ten electrons. Put the next one into 4s.'] : r === 'enough' ? ['equation', 'The atom is complete', 'All lost electrons are back. Now count them and choose the metal.'] : L ? ['equation', `${name}: ${L} ${L === 1 ? 'electron' : 'electrons'} missing`, L === q ? 'Put the lost electrons back. The ones that left first were in 4s.' : 'Go on until no yellow ball is left.'] : ['equation', 'All electrons are back', `18 + ${d + p.pd} + ${p.ps} = how many? Choose the metal with this atomic number and check.`];
          return { r: { i: name, l: L + ' of ' + q, z: auto || !L ? (L ? '18 + ' + (d + p.ps + p.pd) : '18 + ' + (d + p.pd) + ' + ' + p.ps) : '18 + ' + (d + p.ps + p.pd), f: Object.keys(done).length + ' of ' + ION.length }, verdict: v, table: LAB.rec(s, ['Ion', '3d', 'Metal', 'Atom'], 'Solve one') };
        },
        labels: [{ cls: 'gold', text: () => left() ? 'lost: ' + left() : '', at: v => v.set(.18, .465, .06), pr: 6, lift: 0 }, { text: () => s.P.ps ? '4s' : '', at: v => v.set(AX - .16, AY + .16, 0), pr: 5, lift: 8 }, { cls: 'gold', text: () => ion()[1] + s.P.pd ? '3d' : '', at: v => v.set(AX + .03, AY - .03, .15), pr: 5, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Shell builder', place: 'stage', note: '[Ar] has 18 electrons. 4s fills first, and it is also lost first.', explain: 'Five questions about the electrons of the d-block. Think of the towers and of the two atoms that break the rule.',
  params: [{ key: 'd', type: 'range', label: '3d electrons', min: 0, max: 10, step: 1, dec: 0, unit: '', def: 0 }, { key: 's', type: 'range', label: '4s electrons', min: 0, max: 2, step: 1, dec: 0, unit: '', def: 0 }, { key: 'a', type: 'choice', label: 'Atom', options: LAB.pick('nickel', 'copper', 'zinc') }, { key: 'z', type: 'range', label: 'Atomic number', min: 21, max: 30, step: 1, dec: 0, unit: '', def: 21 }],
  missions: {
    1: { n: 'Manganese', q: 'Manganese has Z = 25 and follows the simple rule. How many electrons are in its 3d subshell?', use: ['d'], check: P => P.d === 5 || (P.d === 7 ? 'Two of these seven electrons stand in 4s.' : '25 minus 18 is 7. Two of them go into 4s.'), eff: '25 − 18 − 2 = 5: manganese is 3d⁵ 4s².' },
    2: { n: 'The first rule breaker', q: 'Chromium, Z = 24, breaks the simple rule. How many electrons does the real atom have in 4s?', use: ['s'], check: P => P.s === 1 || (P.s === 2 ? 'That is the simple rule. Chromium breaks it.' : 'One electron stays in 4s.'), eff: 'Chromium is 3d⁵ 4s¹. One electron has moved into 3d.' },
    3: { n: 'Rusty iron', q: 'Iron is 3d⁶ 4s². In rust it is the ion Fe³⁺. How many 3d electrons does this ion have?', use: ['d'], check: P => P.d === 5 || (P.d === 3 ? 'The 4s electrons leave first, not the 3d electrons.' : P.d === 6 ? 'That is Fe²⁺. One more electron leaves.' : 'Two electrons leave 4s. Where does the third come from?'), eff: 'Two from 4s and one from 3d: Fe³⁺ is 3d⁵.' },
    4: { n: 'Full and single', q: 'Which atom has a full 3d subshell, but only one electron in 4s?', use: ['a'], check: P => P.a === 'copper' || (P.a === 'zinc' ? 'Zinc has 3d¹⁰ 4s². Its 4s is full too.' : 'Nickel has 3d⁸ 4s².'), eff: 'Copper: 3d¹⁰ 4s¹, 11 electrons after argon.' },
    5: { n: 'Mystery ion', q: 'An ion M²⁺ has the configuration [Ar] 3d⁸. What is the atomic number of the metal?', use: ['z'], check: P => P.z === 28 || (P.z === 26 ? 'You forgot the two lost electrons.' : 'Add: 18, the 3d electrons and the charge.'), eff: '18 + 8 + 2 = 28: nickel.' }
  },
  steps: ['Read the mission.', 'Count the electrons after argon.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Electrons after argon = Z − 18.', 'Cr is 3d⁵ 4s¹, Cu is 3d¹⁰ 4s¹.', 'Ions lose 4s first.', 'Z = 18 + 3d electrons + charge, for ions of row 3d.'],
  auto: [{ set: { m: 1, d: 7 }, say: 'Seven electrons come after argon, but two stand in 4s.' }, { set: { m: 1, d: 5 }, say: 'Manganese: 3d⁵ 4s². Correct.' }, { set: { m: 5, z: 28 }, say: '18 + 8 + 2 = 28. The mystery ion is Ni²⁺.' }]
}, { 1: [['manganese', 'Mn', 'Z = 25'], ['inner electrons', '18', 'argon core'], ['3d', '5', '3d⁵ 4s²']], 2: [['chromium', 'Cr', 'Z = 24'], ['after argon', '6', 'electrons'], ['4s', '1', '3d⁵ 4s¹']], 3: [['atom', 'Fe', '3d⁶ 4s²'], ['ion', 'Fe³⁺', 'three lost'], ['3d', '5', '3d⁵']], 4: [['3d', 'full', '10 electrons'], ['4s', 'half', '1 electron'], ['copper', 'Cu', '3d¹⁰ 4s¹']], 5: [['ion', 'M²⁺', 'two lost'], ['left over', '3d⁸', 'after argon'], ['nickel', '28', 'Ni']] });
