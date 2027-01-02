/* Crystal field theory (Class 12): splitting of the d orbitals, high spin and low spin, colour and five missions. */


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

/* ===== tab: the push ===== */
/* Five d shapes. Six partners come along the three axes. Shapes with arms on the axes rise by 0.6 of the step, the others sink by 0.4.
   Chemistry axes: x = right, y = to the viewer, z = up. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, h = Math.SQRT1_2, AX = X.AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], four = (a, b) => [1, -1].flatMap(p => [1, -1].map(q => a.map((v, i) => h * (p * v + q * b[i]))));
  const ex = [1, 0, 0], ey = [0, 0, 1], ez = [0, 1, 0], D = X.DORB = [['d z²', [ez, [0, -1, 0]], 1], ['d x²−y²', [ex, [-1, 0, 0], ey, [0, 0, -1]], 1], ['d xy', four(ex, ey), 0], ['d yz', four(ey, ez), 0], ['d zx', four(ez, ex), 0]], XS = [-.78, -.39, 0, .39, .78];
  LAB.act({
    nav: 'The push', title: 'Who gets pushed up?', live: 2, startLabel: 'Run', hold: 3.2, place: 'hall', cam: { target: [0, .47, 0], dir: [.01, .08, 1], w: 2.0, wNarrow: 2.0, h: 1.2 },
    explain: 'Electrons of the metal live in five shapes. Six partners, the blue balls, come closer from six sides. Electrons and partners push each other away. Which shapes get the strongest push?',
    params: [{ key: 'd', type: 'range', label: 'Partners come closer', min: 0, max: 10, step: 1, dec: 0, unit: '', def: 0 }, { key: 'r', type: 'range', label: 'Turn the shapes', min: 0, max: 360, step: 10, dec: 0, unit: '°', def: 30 }, { key: 'g', type: 'choice', label: 'My guess: pushed up', def: '', options: P([2, '2 shapes'], [3, '3 shapes']) }],
    reads: [{ k: 'p', label: 'Partners are', c: 'cyan' }, { k: 'u', label: 'Pushed up', c: 'amber' }, { k: 'l', label: 'Sink down', c: 'net' }, { k: 's', label: 'Step between them' }], table: false,
    steps: ['Look at the five shapes. Which ones have arms that point straight at the blue balls?', 'Make a guess: how many shapes get pushed up?', 'Move the partners closer, slowly up to 10.', 'Turn the shapes. Where do the arms of the lower three point?'],
    remember: ['Two shapes point at the partners. They go up. Three shapes point between them. They go down.', 'The upper two are called eg, the lower three are called t₂g.', 'The step between them is the crystal field splitting, Δₒ.', 'Up: 0.6 of the step. Down: 0.4 of the step.'],
    auto: [{ set: { d: 0, r: 30 }, say: 'Partners far away: all five shapes stand at the same height.' }, { set: { d: 5, r: 30 }, say: 'They come closer. Arms that point at a partner get a strong push.' }, { set: { d: 10, r: 60 }, say: 'Two shapes are up, three are down. There is a step between them!' }],
    note: 'Each shape is an orbital: the space where an electron can be found. Height shows energy. All six partners sit around one metal ion.', start: { d: 0, r: 30, g: '' },
    make(s, { root, b }) {
      const o = {}, tear = K.lathe([[0, 0], [.1, .12], [.25, .34], [.36, .58], [.37, .76], [.28, .92], [.14, .985], [0, 1]].map(([a, c]) => [a * .128, c * .128]), 34), up = new T.Vector3(0, 1, 0), G = D.map(([n, dirs, hi], i) => {
        const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: 0x8a6fe0, roughness: .35, clearcoat: .6, envMapIntensity: .4 }), pl = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }); dirs.forEach(d => { const q = K.mesh(tear, m); q.quaternion.setFromUnitVectors(up, new T.Vector3(...d)); g.add(q); }); if (i === 0) g.add(K.mesh(new T.TorusGeometry(.052, .021, 16, 44).rotateX(Math.PI / 2), m)); const B = AX.map(() => { const q = K.mesh(new T.SphereGeometry(.027, 24, 16), X.std(0x1f5fe8, { roughness: .3 })); g.add(q); return q; }); const plate = K.mesh(K.rbox(.33, .018, .2, .006), pl); root.add(g, plate); return { g, m, pl, B, plate, hi, hit: AX.map(a => hi && dirs.some(d => Math.abs(d[0] - a[0]) + Math.abs(d[1] - a[1]) + Math.abs(d[2] - a[2]) < .01)) };
      }), Y = .5, H = .44;
      const back = K.mesh(K.rbox(1.96, .96, .016, .012), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .12 }), [0, .55, -.3]); root.add(back); b.add(K.rbox(2.0, .05, .5, .012), M.wood(), [0, .025, 0]); const lines = [0, 1].map(i => { const m = K.mesh(K.box(1.9, .006, .004), new T.MeshBasicMaterial({ color: i ? 0xe0561c : 0x128a74 }), null, null, false); root.add(m); return m; }), ar = K.link(new T.MeshBasicMaterial({ color: 0xd3122c }), .007); root.add(ar);
      const st = () => s.P.d / 10;
      return {
        tmax: 5, heights: () => D.map(q => (q[2] ? .6 : -.4) * st()), clock: () => s.P.d === 0 ? 'partners far away' : s.P.d < 7 ? 'partners come closer' : 'partners very close',
        sync() {
          const u = LAB.glide(o, 'u', st(), .003), r = LAB.glide(o, 'r', s.P.r * Math.PI / 180, .003), dist = .235 - .078 * u; G.forEach((q, i) => { const y = Y + H * u * (q.hi ? .6 : -.4); q.g.position.set(XS[i], y, 0); q.g.rotation.set(.42, r, 0); const c = LAB.mix(0x8a6fe0, q.hi ? 0xf0601c : 0x16a085, u); q.m.color.setHex(c); q.pl.color.setHex(LAB.mix(0xd8dfe6, c, .8 * u)); q.plate.position.set(XS[i], y - .205, 0); q.B.forEach((m, j) => { const a = AX[j]; m.position.set(a[0] * dist, a[1] * dist, a[2] * dist); if (q.hit[j]) { m.material.color.setHex(LAB.mix(0x1f5fe8, 0xe01030, u)); m.scale.setScalar(1 + .35 * u); } }); });
          const yu = Y + H * u * .6 - .205, yl = Y - H * u * .4 - .205; lines[1].position.set(0, yu, -.28); lines[0].position.set(0, yl, -.28); ar.visible = u > .12; if (u > .12) ar.put([-.195, yl, -.1], [-.195, yu, -.1]);
        },
        read() {
          const d = s.P.d, auto = LAB.app.mode === 'auto', g = s.P.g;
          const v = d === 0 ? ['equation', 'All five at the same height', g === '' && !auto ? 'Make a guess: how many shapes point straight at the blue balls? Then move the partners closer.' : 'The partners are far away. Nobody is pushed.'] : d < 7 ? ['equation', 'The shapes move apart', 'Arms that point straight at a partner feel a strong push. Arms that point between the partners feel less.'] : ['equation rest', g === '' || auto ? 'Two up, three down' : g === 2 ? 'Right guess: two up, three down' : 'Only two go up, three go down', 'The two orange shapes hit the partners, see the red balls. The arms of the three green ones point between them.'];
          return { r: { p: d === 0 ? 'far away' : d < 7 ? 'coming closer' : 'very close', u: d ? '2 shapes' : 'none', l: d ? '3 shapes' : 'none', s: d === 0 ? 'no step' : d < 7 ? 'small' : 'large' }, verdict: v };
        },
        labels: [...D.map(([n], i) => ({ cls: i < 2 ? '' : 'net', text: n, at: v => v.set(XS[i], .035, .26), pr: 7, lift: 0 })), { cls: 'gold', text: () => s.P.d > 2 ? 'the step' : '', at: v => v.set(-.195, Y + .02, 0), pr: 8, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: pair up or climb ===== */
/* Fe2+ has six d electrons. Weak partners (H2O): step smaller than the cost of a pair. Strong partners (CN-): step larger. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, SIDE = [['H2O', 'H₂O', .2, 'small step'], ['CN', 'CN⁻', .47, 'large step']];
  /* places in the order of filling: [tray 0-2 lower, 3-4 upper; 0 first, 1 second] */
  const fill = X.fillD = (n, strong) => { const L = []; for (let i = 0; i < 3; i++) L.push([i, 0]); const pair = [0, 1, 2].map(i => [i, 1]), high = [[3, 0], [4, 0]]; L.push(...(strong ? [...pair, ...high] : [...high, ...pair]), [3, 1], [4, 1]); return L.slice(0, n); }, single = X.singleD = (n, strong) => { const c = Array(5).fill(0); fill(n, strong).forEach(([i]) => c[i]++); return c.filter(v => v === 1).length; }, W = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
  LAB.act({
    nav: 'Pair or climb?', title: 'The cheaper way wins', live: 2, startLabel: 'Run', hold: 3.4, place: 'study', cam: { target: [0, .48, 0], dir: [.01, .07, 1], w: 1.98, wNarrow: 1.98, h: 1.24 },
    explain: 'Iron, Fe²⁺, has six electrons to place. On the left sit weak partners: the step is small. On the right sit strong partners: the step is large. Add electrons one by one and compare!',
    params: [{ key: 'w', type: 'pad', label: 'Electrons', options: P(['add', 'Add electron'], ['new', 'Again']) }, { key: 'g', type: 'choice', label: 'My guess: number 4 will climb', def: '', options: P(['l', 'left'], ['r', 'right'], ['b', 'both']) }],
    reads: [{ k: 'n', label: 'Electrons', c: 'amber' }, { k: 'l', label: 'Alone, with H₂O' }, { k: 'r', label: 'Alone, with CN⁻', c: 'cyan' }, { k: 'm', label: 'A magnet pulls', c: 'net' }], table: true,
    steps: ['Add three electrons. Each one takes its own tray.', 'Guess: where will electron number 4 climb up?', 'Add electrons 4, 5 and 6. Compare left and right.', 'Count the electrons that are alone. Which iron does a magnet pull?'],
    remember: ['Small step: climbing is cheaper than sitting in a pair. Many electrons stay alone: high spin.', 'Large step: sitting in a pair is cheaper. Few electrons are alone: low spin.', 'Weak partners: I⁻, Br⁻, Cl⁻, F⁻, H₂O. Strong partners: NH₃, en, CN⁻, CO.', 'Electrons that are alone make the substance magnetic.'],
    auto: [{ set: { n: 3 }, say: 'Three electrons: everyone takes a tray of their own.' }, { set: { n: 5 }, say: 'Left: number 4 and 5 climb the small step. Right: they pair up below.' }, { set: { n: 6 }, say: 'Six electrons: four alone on the left, none alone on the right.' }],
    note: 'Model: one tray is one orbital and holds two electrons. A yellow and a blue ball together are a pair.', start: { n: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, CX = [-.49, .49], Y0 = .48, add = []; b.add(K.rbox(1.96, .03, .5, .01), M.wood(), [0, .015, 0]);
      const U = SIDE.map(([lg, , st], k) => { const x = CX[k]; root.add(K.mesh(K.rbox(.94, .68, .016, .014), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .14 }), [x, .74, -.14])); const C = X.cplx(root, [x, .205, .02], { k: .56 }), pos = [[-.24, 0], [0, 0], [.24, 0], [-.12, st], [.12, st]].map(([a, h]) => [x + a + .06, Y0 + h, 0]); pos.forEach((p, i) => { const c = i < 3 ? 0x16a085 : 0xf0601c; b.add(K.lathe([[0, 0], [.085, 0], [.098, .012], [.1, .034], [.09, .034], [.084, .016], [0, .014]], 48), X.std(c, { roughness: .4 }), p); }); const e = Array.from({ length: 6 }, () => { const g = new T.Group(), m = X.std(0xffc62e, { roughness: .3, emissive: 0xffa000, emissiveIntensity: .25 }); g.add(K.mesh(new T.SphereGeometry(.04, 32, 22), m)); root.add(g); g.m = m; return g; }), ar = K.link(new T.MeshBasicMaterial({ color: 0xd3122c }), .007); root.add(ar); ar.put([x - .37, Y0 + .02, 0], [x - .37, Y0 + st + .02, 0]); for (const h of [0, st]) b.add(K.box(.09, .007, .007), new T.MeshBasicMaterial({ color: 0xd3122c }), [x - .37, Y0 + h + .02, 0]); return { C, pos, e, x, st }; });
      const cnt = () => LAB.app.mode === 'auto' ? s.P.n || 0 : add.length, age = i => LAB.app.mode === 'auto' ? s.t - .3 - i * .45 : s.k - (add[i] === undefined ? 1e9 : add[i]);
      return {
        tmax: 5, count: cnt, clock: () => cnt() + ' of 6 electrons', manual() { Object.assign(s.P, { n: 0, g: '' }); add.length = 0; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; add.length = 0; s.P.g = ''; },
        action(k, v) { if (v === 'new') { add.length = 0; return; } if (add.length < 6) { add.push(s.k); const n = add.length; s.note([n + '', single(n, false) + '', single(n, true) + '']); } },
        sync() {
          const n = cnt(); U.forEach((u, k) => { u.C.put({ shape: 'oct', L: Array(6).fill(SIDE[k][0]), metal: 0xd9782a, edges: false }); u.C.G.rotation.set(.34, .55 + .2 * Math.sin(s.k * .6), 0); const L = fill(6, k === 1); u.e.forEach((g, i) => { const on = i < n && age(i) > 0; g.visible = on; if (!on) return; const [t, sec] = L[i], p = u.pos[t], mate = L.slice(0, n).findIndex((q, j) => q[0] === t && j !== i && age(j) > .6), z = LAB.ease(age(i), 0, .9), dx = mate >= 0 ? (sec ? .04 : -.04) : 0; g.position.set(p[0] + dx + (1 - z) * (u.x - p[0] + .1), p[1] + .056 + (1 - z) * (1.12 - p[1]), .0); const c = sec ? 0x2f7df0 : 0xffc62e; g.m.color.setHex(c); g.m.emissive.setHex(sec ? 0x1450c0 : 0xffa000); }); });
        },
        read() {
          const n = cnt(), a = single(n, false), z = single(n, true), g = s.P.g, auto = LAB.app.mode === 'auto';
          const v = n === 0 ? ['equation', 'Six electrons want a place', 'Press Add electron. The same electron arrives on both sides.'] : n < 3 ? ['equation', `The ${W[n - 1]} electron`, 'It takes an empty tray at the bottom. Nobody likes to share.'] : n === 3 ? ['equation', 'The lower trays are all in use', g === '' && !auto ? 'What will number 4 do? It can climb the step or share a tray. Make your guess!' : 'Number 4 must climb the step or share a tray. Add it!'] : n < 6 ? ['equation', n === 4 ? g === 'l' || auto ? 'Left it climbs, right it shares' : g === '' ? 'Number 4: two different ways' : 'Look: only the left one climbs' : 'The same again', 'Small step: climbing is cheaper. Large step: sharing a tray is cheaper.'] : ['equation rest', 'Left four alone, right nobody alone', 'The same iron, but other partners! A magnet pulls the iron with H₂O. It does not pull the one with CN⁻.'];
          return { r: { n: n + ' of 6', l: a + '', r: z + '', m: n === 0 ? 'nothing yet' : a && z ? 'both' : a ? 'only the left' : 'none' }, verdict: v, table: LAB.rec(s, ['Electrons', 'Alone, H₂O', 'Alone, CN⁻'], 'Add one') };
        },
        labels: [...SIDE.map(([, t], k) => ({ cls: k ? 'cyan' : '', text: 'weak strong'.split(' ')[k] + ': 6 ' + t, at: v => v.set(CX[k], .02, .22), pr: 8, lift: 0 })), ...SIDE.map(([, , st, t], k) => ({ cls: 'gold', text: t, at: v => v.set(CX[k] - .3, Y0 + st + .09, .02), pr: 7, lift: 0 }))]
      };
    }
  });
})();

/* ===== tab: where the colour comes from ===== */
/* Cobalt(III) with five NH3 and one more partner; the last one has six CN-. Light taken and colour seen: usual textbook values */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, BAND = [['red', 0xf01818], ['orange', 0xff8a10], ['yellow', 0xffe21a], ['green', 0x22c03a], ['blue-green', 0x14c4c0], ['blue', 0x2454f0], ['violet', 0x8a2be0]];
  const S = X.COLS = [['Cl', 'Cl⁻', 2, 535, 'violet', 0x7a2fd0, .13], ['H2O', 'H₂O', 4, 500, 'red', 0xd81f2a, .18], ['NH3', 'NH₃', 5, 475, 'yellow-orange', 0xf7a516, .23], ['CN', 'six CN⁻', 7, 310, 'pale yellow', 0xf6efb0, .36]];
  LAB.act({
    nav: 'Why colours?', title: 'One colour is taken', live: 2, startLabel: 'Run', hold: 3.6, place: 'lab', cam: { target: [0, .5, 0], dir: [.01, .08, 1], w: 1.98, wNarrow: 1.98, h: 1.26 },
    explain: 'White light is a mix of all colours. An electron takes one of them and jumps up the step. Our eye sees what is left! Change one partner and watch the step and the colour.',
    params: [{ key: 'c', type: 'choice', label: 'Partner', def: 0, options: P(...S.map((q, i) => [i, q[1]])) }, { key: 'g', type: 'choice', label: 'My guess: the step gets', def: '', options: P(['big', 'bigger'], ['small', 'smaller']) }],
    reads: [{ k: 't', label: 'Light that is taken', c: 'cyan' }, { k: 's', label: 'The step is' }, { k: 'l', label: 'We see', c: 'amber' }, { k: 'n', label: 'Partners around cobalt', c: 'net' }], table: true,
    steps: ['Start with Cl⁻. Which coloured ray does not come out of the glass?', 'Guess: does a stronger partner make the step bigger or smaller?', 'Try H₂O, then NH₃. Which ray is missing now?', 'Six CN⁻: all rays come out. What did the electron take?'],
    remember: ['The electron takes light with exactly the energy of the step.', 'We see the rest of the light: the complementary colour.', 'Bigger step: it takes light with more energy, from yellow to blue to ultraviolet.', 'No d electron, or no free place above: no such jump, and no colour.'],
    auto: [{ set: { c: 0 }, say: 'Cl⁻: small step. Yellow light is taken, the glass looks violet.' }, { set: { c: 1 }, say: 'H₂O: a bigger step takes blue-green. The glass looks red.' }, { set: { c: 2 }, say: 'NH₃: now blue light is taken. We see yellow-orange.' }, { set: { c: 3 }, say: 'CN⁻: the step is so big that it takes invisible light. Almost no colour.' }],
    note: 'The colours are usual textbook values for these cobalt salts. The heights of the steps and the sharp rays are a model.', start: { c: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, dy = .046, y0 = .165, bx = .0, C = X.cplx(root, [-.66, .82, 0], { k: .7 }); X.disc(root, b, -.66, .82, .25, -.2);
      const pot = LAB.pot(root, LAB.SHAPE.beaker(.2, .42), [bx, .05, 0], { op: .1, tint: true }); b.add(K.cyl(.235, .24, .05, 60), X.std(0xffffff), [bx, .025, 0]);
      const mk = c => new T.MeshBasicMaterial({ color: c, toneMapped: false }), rays = [...BAND, ['uv', 0xb9a8d8]].map(([n, c], i) => { const y = y0 + i * dy, h = i === 7 ? .012 : .034, a = K.mesh(K.box(.56, h, .05), mk(c), [-.475, y, 0], null, false), z = K.mesh(K.box(.46, h, .05), mk(c), [.43, y, 0], null, false); root.add(a, z); return { a, z, y }; });
      b.add(K.rbox(.17, .44, .2, .02), X.std(0x2b3742, { roughness: .4 }), [-.845, .33, 0]).add(K.rbox(.1, .11, .16, .01), X.std(0x59656f), [-.845, .055, 0]);
      const eye = new T.Group(); eye.add(K.mesh(new T.SphereGeometry(.13, 48, 34), X.std(0xffffff, { roughness: .25 })), K.mesh(new T.SphereGeometry(.075, 36, 24), X.std(0x6a4020, { roughness: .3 }), [-.075, 0, .012]), K.mesh(new T.SphereGeometry(.04, 28, 20), X.std(0x0a0c10, { roughness: .2 }), [-.12, 0, .018])); eye.position.set(.83, .33, 0); eye.rotation.y = .35; root.add(eye); b.add(K.cyl(.014, .014, .2, 16), M.steel(), [.83, .1, 0]).add(K.cyl(.07, .075, .016, 34), M.black(), [.83, .008, 0]);
      /* step with the jumping electron */
      const sx = .2, sy = .66; root.add(K.mesh(K.rbox(.96, .52, .016, .014), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .14 }), [sx + .18, .85, -.14])); const low = K.mesh(K.rbox(.52, .03, .14, .008), X.std(0x16a085)), top = K.mesh(K.rbox(.52, .03, .14, .008), X.std(0xf0601c)), ar = K.link(mk(0xffffff), .018), tip = K.mesh(new T.ConeGeometry(.042, .055, 24), ar.material, null, null, false), el = K.mesh(new T.SphereGeometry(.042, 32, 22), X.std(0xffc62e, { roughness: .3, emissive: 0xffa000, emissiveIntensity: .35 })); low.position.set(sx, sy, -.04); root.add(low, top, ar, tip, el); const eyeC = K.mesh(K.rbox(.3, .3, .03, .02), X.std(0xffffff, { roughness: .5 }), [.66, .84, -.08]); root.add(eyeC); const old = [];
      return {
        tmax: 6, taken: () => S[s.P.c][2], clock: () => 'cobalt with ' + S[s.P.c][1], onParam(k) { if (k === 'c') s.note([S[s.P.c][1], S[s.P.c][2] === 7 ? 'ultraviolet' : BAND[S[s.P.c][2]][0], S[s.P.c][4]]); },
        sync() {
          const q = S[s.P.c], tk = q[2], c = tk === 7 ? 0xb9a8d8 : BAND[tk][1]; C.put({ shape: 'oct', L: tk === 7 ? Array(6).fill('CN') : ['NH3', q[0], 'NH3', 'NH3', 'NH3', 'NH3'], metal: X.COB, edges: false }); C.G.rotation.set(.34, .55 + .2 * Math.sin(s.k * .6), 0); pot.put(.84, q[5], tk === 7 ? .55 : .93);
          rays.forEach((r, i) => { r.a.visible = i < 7 || tk === 7; r.z.visible = i < 7 && i !== tk; }); const h = LAB.glide(o, 'h', q[6], .003); top.position.set(sx, sy + h, -.04); const w = (s.k * .55) % 1, z = LAB.ease(w, .3, .55) * (1 - LAB.ease(w, .88, 1)); el.position.set(sx - .12, sy + .058 + h * z, -.02); ar.material.color.setHex(c); ar.put([sx + .03, sy + .02, .0], [sx + .03, sy + h - .055, .0]); tip.position.set(sx + .03, sy + h - .042, -.02); eyeC.material.color.setHex(q[5]);
        },
        read() {
          const i = s.P.c, q = S[i], uv = q[2] === 7, g = s.P.g, auto = LAB.app.mode === 'auto', nm = uv ? 'ultraviolet' : BAND[q[2]][0];
          const v = i === 0 ? ['equation', 'Yellow is taken, we see violet', g === '' && !auto ? 'The yellow ray does not come out. Make a guess about the step, then try a stronger partner.' : 'The yellow ray does not come out. The electron used it to jump up.'] : uv ? ['equation rest', g === 'small' && !auto ? 'The step grows: now it is very big' : 'The step is very big now', 'The electron takes ultraviolet light, which we cannot see. All colours come out, so the salt is almost colourless.'] : ['equation rest', `${nm[0].toUpperCase() + nm.slice(1)} is taken, we see ${q[4]}`, `${i === 1 ? 'H₂O is stronger than Cl⁻' : 'NH₃ is stronger than H₂O'}. The step is bigger, so the electron takes light with more energy.`];
          return { r: { t: nm, s: ['small', 'medium', 'big', 'very big'][i], l: q[4], n: uv ? '6 CN⁻' : i === 2 ? '6 NH₃' : '5 NH₃ + 1 ' + q[1] }, verdict: v, table: LAB.rec(s, ['Partner', 'Light taken', 'We see'], 'Change it') };
        },
        labels: [{ text: 'white light', at: v => v.set(-.62, .03, .12), pr: 7, lift: 0 }, { cls: 'cyan', text: () => S[s.P.c][2] === 7 ? 'invisible light: taken' : BAND[S[s.P.c][2]][0] + ' is missing', at: v => v.set(.44, y0 + (S[s.P.c][2] === 7 ? 7.4 : S[s.P.c][2]) * dy, .04), pr: 9, lift: 0 }, { cls: 'gold', text: 'the step', at: v => v.set(sx + .19, sy + S[s.P.c][6] / 2, .02), pr: 7, lift: 0 }, { text: () => S[s.P.c][4], at: v => v.set(.66, .84, 0), pr: 8, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Steps and colours', place: 'stage', note: 'All tasks are about six partners around one metal ion.', explain: 'Five short tasks. Think of the step!',
  params: [{ key: 'a', type: 'range', label: 'Shapes that go up', min: 0, max: 5, step: 1, dec: 0, unit: '', def: 0 }, { key: 'b', type: 'range', label: 'Electrons above', min: 0, max: 5, step: 1, dec: 0, unit: '', def: 0 }, { key: 'c', type: 'range', label: 'Pairs below', min: 0, max: 5, step: 1, dec: 0, unit: '', def: 0 }, { key: 'd', type: 'choice', label: 'We see', options: LAB.pick('green', 'violet', 'blue-green') }, { key: 'e', type: 'choice', label: 'Largest step', options: LAB.pick('H₂O', 'Cl⁻', 'CN⁻') }],
  missions: {
    1: { n: 'Who goes up?', q: 'Six partners come along the axes. How many of the five d orbitals point straight at them and go up?', use: ['a'], check: P => P.a === 2 || (P.a === 3 ? 'Three point between the partners. They go down.' : 'Only the shapes with arms on the axes go up.'), eff: 'Two go up (eg), three go down (t₂g).' },
    2: { n: 'A small step', q: 'An ion has four d electrons and weak partners. How many electrons climb to the upper two places?', use: ['b'], check: P => P.b === 1 || (P.b === 2 ? 'Three electrons fit below, one in each tray.' : 'The first three stay below. What does number 4 do?'), eff: 'The step is small, so electron number 4 climbs: high spin.' },
    3: { n: 'A large step', q: 'Fe²⁺ has six d electrons. Its partners are six strong CN⁻. How many pairs sit in the lower three places?', use: ['c'], check: P => P.c === 3 || 'The step is too large to climb. Six electrons share three trays.', eff: 'Six electrons make three pairs. Nobody is alone: low spin.' },
    4: { n: 'The colour of titanium', q: 'The ion [Ti(H₂O)₆]³⁺ takes blue-green light. Which colour do we see?', use: ['d'], check: P => P.d === 'violet' || (P.d === 'blue-green' ? 'This light is taken. It does not reach our eye.' : 'Green is next to blue-green. We see the opposite colour.'), eff: 'Blue-green is taken. What is left looks violet.' },
    5: { n: 'The strongest partner', q: 'Which of these partners makes the largest step?', use: ['e'], check: P => P.e === 'CN⁻' || (P.e === 'Cl⁻' ? 'Cl⁻ is a weak partner.' : 'Water is stronger than Cl⁻, but there is a stronger one.'), eff: 'Cl⁻ is weaker than H₂O, and H₂O is weaker than CN⁻.' }
  },
  steps: ['Read the mission.', 'Ask: how large is the step?', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Two orbitals go up, three go down.', 'Small step: climb. Large step: pair up.', 'We see the light that is not taken.', 'Cl⁻, H₂O, NH₃, CN⁻: the step grows.'],
  auto: [{ set: { m: 1, a: 3 }, say: 'Three is the number that goes down.' }, { set: { m: 1, a: 2 }, say: 'Two orbitals point at the partners. Correct.' }, { set: { m: 4, d: 'violet' }, say: 'Blue-green is taken, violet is what we see.' }]
}, { 1: [['d orbitals', '5', ''], ['partners', '6', 'on the axes'], ['go up', '2', '']], 2: [['electrons', '4', ''], ['step', 'small', ''], ['climb up', '1', 'high spin']], 3: [['electrons', '6', 'Fe²⁺'], ['step', 'large', ''], ['pairs', '3', 'low spin']], 4: [['ion', 'Ti³⁺', 'with 6 H₂O'], ['takes', 'blue-green', ''], ['we see', 'violet', '']], 5: [['weak', 'small step', ''], ['strong', 'large step', ''], ['strongest', 'CN⁻', '']] });
