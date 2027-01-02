/* Valence bond theory (Class 12): boxes for electron pairs, hybridisation and shape, the magnet test and five missions. */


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

/* ===== boards and words ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4;
  X.std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: 0, envMapIntensity: .35 }, o));
  /* bright board behind models */
  X.panel = (root, b, x, y, w, h, z = -.12, c = 0xf3f7fa) => { root.add(K.mesh(K.rbox(w, h, .016, .012), X.std(c, { roughness: .8, emissive: 0xffffff, emissiveIntensity: .12 }), [x, y, z])); for (const s of [-1, 1]) b.add(K.cyl(.009, .009, y, 14), M.steel(), [x + s * w * .4, y / 2, z - .02]).add(K.cyl(.05, .055, .014, 32), M.black(), [x + s * w * .4, .008, z - .02]); };
  /* words on a bright board: text, place, height, colour */
  X.words = (root, t, p, h, c = '#17324a', al = 'center', w = h * 9) => { const m = K.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(Math.round(120 * w / h), 120, (g, W, H) => { g.fillStyle = c; g.textAlign = al; g.font = '700 84px system-ui,sans-serif'; g.fillText(t, al === 'left' ? 6 : W / 2, H * .72); }) }), p, null, false); m.renderOrder = 5; root.add(m); return m; };
})();

/* ===== models/a complex with its places ===== */
/* X.cplx(root, [x, y, z], { k: size }) → put({ shape, L: ['NH3' | 'Cl' | 'H2O' | 'CN' | 'CO' | 'F' | 'Br' | 'NO2' | 'ONO' | 'en' | '' ...], pairs: [[seat, seat], ...] joins two 'en' ends, far: [0..1] distance of each place, metal, turn, num, hot })
   Shapes: oct, square, tetra, tbp, line, hex, prism. X.SHAPES[shape] = unit places, X.EDGE(shape) = pairs of neighbours */
(function () {
  const K = LAB.kit, T = THREE, X = LAB.c4, V = (...a) => new T.Vector3(...a), q3 = Math.sqrt(3) / 2;
  X.SHAPES = { oct: [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]], square: [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]], tetra: LAB.DIR[4], tbp: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-.5, 0, q3], [-.5, 0, -q3]], line: [[0, 1, 0], [0, -1, 0]], hex: [[0, 1, 0], [q3, .5, 0], [q3, -.5, 0], [0, -1, 0], [-q3, -.5, 0], [-q3, .5, 0]], prism: [0, 1, 2, 3, 4, 5].map(i => { const a = .5 + (i % 3) * 2.0944; return [.78 * Math.sin(a), i < 3 ? .626 : -.626, .78 * Math.cos(a)]; }) };
  X.EDGE = s => { const P = X.SHAPES[s], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L = []; P.forEach((p, i) => P.slice(i + 1).forEach((q, j) => { const e = d(p, q); if (s === 'oct' ? e < 1.5 : s === 'square' ? e < 1.5 : s === 'hex' ? e < 1.1 : s === 'prism' ? e < 1.38 : s === 'tbp' ? e < 1.9 : s !== 'line') L.push([i, i + 1 + j]); })); return L; };
  const std = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .32, clearcoat: .6, envMapIntensity: .5 }, o)); X.LIG = { NH3: [0x2f66ee, 'NH₃'], Cl: [0x2fb84e, 'Cl⁻'], H2O: [0xe23a3a, 'H₂O'], CN: [0x6a4fd8, 'CN⁻'], CO: [0x3c464f, 'CO'], F: [0xcfe04a, 'F⁻'], Br: [0xa3402a, 'Br⁻'], NO2: [0x2f66ee, 'NO₂⁻'], ONO: [0xe23a3a, 'ONO⁻'], en: [0x12a5a5, 'en'] };
  /* one ligand as a small group; its bonding atom is at the origin and it points along +y, away from the metal */
  X.lig = (kind, k = 1) => { const g = new T.Group(), b = (r, c, p) => g.add(K.mesh(new T.SphereGeometry(r * k, 28, 20), std(c), p.map(v => v * k))); if (kind === 'Cl') b(.062, 0x2fb84e, [0, 0, 0]); else if (kind === 'NH3') { b(.05, 0x2f66ee, [0, 0, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.0944; b(.027, 0xf6f9fc, [.05 * Math.cos(a), .03, .05 * Math.sin(a)]); } } else if (kind === 'CN' || kind === 'CO') { b(.046, 0x3c464f, [0, 0, 0]); b(.048, kind === 'CN' ? 0x6a4fd8 : 0xe23a3a, [0, .088, 0]); } else if (kind === 'F') b(.05, 0xcfe04a, [0, 0, 0]); else if (kind === 'Br') b(.07, 0xa3402a, [0, 0, 0]); else if (kind === 'NO2') { b(.05, 0x2f66ee, [0, 0, 0]); for (const q of [-1, 1]) b(.045, 0xe23a3a, [q * .068, .052, 0]); } else if (kind === 'ONO') { b(.045, 0xe23a3a, [0, 0, 0]); b(.05, 0x2f66ee, [.03, .078, 0]); b(.045, 0xe23a3a, [-.02, .145, 0]); } else if (kind === 'en') { b(.052, 0x12a5a5, [0, 0, 0]); for (const q of [-1, 1]) b(.022, 0xf6f9fc, [0, .012, q * .05]); } else if (kind === 'H2O') { b(.05, 0xe23a3a, [0, 0, 0]); for (const s of [-1, 1]) b(.027, 0xf6f9fc, [s * .047, .032, 0]); } return g; };
  X.cplx = (root, pos, o = {}) => {
    const k = o.k || 1, R = (o.R || .235) * k, G = new T.Group(), up = V(0, 1, 0), mm = std(0xe08a2a, { roughness: .25, metalness: .35 }), metal = K.mesh(new T.SphereGeometry(.082 * k, 40, 28), mm), bm = std(0x9fb0bf, { roughness: .4 }), em = new T.MeshBasicMaterial({ color: o.edge || 0xf2b01e }), gm = new T.MeshBasicMaterial({ color: 0xe0352b }), hm = new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .38, depthWrite: false }); G.position.set(...pos); root.add(G); G.add(metal);
    const sites = Array.from({ length: 6 }, (_, n0) => { const g = new T.Group(), kinds = {}; const ghost = K.mesh(new T.TorusGeometry(.046 * k, .0085 * k, 10, 36).rotateX(Math.PI / 2), gm, null, null, false), num = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, map: K.canvasTex(96, 96, (c, w) => { c.fillStyle = '#17324a'; c.beginPath(); c.arc(w / 2, w / 2, w * .46, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 66px system-ui,sans-serif'; c.fillText(n0 + 1, w / 2, w * .74); }) })), hot = K.mesh(new T.SphereGeometry(.085 * k, 26, 18), hm, null, null, false), stick = K.link(bm, .0115 * k); num.scale.setScalar(.082 * k); num.renderOrder = 9; num.visible = false; g.add(ghost, hot); G.add(g, stick, num); return { g, kinds, ghost, hot, stick, num }; }), chain = Array.from({ length: 3 }, () => { const cm = std(0x3c464f), C2 = [0, 1].map(() => { const m = K.mesh(new T.SphereGeometry(.036 * k, 26, 18), cm); G.add(m); return m; }), L = [0, 1, 2].map(() => { const m = K.link(bm, .0105 * k); G.add(m); return m; }); return { C2, L }; }), edges = Array.from({ length: 12 }, () => { const e = K.link(em, .0042 * k); G.add(e); return e; });
    const v = V(), api = { G, metal, R, put(s) { const P = X.SHAPES[s.shape || 'oct'], E = s.edges === false ? [] : X.EDGE(s.shape || 'oct'); if (s.metal) mm.color.setHex(s.metal); sites.forEach((q, i) => { const on = i < P.length; q.g.visible = on; q.num.visible = on && !!s.num; if (!on) { q.stick.visible = false; return; } const d = v.set(...P[i]), f = (s.far && s.far[i]) || 0, L = R * (1 + 2.2 * f), t = s.L[i] || ''; q.g.position.copy(d).multiplyScalar(L); q.num.position.copy(d).multiplyScalar(R + .1 * k); q.g.quaternion.setFromUnitVectors(up, d.clone().normalize()); if (t && !q.kinds[t]) { q.kinds[t] = X.lig(t, k); q.g.add(q.kinds[t]); } for (const n in q.kinds) q.kinds[n].visible = n === t; q.ghost.visible = !t; q.hot.visible = !!s.hot && s.hot.includes(i); if (t && f < .25) q.stick.put([0, 0, 0], q.g.position.toArray()); else q.stick.visible = false; }); chain.forEach((h, n) => { const p = (s.pairs || [])[n], ok = p && !((s.far && (s.far[p[0]] || s.far[p[1]])) > .6); h.C2.forEach(m => { m.visible = !!ok; }); if (!ok) { h.L.forEach(m => { m.visible = false; }); return; } const a = sites[p[0]].g.position, e = sites[p[1]].g.position, m = a.clone().add(e).multiplyScalar(.5), o2 = m.clone().normalize(), t2 = e.clone().sub(a).normalize(), c0 = V().crossVectors(o2, t2).multiplyScalar(.018 * k), L0 = m.length(), q1 = o2.clone().multiplyScalar(L0 + .125 * k).addScaledVector(t2, -.05 * k).add(c0), q2 = o2.clone().multiplyScalar(L0 + .125 * k).addScaledVector(t2, .05 * k).sub(c0); h.C2[0].position.copy(q1); h.C2[1].position.copy(q2); h.L[0].put(a.toArray(), q1.toArray()); h.L[1].put(q1.toArray(), q2.toArray()); h.L[2].put(q2.toArray(), e.toArray()); }); edges.forEach((e, i) => { const q = E[i]; if (!q) { e.visible = false; return; } e.put(P[q[0]].map(c => c * R), P[q[1]].map(c => c * R)); }); }, at(i, w) { G.updateMatrixWorld(); return w.copy(sites[i].g.position).applyMatrix4(G.matrixWorld); } };
    return api;
  };
  const sub = n => n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : ''; X.sub = sub;
  /* [Co(NH₃)₅Cl]Cl₂: metal, NH3 inside, Cl inside, Cl outside */
  X.formula = (m, a, c, out) => `[${m}${a ? '(NH₃)' + sub(a) : ''}${c ? 'Cl' + sub(c) : ''}]${out ? 'Cl' + sub(out) : ''}`;
})();

/* ===== formula in colours and round board ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4;
  X.COB = 0xe0609a; X.HELD = '#ff9fc6'; X.FREE = '#7dffa0';
  /* formula in colours: put([[text, colour], ...]) */
  X.tint = (root, w, h, p) => { const s = K.screen(w, h, 900), bk = K.mesh(K.rbox(w + .016, h + .016, .014, .005), M.shell(0xe3eaf0), [0, 0, -.009]); s.add(bk); s.position.set(...p); root.add(s); s.put = L => s.set(JSON.stringify(L), (g, W, H) => { g.fillStyle = '#10283e'; g.fillRect(0, 0, W, H); let z = H * .66; const F = () => { g.font = `800 ${z}px system-ui,sans-serif`; return L.reduce((t, q) => t + g.measureText(q[0]).width, 0); }; let m = F(); if (m > W * .92) { z *= W * .92 / m; m = F(); } let x = (W - m) / 2; g.textAlign = 'left'; for (const [t, c] of L) { g.fillStyle = c; g.fillText(t, x, H / 2 + z * .35); x += g.measureText(t).width; } }); return s; };
  /* white round board with a gold rim behind a model */
  X.disc = (root, b, x, y, r, z = -.3, foot = 0) => { root.add(K.mesh(new T.CircleGeometry(r, 72), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .22 }), [x, y, z], null, false)); b.add(new T.TorusGeometry(r, .009, 10, 90), X.std(0xf2b01e), [x, y, z]).add(K.cyl(.01, .01, y - r - foot, 14), M.steel(), [x, foot + (y - r - foot) / 2, z]); };
})();

/* ===== every control gives the picture its full time ===== */
/* A control or button that is used shortly before a run ends would stop the movement halfway. Here each use starts the time again. */
(function () {
  const act = LAB.act;
  LAB.act = cfg => { if (cfg.live !== 2) return act(cfg); const make = cfg.make; return act(Object.assign({}, cfg, { make(s, B) { const o = make(s, B), p = o.onParam, a = o.action, again = () => { s.t = s.ON; s.done = false; }; o.onParam = k => { if (p) p(k); if (s.t) again(); }; if (a) o.action = (k, v) => { const r = a(k, v); again(); LAB.app.playing = true; return r; }; return o; } })); };
})();

/* ===== boxes and electrons of this lab ===== */
(function () {
  const K = LAB.kit, T = THREE, X = LAB.c4, UP = 0xff9a14, DN = 0x2f7df0;
  /* one box (an orbital). lit(true) makes it yellow */
  X.boxo = (root, x, y, z = 0, w = .15) => { const fr = X.std(0x24506f), in0 = X.std(0xffffff, { emissive: 0xffffff, emissiveIntensity: .12 }); root.add(K.mesh(K.rbox(w, w, .03, .014), fr, [x, y, z - .02])); const q = K.mesh(K.rbox(w - .024, w - .024, .03, .01), in0, [x, y, z - .012], null, false); root.add(q); return { x, y, z, lit(on, c = 0xffd34a) { in0.color.setHex(on ? c : 0xffffff); in0.emissive.setHex(on ? c : 0xffffff); } }; };
  /* one electron: an arrow. put(x, y, turn 0 = up .. 1 = down) */
  const shape = K.lathe([[0, -.046], [.0085, -.046], [.0085, .01], [.026, .01], [0, .052]], 22);
  X.electron = root => { const m = X.std(UP, { roughness: .4, emissive: UP, emissiveIntensity: .25 }), a = K.mesh(shape, m); root.add(a); a.put = (x, y, z = .03, t = 0) => { a.position.set(x, y, z); a.rotation.z = Math.PI * t; const c = t > .5 ? DN : UP; m.color.setHex(c); m.emissive.setHex(c); }; return a; };
  /* electron pair of a partner: two balls */
  X.duo = root => { const g = new T.Group(), m = X.std(0x2f66ee, { roughness: .3, emissive: 0x2f66ee, emissiveIntensity: .2 }); for (const d of [-1, 1]) g.add(K.mesh(new T.SphereGeometry(.027, 26, 18), m, [d * .03, 0, 0])); g.tint = c => { m.color.setHex(c); m.emissive.setHex(c); }; root.add(g); return g; };
  /* q electrons in five boxes: alone as long as possible, or pushed together. → [[box, down?], ...] */
  X.fill5 = (q, pushed) => { const L = []; if (pushed) for (let i = 0; i < q; i++) L.push([Math.floor(i / 2), i % 2]); else for (let i = 0; i < q; i++) L.push([i % 5, i > 4 ? 1 : 0]); return L; };
  X.alone = L => { const n = Array(5).fill(0); L.forEach(([b]) => n[b]++); return n.filter(v => v === 1).length; };
})();

/* ===== tab: make room ===== */
/* Co3+ has six 3d electrons. Six partners need six empty boxes: 2 x 3d + 4s + 3 x 4p after pushing, or 4s + 3 x 4p + 2 x 4d without. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, COL = { NH3: 0x2f66ee, F: 0xa9bd1e }, PN = { NH3: 'NH₃', F: 'F⁻' }, F0 = X.fill5(6, false), F1 = X.fill5(6, true), ROW = { '3d': [5, .2], '4s': [1, .43], '4p': [3, .66], '4d': [5, .89] }, IN = [['3d', 3], ['3d', 4], ['4s', 0], ['4p', 0], ['4p', 1], ['4p', 2]], OUT = [['4s', 0], ['4p', 0], ['4p', 1], ['4p', 2], ['4d', 0], ['4d', 1]], x0 = -.73, dx = .165;
  LAB.act({
    nav: 'Make room', title: 'Six partners need six empty boxes', live: 2, startLabel: 'Run', hold: 3.4, place: 'hall', cam: { target: [0, .56, 0], dir: [.015, .04, 1], w: 1.92, wNarrow: 1.92, h: 1.16 },
    explain: 'Every partner brings a pair of electrons, and the pair needs an empty box of cobalt. The arrows are cobalt’s own electrons. Can the partners push them together to make room?',
    params: [{ key: 'c', type: 'choice', label: 'Six partners', def: 'NH3', options: P(['NH3', 'NH₃, strong'], ['F', 'F⁻, weak']) }, { key: 'w', type: 'pad', label: 'Do it', options: P(['push', 'Push'], ['seat', 'Seat six']) }],
    reads: [{ k: 'a', label: 'Electrons alone', c: 'amber' }, { k: 'e', label: 'Empty 3d boxes' }, { k: 's', label: 'Partners seated', c: 'cyan' }, { k: 'h', label: 'Boxes in use', c: 'net' }], table: true,
    steps: ['NH₃ is a strong partner. Press Push. What happens to the arrows?', 'Press Seat six. Which six boxes do the pairs take?', 'Choose F⁻, a weak partner. Can it push the arrows together?', 'Seat the six F⁻. Where do their pairs find room now?'],
    remember: ['A box is an orbital. It holds two electrons at most.', 'Strong partner (NH₃, CN⁻): pushes the 3d electrons into pairs. Two 3d boxes get free: d²sp³.', 'Weak partner (F⁻, Cl⁻): the electrons stay alone. The pairs use 4d boxes: sp³d².', 'The six boxes mix to six equal seats. This mixing is called hybridisation.'],
    auto: [{ set: { c: 'NH3', pu: 1, se: 1 }, say: 'NH₃ pushes: two 3d boxes get free. All six pairs find room low down.' }, { set: { c: 'F', pu: 0, se: 1 }, say: 'F⁻ is weak: the arrows stay alone. Two pairs must use 4d boxes.' }],
    note: 'Model of the valence bond theory. Only the boxes that matter are shown. Yellow boxes are the six seats.', start: { c: 'NH3', pu: 0, se: 0 },
    make(s, { root, b }) {
      const box = {}, E = Array.from({ length: 6 }, () => X.electron(root)), D = Array.from({ length: 6 }, () => X.duo(root)), cx = .5, cy = .56, C = X.cplx(root, [cx, cy, .02], { k: 1.05 }); let tp = -9, ts = -9, tw = -9, msg = ''; X.disc(root, b, cx, cy, .39, -.28); for (const n in ROW) box[n] = Array.from({ length: ROW[n][0] }, (_, i) => X.boxo(root, x0 + i * dx, ROW[n][1]));
      b.add(K.rbox(.9, .03, .2, .008), M.wood(), [-.4, .085, -.04]).add(K.box(.03, .9, .03), M.wood(), [.06, .53, -.06]);
      const auto = () => LAB.app.mode === 'auto', ps = () => s.P.pu && s.P.c === 'NH3', now = () => { const p = s.P; return auto() ? [ps() ? LAB.ease(s.t, .5, 1.8) : 0, p.se ? LAB.ease(s.t, 2, 3.4) : 0] : [ps() ? LAB.ease(s.k - tp, 0, 1.1) : 0, p.se ? LAB.ease(s.k - ts, 0, 1.3) : 0]; }, use = () => s.P.c === 'NH3' ? IN : OUT;
      return {
        tmax: 5.5, pushed: () => !!ps(), seated: () => s.P.se ? 6 : 0, alone: () => X.alone(ps() ? F1 : F0), use, clock: () => s.P.se ? '6 partners seated' : 'seats are empty', onParam() { s.P.pu = 0; s.P.se = 0; msg = ''; }, manual() { Object.assign(s.P, { c: 'NH3', pu: 0, se: 0 }); msg = ''; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.pu = 0; s.P.se = 0; msg = ''; },
        action(k, v) { const p = s.P; msg = ''; if (v === 'push') { if (p.se) { msg = 'done'; return; } if (p.c === 'F') { msg = 'weak'; tw = s.k; } else if (!p.pu) { p.pu = 1; tp = s.k; } return; } if (p.c === 'NH3' && !p.pu) { msg = 'first'; return; } if (!p.se) { p.se = 1; ts = s.k; s.note([PN[p.c], s.alone() + '', p.c === 'NH3' ? 'd²sp³' : 'sp³d²']); } },
        sync() {
          const p = s.P, [u, q] = now(), U = use(), wig = msg === 'weak' && s.k - tw < 1 ? .012 * Math.sin((s.k - tw) * 30) * (1 - s.k + tw) : 0; const at = (i, d, two) => [x0 + i * dx + (two ? (d ? .032 : -.032) : 0), ROW['3d'][1]];
          /* electrons: 0 and 5 share box 1; 3 and 4 move over when pushed */
          const A = [[0, 0, 1], [1, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [0, 1, 1]], B = [[0, 0, 1], [1, 0, 1], [2, 0, 1], [1, 1, 1], [2, 1, 1], [0, 1, 1]]; E.forEach((e, i) => { const a = at(...A[i]), c = at(...B[i]), m = i === 3 || i === 4, h = m ? .13 * Math.sin(Math.PI * u) : 0; e.put(a[0] + (c[0] - a[0]) * u + wig, a[1] + h, .03, A[i][1] + (B[i][1] - A[i][1]) * u); });
          for (const n in box) box[n].forEach((o, i) => o.lit(q > .6 && U.some(([a, j]) => a === n && j === i))); D.forEach((g, i) => { const [n, j] = U[i], a = C.at(i, new T.Vector3()), tx = x0 + j * dx, ty = ROW[n][1]; g.tint(COL[p.c]); g.position.set(a.x + (tx - a.x) * q, a.y + (ty - a.y) * q + .1 * Math.sin(Math.PI * q), .1 - .07 * q); g.visible = q > .01; });
          C.put({ shape: 'oct', L: Array(6).fill(p.c), metal: X.COB, edges: q > .9, far: Array(6).fill(.3 * (1 - q)) }); C.G.rotation.set(.34, .55 + .2 * Math.sin(s.k * .5), 0);
        },
        read() {
          const p = s.P, n = PN[p.c], a = s.alone(), st = p.c === 'NH3';
          const v = p.se && msg !== 'done' ? ['equation rest', st ? 'Room was made: two 3d boxes in use' : 'The pairs use two 4d boxes', st ? 'The six pairs take two 3d, one 4s and three 4p boxes. Short name: d²sp³. No electron is alone.' : 'The six pairs take one 4s, three 4p and two 4d boxes. Short name: sp³d². Four electrons stay alone.'] : msg === 'done' ? ['equation', 'The seats are taken already', 'Choose the partner again to start from the beginning.'] : msg === 'weak' ? ['equation', 'F⁻ is too weak to push', 'The electrons stay alone in their boxes. Now press Seat six and see where the pairs go.'] : msg === 'first' ? ['equation', 'NH₃ is strong: push first', 'Press Push. Then there is room in the 3d boxes.'] : ps() ? ['equation', 'Two 3d boxes are empty now', 'The six electrons sit in three boxes, in pairs. Now press Seat six.'] : ['equation', 'No empty 3d box yet', `Cobalt has six electrons in its five 3d boxes, and four of them are alone. ${st ? 'Press Push.' : 'Can F⁻ push them together? Try it.'}`];
          return { r: { a: a + '', e: ps() ? '2' : '0', s: (p.se ? 6 : 0) + ' of 6', h: p.se ? st ? 'd²sp³' : 'sp³d²' : 'not yet' }, verdict: v, table: LAB.rec(s, ['Partner', 'Alone', 'Boxes in use'], 'Seat them') };
        },
        labels: [...Object.keys(ROW).map((n, i) => ({ cls: ['gold', '', 'cyan', 'gold'][i], text: n, at: v => v.set(x0 - .155, ROW[n][1], .02), pr: 9 - i, lift: 0 })), { text: () => 'Co³⁺ and 6 ' + PN[s.P.c], at: v => v.set(cx, cy + .53, 0), pr: 5, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: which shape ===== */
/* [NiCl4]2- sp3, [Ni(CN)4]2- dsp2, [Co(NH3)6]3+ d2sp3 */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, Z = [['4 Cl⁻', 'tetra', Array(4).fill('Cl'), 'sppp', 'sp³', 'tetrahedron', '[NiCl₄]²⁻', 0x9fae7c, 'One s and three p boxes mix. They point to the four corners of a tetrahedron.'], ['4 CN⁻', 'square', Array(4).fill('CN'), 'dspp', 'dsp²', 'flat square', '[Ni(CN)₄]²⁻', 0x9fae7c, 'One d, one s and two p boxes mix. They point to the four corners of a flat square.'], ['6 NH₃', 'oct', Array(6).fill('NH3'), 'ddsppp', 'd²sp³', 'octahedron', '[Co(NH₃)₆]³⁺', X.COB, 'Six boxes mix. They point up, down and to four sides: an octahedron.']], XS = [-.62, 0, .62], BC = { s: 0xe0303f, p: 0x2f6fe8, d: 0xe09a1c }, SH = ['tetrahedron', 'flat square', 'octahedron'];
  LAB.act({
    nav: 'Which shape?', title: 'The boxes give the shape', live: 2, startLabel: 'Run', hold: 3.4, place: 'study', cam: { target: [0, .55, 0], dir: [.01, .05, 1], w: 1.94, wNarrow: 1.94, h: 1.16 },
    explain: 'The boxes that the partners use mix to equal seats. Look at the coloured blocks: s, p and d. Which shape do the seats form? Make a guess, then show it.',
    params: [{ key: 'c', type: 'choice', label: 'Partners', def: 0, options: P([0, '4 Cl⁻'], [1, '4 CN⁻'], [2, '6 NH₃']) }, { key: 'g', type: 'choice', label: 'My guess', def: '', options: P(...SH) }, { key: 'w', type: 'pad', label: 'Look', options: P(['show', 'Show the shape']) }],
    reads: [{ k: 'f', label: 'Complex', c: 'amber' }, { k: 'n', label: 'Boxes in use' }, { k: 'm', label: 'Name of the mix', c: 'cyan' }, { k: 's', label: 'Shape', c: 'net' }], table: true,
    steps: ['Nickel with four Cl⁻: read the four blocks. Guess the shape and show it.', 'Nickel with four CN⁻: one block is different. Does the shape change?', 'Cobalt with six NH₃: six blocks. Which shape now?', 'Compare the two nickel complexes: both have four partners!'],
    remember: ['sp³: four seats, tetrahedron. Example [NiCl₄]²⁻.', 'dsp²: four seats, flat square. Example [Ni(CN)₄]²⁻.', 'd²sp³ or sp³d²: six seats, octahedron. Example [Co(NH₃)₆]³⁺.', 'Count the small numbers: sp³ = 1 + 3 = 4 boxes = 4 seats.'],
    auto: [{ set: { c: 0, n: 1 }, say: 'One s and three p: four seats, a tetrahedron.' }, { set: { c: 1, n: 2 }, say: 'One d, one s, two p: four seats too, but a flat square.' }, { set: { c: 2, n: 3 }, say: 'Two d, one s, three p: six seats, an octahedron.' }],
    note: 'CN⁻ is strong. It pushes the 3d electrons of nickel together and sets one d box free. Cl⁻ is weak and cannot do this.', start: { c: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, open = {}, auto = () => LAB.app.mode === 'auto', shown = i => auto() ? i < (s.P.n || 0) : !!open[i]; let out = '';
      const U = Z.map((z, i) => { const x = XS[i]; X.disc(root, b, x, .77, .285, -.25, .1); const C = X.cplx(root, [x, .77, 0], { k: .76 }), ask = LAB.card(root, .34, .34, 320), fr = K.mesh(new T.TorusGeometry(.3, .012, 10, 90), X.std(0xe0407f, { emissive: 0xe0407f, emissiveIntensity: .35 }), [x, .77, -.235], null, false); ask.position.set(x, .77, .02); ask.put('', '?', '', 0x4a3f78); root.add(fr); const n = z[3].length; b.add(K.rbox(.6, .1, .26, .01), X.std(0x8d5b30), [x, .05, .02]); [...z[3]].forEach((c, j) => { const bx = x + (j - (n - 1) / 2) * .098; root.add(K.mesh(K.rbox(.09, .13, .1, .012), X.std(BC[c], { roughness: .4, emissive: BC[c], emissiveIntensity: .12 }), [bx, .168, .03])); X.words(root, c, [bx, .172, .082], .11, '#ffffff', 'center', .09); }); return { C, ask, fr }; });
      return {
        tmax: 5, shown, out: () => out, all: () => Object.keys(open).length, clock: () => [0, 1, 2].filter(shown).length + ' of 3 shapes', onParam(k) { if (k === 'c') s.P.g = ''; out = ''; }, manual() { Object.assign(s.P, { c: 0, g: '' }); out = ''; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; for (const k in open) delete open[k]; s.P.g = ''; out = ''; },
        action() { const i = s.P.c, z = Z[i]; open[i] = 1; out = s.P.g === '' ? 'show' : s.P.g === z[5] ? 'right' : 'wrong'; s.note([z[6], z[4], z[5]]); },
        sync() { U.forEach((q, i) => { const on = shown(i), z = Z[i], u = LAB.glide(o, 'f' + i, on ? 1 : 0, .004); q.ask.visible = !on; q.C.G.visible = on; q.C.put({ shape: z[1], L: z[2], metal: z[7], far: z[2].map(() => .8 * (1 - u)) }); q.C.G.rotation.set(z[1] === 'square' ? 1.05 : z[1] === 'tetra' ? .12 : .34, (z[1] === 'square' ? 0 : .5) + .3 * Math.sin(s.k * .6 + i), 0); q.fr.visible = i === s.P.c; }); },
        read() {
          const i = s.P.c, z = Z[i], on = shown(i), n = { s: 0, p: 0, d: 0 }; for (const c of z[3]) n[c]++; const N = ['d', 's', 'p'].filter(c => n[c]).map(c => n[c] + ' ' + c).join(', ');
          const v = on ? ['equation rest', out === 'right' ? `Right: ${z[5]}` : out === 'wrong' ? `It is ${i === 2 ? 'an' : 'a'} ${z[5]}` : `${z[4]} gives ${i === 2 ? 'an' : 'a'} ${z[5]}`, z[8]] : ['equation', `${z[0]}: ${N}`, `${z[3].length} boxes, so ${z[3].length} equal seats. ${s.P.g === '' ? 'Which shape do they form? Make a guess.' : 'Now press Show the shape.'}`];
          return { r: { f: z[6], n: N, m: z[4], s: on ? z[5] : '?' }, verdict: v, table: LAB.rec(s, ['Complex', 'Mix', 'Shape'], 'Show one') };
        },
        labels: Z.flatMap((z, i) => [{ cls: ['gold', 'cyan', 'net'][i], text: z[0], at: v => v.set(XS[i], 1.095, -.1), pr: 9 - i, lift: 0 }, { text: () => shown(i) ? z[5] : z[4], at: v => v.set(XS[i], .37, .05), pr: 6 - i, lift: 0 }])
      };
    }
  });
})();

/* ===== tab: magnet test ===== */
/* Electrons that are alone make a complex magnetic. Co3+ 3d6, Ni2+ 3d8. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, Z = [0, ['[CoF₆]³⁻', 'oct', Array(6).fill('F'), 6, false, X.COB, 'F⁻ is weak'], ['[Co(NH₃)₆]³⁺', 'oct', Array(6).fill('NH3'), 6, true, X.COB, 'NH₃ is strong'], ['[NiCl₄]²⁻', 'tetra', Array(4).fill('Cl'), 8, false, 0x9fae7c, 'Cl⁻ is weak'], ['[Ni(CN)₄]²⁻', 'square', Array(4).fill('CN'), 8, true, 0x9fae7c, 'CN⁻ is strong']], al = (i, p) => X.alone(X.fill5(Z[i][3], p));
  LAB.act({
    nav: 'Magnet test', title: 'Does the magnet pull it?', live: 2, startLabel: 'Run', hold: 3.4, place: 'lab', cam: { target: [.02, .58, 0], dir: [.015, .05, 1], w: 1.9, wNarrow: 1.9, h: 1.18 },
    explain: 'An electron that is alone acts like a tiny magnet. In a pair, two electrons cancel each other. So a real magnet tells which picture is right: A with lonely electrons, or B with pairs.',
    params: [{ key: 'z', type: 'range', label: 'Complex', min: 1, max: 4, step: 1, def: 1, fmt: v => Z[v][0] }, { key: 'g', type: 'choice', label: 'My guess', def: '', options: P(['A', 'picture A'], ['B', 'picture B']) }, { key: 'w', type: 'pad', label: 'Magnet', options: P(['on', 'Magnet on']) }],
    reads: [{ k: 'p', label: 'The magnet', c: 'amber' }, { k: 'n', label: 'Electrons alone' }, { k: 'r', label: 'Right picture', c: 'net' }, { k: 'd', label: 'Complexes tested', c: 'cyan' }], table: true,
    steps: ['[CoF₆]³⁻: look at the pictures A and B. Which one do you believe?', 'Press Magnet on and watch the spring.', 'Test [Co(NH₃)₆]³⁺. Same metal, but what is different?', 'Test the two nickel complexes too.'],
    remember: ['Electrons alone: the magnet pulls. This is called paramagnetic.', 'All electrons in pairs: the magnet does not pull. This is called diamagnetic.', '[CoF₆]³⁻ has 4 electrons alone, [NiCl₄]²⁻ has 2.', '[Co(NH₃)₆]³⁺ and [Ni(CN)₄]²⁻ have none.'],
    auto: [{ set: { z: 1, on: 1 }, say: 'With F⁻ the magnet pulls. Four electrons are alone: picture A.' }, { set: { z: 2, on: 1 }, say: 'With NH₃ nothing happens. All electrons are in pairs: picture B.' }, { set: { z: 3, on: 1 }, say: 'Nickel with Cl⁻ is pulled: two electrons are alone.' }, { set: { z: 4, on: 1 }, say: 'Nickel with CN⁻ is not pulled. So it is flat, with dsp² boxes.' }],
    note: 'Model: one large unit hangs on the spring instead of a real powder. More lonely electrons: a stronger pull.', start: { z: 1, g: '', on: 0 },
    make(s, { root, b }) {
      const seen = new Set(), cx = -.46, top = 1.14; let t0 = -9; class H extends T.Curve { getPoint(u, v = new T.Vector3()) { const a = u * 2 * Math.PI * 8; return v.set(.045 * Math.cos(a), u, .045 * Math.sin(a)); } } const spring = K.mesh(new T.TubeGeometry(new H(), 220, .008, 8), M.steel()); root.add(spring); b.add(K.rbox(.4, .125, .26, .01), X.std(0x8d5b30), [cx, .0625, .02]).add(K.rbox(.5, .03, .05, .008), X.std(0x35506a), [cx - .1, top + .015, 0]).add(K.cyl(.014, .014, top, 16), M.steel(), [cx - .33, top / 2, 0]).add(K.cyl(.09, .1, .02, 40), M.black(), [cx - .33, .01, 0]);
      const C = X.cplx(root, [cx, .66, 0], { k: .8 }); for (const [x, c] of [[-1, 0xd02a3a], [1, 0x2f6fd0]]) b.add(K.rbox(.17, .15, .2, .012), X.std(c, { roughness: .35 }), [cx + x * .088, .2, .02]); X.words(root, 'N', [cx - .088, .2, .123], .12, '#ffffff', 'center', .12); X.words(root, 'S', [cx + .088, .2, .123], .12, '#ffffff', 'center', .12); const halo = K.mesh(new T.SphereGeometry(.2, 36, 24), new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .16, depthWrite: false }), [cx, .29, .02], null, false); halo.scale.set(1.15, .8, 1); root.add(halo);
      const bx = .4, px = i => bx - .34 + i * .17, Q = [.8, .36].map((y, r) => { X.panel(root, b, bx, y, .96, .36, -.1, 0xffffff); const box = Array.from({ length: 5 }, (_, i) => X.boxo(root, px(i), y - .035, -.05, .155)), e = Array.from({ length: 8 }, () => X.electron(root)), fr = [[1, .016, 0, .19], [1, .016, 0, -.19], [.016, .38, -.49, 0], [.016, .38, .49, 0]].map(([w, h, x, dy]) => { const m = K.mesh(K.rbox(w, h, .02, .005), X.std(0x17a04a, { emissive: 0x17a04a, emissiveIntensity: .35 }), [bx + x, y + dy, -.09], null, false); root.add(m); return m; }); return { y, box, e, fr }; });
      const on = () => s.P.on ? 1 : 0, n = () => al(s.P.z, Z[s.P.z][4]), drop = () => { const u = on() ? LAB.app.mode === 'auto' ? LAB.ease(s.t, .6, 1.8) : LAB.ease(s.k - t0, 0, 1.2) : 0; return n() ? u * (.05 + .028 * n()) : 0; };
      return {
        tmax: 5, alone: n, pulled: () => n() > 0, tested: () => seen.size, drop, clock: () => seen.size + ' of 4 tested', onParam(k) { if (k === 'z') { s.P.on = 0; s.P.g = ''; } }, manual() { Object.assign(s.P, { z: 1, g: '', on: 0 }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; seen.clear(); s.P.on = 0; s.P.g = ''; },
        action() { if (!s.P.on) t0 = s.k; s.P.on = 1; seen.add(s.P.z); s.note([Z[s.P.z][0], n() ? 'pulls' : 'does not pull', n() + '']); },
        sync() {
          const z = Z[s.P.z], d = drop(), y = .78 - d + (d ? .006 * Math.sin(s.k * 7) : 0), hook = y + .07; C.G.position.y = y; C.put({ shape: z[1], L: z[2], metal: z[5], edges: false }); C.G.rotation.set(z[1] === 'square' ? .9 : z[1] === 'tetra' ? .12 : .34, .5 + .25 * Math.sin(s.k * .5), 0); const y1 = y + (z[1] === 'square' ? .1 : .24); spring.position.set(cx, y1, 0); spring.scale.y = Math.max(.02, top - y1); halo.visible = !!on();
          Q.forEach((q, r) => { const L = X.fill5(z[3], r === 1), m = Array(5).fill(0); L.forEach(([b]) => m[b]++); q.e.forEach((e, i) => { const a = L[i]; e.visible = !!a; if (a) e.put(px(a[0]) + (m[a[0]] > 1 ? a[1] ? .033 : -.033 : 0), q.y - .035, -.02, a[1]); }); q.box.forEach((c, i) => c.lit(m[i] === 1, 0xffef9a)); const ok = !!on() && (r === 1) === z[4]; q.fr.forEach(f => { f.visible = ok; }); });
        },
        read() {
          const z = Z[s.P.z], a = n(), R = z[4] ? 'B' : 'A', g = s.P.g, o = on(), auto = LAB.app.mode === 'auto', all = seen.size === 4 && !auto, hd = a ? 'The magnet pulls: picture A is right' : 'No pull: picture B is right';
          const v = o ? ['equation rest', all ? 'All four complexes are tested!' : g === '' || auto ? hd : g === R ? `Right guess: picture ${R}` : `The magnet says: picture ${R}`, a ? `${z[6]}, so ${a === 2 ? 'two' : 'four'} electrons stay alone. Each one is a tiny magnet.` : `${z[6]} and pushes the electrons into pairs. In a pair they cancel each other.`] : ['equation', `A: ${al(s.P.z, false)} alone. B: none alone.`, `Yellow boxes hold one lonely electron. ${g === '' ? `${z[6]}. Which picture is right?` : 'Now press Magnet on and watch the spring.'}`];
          return { r: { p: o ? a ? 'pulls' : 'does not pull' : 'is off', n: o ? a + '' : '?', r: o ? 'picture ' + R : '?', d: seen.size + ' of 4' }, verdict: v, table: LAB.rec(s, ['Complex', 'The magnet', 'Alone'], 'Test one') };
        },
        labels: [{ text: 'picture A: electrons alone', at: v => v.set(bx, .945, -.05), pr: 9, lift: 0 }, { cls: 'cyan', text: 'picture B: in pairs', at: v => v.set(bx, .505, -.05), pr: 8, lift: 0 }, { cls: 'gold', text: () => on() ? n() ? 'pulled down' : 'not pulled' : '', at: v => v.set(cx, .385, .1), pr: 7, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Boxes, shapes, magnets', place: 'stage', note: 'Valence bond model. A box is an orbital.', explain: 'Five short tasks. Think of the boxes!',
  params: [{ key: 'b', type: 'range', label: 'Empty boxes', min: 0, max: 8, step: 1, dec: 0, unit: '', def: 0 }, { key: 'f', type: 'choice', label: 'Shape', options: LAB.pick('tetrahedron', 'octahedron', 'flat square') }, { key: 'd', type: 'range', label: '3d boxes', min: 0, max: 5, step: 1, dec: 0, unit: '', def: 0 }, { key: 'a', type: 'range', label: 'Electrons alone', min: 0, max: 5, step: 1, dec: 0, unit: '', def: 0 }, { key: 'p', type: 'choice', label: 'The magnet pulls', options: LAB.pick('[Ni(CN)₄]²⁻', '[NiCl₄]²⁻') }],
  missions: {
    1: { n: 'Room for everybody', q: 'Six partners sit down on a metal ion. Each one brings one pair of electrons. How many empty boxes do they need?', use: ['b'], check: P => P.b === 6 || (P.b === 3 ? 'Two pairs do not fit into one box.' : 'One box for each pair.'), eff: 'Six pairs need six empty boxes.' },
    2: { n: 'Read the blocks', q: 'In [Ni(CN)₄]²⁻ the partners use one d, one s and two p boxes: dsp². Which shape is it?', use: ['f'], check: P => P.f === 'flat square' || (P.f === 'tetrahedron' ? 'That would be one s and three p boxes.' : 'An octahedron needs six boxes.'), eff: 'dsp² gives four seats in a flat square.' },
    3: { n: 'Inside d²sp³', q: '[Co(NH₃)₆]³⁺ uses the mix d²sp³. How many 3d boxes does it use?', use: ['d'], check: P => P.d === 2 || (P.d === 3 ? 'The small 3 belongs to p.' : 'Look at the small number behind d.'), eff: 'd² means two d boxes. Then one s and three p.' },
    4: { n: 'Five electrons', q: 'Fe³⁺ has five 3d electrons. In [Fe(CN)₆]³⁻ CN⁻ pushes them together into three boxes. How many stay alone?', use: ['a'], check: P => P.a === 1 || (P.a === 5 ? 'CN⁻ is strong. They do not all stay alone.' : 'Two fit into each box. Five is an odd number.'), eff: 'Two pairs and one lonely electron.' },
    5: { n: 'Ask the magnet', q: 'Cl⁻ is weak, CN⁻ is strong. Which nickel complex does the magnet pull?', use: ['p'], check: P => P.p === '[NiCl₄]²⁻' || 'CN⁻ pushes all electrons into pairs. Then there is no pull.', eff: 'With Cl⁻ two electrons stay alone. So the magnet pulls.' }
  },
  steps: ['Read the mission.', 'Draw the boxes in your mind.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['One pair needs one empty box.', 'sp³ tetrahedron, dsp² flat square, d²sp³ octahedron.', 'Strong partners push electrons into pairs.', 'Lonely electrons make a complex magnetic.'],
  auto: [{ set: { m: 1, b: 3 }, say: 'Two pairs do not fit into one box.' }, { set: { m: 1, b: 6 }, say: 'One box for each pair: six boxes. Correct.' }, { set: { m: 2, f: 'flat square' }, say: 'dsp² gives a flat square.' }]
}, { 1: [['partners', 'six', ''], ['each brings', 'one pair', ''], ['boxes', '6', '']], 2: [['metal', 'nickel', ''], ['mix', 'dsp²', ''], ['shape', 'square', 'flat']], 3: [['metal', 'cobalt', ''], ['mix', 'd²sp³', ''], ['3d boxes', '2', '']], 4: [['electrons', '5', 'in 3d'], ['boxes', '3', 'after the push'], ['alone', '1', '']], 5: [['weak', 'Cl⁻', ''], ['strong', 'CN⁻', ''], ['pulled', '[NiCl₄]²⁻', '2 alone']] });
