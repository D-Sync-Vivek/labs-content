/* Isomerism of complexes (Class 12): cis and trans, mirror images, ionisation isomers and five missions. */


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

/* ===== helpers of this lab ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4, lig0 = X.lig;
  X.PT = 0xe3b04a; X.LIG.SO4 = [0xe8c62d, 'SO₄²⁻'];
  /* sulphate as a partner or as a free ion */
  X.lig = (kind, k = 1) => { if (kind !== 'SO4') return lig0(kind, k); const g = new T.Group(), b = (r, c, p) => g.add(K.mesh(new T.SphereGeometry(r * k, 28, 20), X.std(c, { roughness: .35 }), p.map(v => v * k))); b(.045, 0xe23a3a, [0, 0, 0]); b(.056, 0xe8c62d, [0, .08, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + .4; b(.045, 0xe23a3a, [.075 * Math.cos(a), .112, .075 * Math.sin(a)]); } return g; };
  /* white shelf card with a question mark that hides a model */
  X.nook = (root, b, x, y, w, h) => { root.add(K.mesh(K.rbox(w, h, .016, .012), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .14 }), [x, y, -.16])); };
})();

/* ===== tab: cis or trans ===== */
/* [Pt(NH3)2Cl2] is a flat square: two forms. A tetrahedron has only one form, because all seats are neighbours. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, ARR = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [0, 3]], opp = (f, a) => f === 'square' && Math.abs(a[0] - a[1]) === 2;
  LAB.act({
    nav: 'Cis or trans?', title: 'Change seats in platinum', live: 2, startLabel: 'Run', hold: 3.4, place: 'hall', cam: { target: [0, .56, 0], dir: [.02, .06, 1], w: 1.9, wNarrow: 1.88, h: 1.16 },
    explain: 'Platinum has four seats in a flat square: two NH₃ and two Cl⁻ sit on them. Let them change seats. How many different forms can you find? Then try the same with a tetrahedron.',
    params: [{ key: 'f', type: 'choice', label: 'Shape of the seats', def: 'square', options: P(['square', 'flat square'], ['tetra', 'tetrahedron']) }, { key: 'w', type: 'pad', label: 'Partners', options: P(['go', 'Change seats']) }, { key: 'g', type: 'choice', label: 'My guess: two forms in the', def: '', options: P(['square', 'square'], ['tetra', 'tetrahedron'], ['both', 'both']) }],
    reads: [{ k: 'n', label: 'The two Cl⁻ are', c: 'amber' }, { k: 'f', label: 'Name of this form', c: 'net' }, { k: 'd', label: 'Different forms found', c: 'cyan' }, { k: 'c', label: 'Seats changed' }], table: true,
    steps: ['Flat square: press Change seats a few times. Which two forms appear?', 'Look at the two Cl⁻: are they neighbours or opposite?', 'Now choose the tetrahedron and change seats again.', 'Why is there only one form in the tetrahedron?'],
    remember: ['Isomers: the same parts, but another arrangement.', 'cis = neighbours. trans = opposite.', 'A flat square [Pt(NH₃)₂Cl₂] has two forms. They are geometrical isomers.', 'In a tetrahedron every seat is a neighbour of every other seat. So there is only one form.'],
    auto: [{ set: { f: 'square', n: 0 }, say: 'The two Cl⁻ sit side by side: the cis form.' }, { set: { f: 'square', n: 1 }, say: 'They change seats: now the two Cl⁻ are opposite. The trans form.' }, { set: { f: 'tetra', n: 2 }, say: 'Tetrahedron: they change seats, but they are always neighbours.' }],
    note: 'The cis form is cisplatin, a medicine against cancer. The trans form does not help. The place of two atoms decides!', start: { f: 'square', g: '', n: 0 },
    make(s, { root, b }) {
      const o = {}, seen = { square: new Set(), tetra: new Set() }, cx = -.42, cy = .6, C = X.cplx(root, [cx, cy, .05], { k: 1.35 }); X.disc(root, b, cx, cy, .44, -.3, .0); const now = () => ARR[(s.P.n || 0) % 6], name = a => opp(s.P.f, a) ? 'trans' : 'cis';
      const two = [['cis', .78, [0, 1]], ['trans', .32, [0, 2]]].map(([t, y, a]) => { X.nook(root, b, .5, y, .8, .42); const q = X.cplx(root, [.5, y, .02], { k: .66 }), ask = LAB.card(root, .3, .3, 300); ask.position.set(.5, y, .02); ask.put('', '?', '', 0x4a3f78); return { t, y, a, q, ask }; }); for (const x of [.16, .84]) b.add(K.cyl(.01, .01, 1.0, 14), M.steel(), [x, .5, -.19]);
      const put = (c, f, a, far) => { const L = Array(4).fill('NH3'); a.forEach(i => { L[i] = 'Cl'; }); c.put({ shape: f, L, metal: f === 'square' ? X.PT : 0x8fa3b5, far }); };
      return {
        tmax: 5, kinds: f => seen[f].size, form: () => name(now()), clock: () => s.P.f === 'square' ? 'flat square' : 'tetrahedron', onParam(k) { if (k === 'f') { s.P.n = 0; seen[s.P.f].add(name(now())); } }, manual() { Object.assign(s.P, { f: 'square', n: 0, g: '' }); seen.square.clear(); seen.tetra.clear(); seen.square.add('cis'); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.n = 0; s.P.g = ''; seen.square.clear(); seen.tetra.clear(); seen[s.P.f].add(name(now())); },
        action() { s.P.n = (s.P.n || 0) + 1; seen[s.P.f].add(name(now())); s.note([s.P.f === 'square' ? 'square' : 'tetrahedron', opp(s.P.f, now()) ? 'opposite' : 'neighbours', s.P.f === 'square' ? name(now()) : 'only form']); },
        sync() {
          const p = s.P, a = now(), key = p.f + (p.n || 0); if (o.key !== key) { const first = o.key === undefined; o.key = key; if (!first) o.t = s.k; } const u = o.t === undefined ? 1 : LAB.ease(s.k - o.t, 0, 1.2); put(C, p.f, a, Array(4).fill((1 - u) * .45)); C.G.rotation.set(p.f === 'square' ? .2 : .15, (p.f === 'square' ? .45 : .6) + .25 * Math.sin(s.k * .6), 0);
          const auto = LAB.app.mode === 'auto'; two.forEach((q, i) => { const on = p.f === 'square' ? auto ? (p.n || 0) >= i : seen.square.has(q.t) : i === 0; q.q.G.visible = on; q.ask.visible = !on; put(q.q, p.f, p.f === 'square' ? q.a : [0, 1]); q.q.G.rotation.set(.2, .5, 0); q.ask.put('', p.f === 'square' ? '?' : 'none', '', p.f === 'square' ? 0x4a3f78 : 0x59636d); });
        },
        read() {
          const p = s.P, sq = p.f === 'square', a = now(), t = opp(p.f, a), auto = LAB.app.mode === 'auto', n = sq ? auto ? (p.n || 0) + 1 : seen.square.size : 1, k = p.n || 0;
          const v = !sq && k > 1 ? ['equation rest', p.g === 'square' && !auto ? 'Right guess: only the square has two' : 'The tetrahedron has only one form', 'Change seats as often as you like: the two Cl⁻ are always neighbours. Opposite seats do not exist here.'] : !sq ? ['equation', 'Tetrahedron: change seats', 'Can you bring the two Cl⁻ to opposite seats? Try it.'] : t ? ['equation rest', 'Opposite: the trans form', n === 2 ? 'You have found both forms of the flat square. Now try the tetrahedron.' : 'Platinum stands between the two Cl⁻.'] : ['equation', 'Neighbours: the cis form', k ? 'This form again. In the square there are only these two.' : p.g === '' && !auto ? 'Make a guess: which shape allows two forms? Then press Change seats.' : 'The two Cl⁻ sit side by side. Now let them change seats.'];
          return { r: { n: t ? 'opposite' : 'neighbours', f: sq ? t ? 'trans' : 'cis' : 'only one form', d: n + '', c: k === 1 ? 'once' : k + ' times' }, verdict: v, table: LAB.rec(s, ['Shape', 'The two Cl⁻', 'Form'], 'Change once') };
        },
        labels: [{ text: () => opp(s.P.f, now()) ? 'opposite' : 'neighbours', at: v => v.set(cx, cy - .47, .1), pr: 7, lift: 0 }, { cls: 'gold', text: () => s.P.f === 'square' ? 'cis: neighbours' : 'the only form', at: v => v.set(.5, .99, -.1), pr: 6, lift: 0 }, { cls: 'net', text: () => s.P.f === 'square' ? 'trans: opposite' : 'no second form', at: v => v.set(.5, .53, -.1), pr: 6, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: mirror hands ===== */
/* Mirror images through the plane x = 0. en3 never fits on its mirror image; trans [Co(en)2Cl2]+ fits after a quarter turn. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, C0 = { en3: { L: Array(6).fill('en'), pairs: [[0, 1], [2, 3], [4, 5]] }, flat: { L: ['en', 'Cl', 'en', 'en', 'Cl', 'en'], pairs: [[0, 2], [3, 5]] } }, O = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]], site = p => O.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < .1), mir = i => [3, 1, 2, 0, 4, 5][i], MI = Object.fromEntries(Object.entries(C0).map(([k, c]) => { const L = Array(6); c.L.forEach((t, i) => { L[mir(i)] = t; }); return [k, { L, pairs: c.pairs.map(p => p.map(mir)) }]; }));
  /* does the mirror image, turned by deg about the upright axis, cover the first one? */
  const fits = (k, deg) => { const a = deg * Math.PI / 180, to = MI[k].L.map((_, i) => { const [x, y, z] = O[i]; return site([x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]); }); if (to.includes(-1)) return false; if (!to.every((j, i) => MI[k].L[i] === C0[k].L[j])) return false; const S = L => new Set(L.map(p => [...p].sort().join())), A = S(MI[k].pairs.map(p => p.map(i => to[i]))), B = S(C0[k].pairs); return [...A].every(q => B.has(q)); };
  LAB.act({
    nav: 'Mirror hands', title: 'Like your left and right hand', live: 2, startLabel: 'Run', hold: 3.6, place: 'study', cam: { target: [0, .56, 0], dir: [.01, .1, 1], w: 1.9, wNarrow: 1.88, h: 1.14 },
    explain: 'Your hands look alike, but a left glove does not fit the right hand. Here stands a complex and its mirror image. Turn the mirror image and push the two together. Do they fit?',
    params: [{ key: 'c', type: 'choice', label: 'Complex', def: 'en3', options: P(['en3', 'three en'], ['flat', 'two en, two Cl']) }, { key: 'r', type: 'range', label: 'Turn it', min: 0, max: 360, step: 10, dec: 0, unit: '°', def: 0 }, { key: 'w', type: 'pad', label: 'Compare', options: P(['in', 'Push together'], ['out', 'Apart']) }],
    reads: [{ k: 'c', label: 'Complex' }, { k: 'r', label: 'Turned by', c: 'cyan' }, { k: 'f', label: 'Do they fit?', c: 'amber' }, { k: 'h', label: 'So it has', c: 'net' }], table: true,
    steps: ['Three en: push the two together. Do all partners cover each other?', 'Press Apart, turn the mirror image, and try again. Try at least three angles.', 'Now take two en and two Cl. Can you find a turn that fits?', 'Look at your own hands: which complex is like them?'],
    remember: ['Some complexes do not fit on their mirror image, like a left and a right hand.', 'The two hands are called optical isomers. Example: [Co(en)₃]³⁺.', 'They turn the plane of polarised light in opposite directions.', 'If the mirror image fits after a turn, it is the same complex. There is only one form.'],
    auto: [{ set: { c: 'en3', r: 0, i: 0 }, say: 'A complex with three en, and its mirror image on the right.' }, { set: { c: 'en3', r: 90, i: 1 }, say: 'We turn it and push: the partners do not cover each other.' }, { set: { c: 'flat', r: 0, i: 0 }, say: 'Two en and two Cl opposite: does this one fit?' }, { set: { c: 'flat', r: 90, i: 1 }, say: 'A quarter turn, and everything fits. It is the same complex.' }],
    note: 'en is one partner with two hands, so it takes two seats. You turn the model about the upright axis. For three en no other turn helps.', start: { c: 'en3', r: 0, i: 0 },
    make(s, { root, b }) {
      const o = {}, y = .6, xl = -.46, xr = .46, A = X.cplx(root, [xl, y, .05], { k: 1.25 }), B = X.cplx(root, [xr, y, .05], { k: 1.25, edge: 0x2f8df0 }); X.disc(root, b, xl, y, .42, -.32); X.disc(root, b, xr, y, .42, -.32); const glass = K.mesh(K.rbox(.014, .9, .5, .004), new T.MeshPhysicalMaterial({ color: 0xbfe2f2, transparent: true, opacity: .42, metalness: .2, roughness: .03, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), [0, .5, .02], null, false); glass.renderOrder = 8; root.add(glass); b.add(K.rbox(.05, .04, .56, .008), X.std(0x8d5b30), [0, .02, .02]); const IN = () => !!s.P.i, ok = () => fits(s.P.c, s.P.r);
      return {
        tmax: 5, fits: () => ok(), test: fits, clock: () => s.P.r + '° turned', onParam(k) { if (k === 'c') { s.P.r = 0; s.P.i = 0; } if (k === 'r') s.P.i = 0; }, manual() { Object.assign(s.P, { c: 'en3', r: 0, i: 0 }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.i = 0; s.P.r = 0; },
        action(k, v) { s.P.i = v === 'in' ? 1 : 0; if (v === 'in') s.note([s.P.c === 'en3' ? 'three en' : 'two en, two Cl', s.P.r + '°', ok() ? 'yes' : 'no']); },
        sync() { const p = s.P, u = LAB.ease(LAB.glide(o, 'in', IN() ? 1 : 0, .003), 0, 1), r = LAB.glide(o, 'turn', p.r * Math.PI / 180, .003); A.put(Object.assign({ shape: 'oct', metal: X.COB, edges: false }, C0[p.c])); B.put(Object.assign({ shape: 'oct', metal: 0x6a9be0, edges: false }, MI[p.c])); const q = .42; A.G.rotation.set(.34, q, 0, 'XYZ'); B.G.rotation.set(.34, r + (1 - u) * -q + u * q, 0); B.G.position.set(xr + (xl - xr) * u, y, .05); glass.visible = u < .5; },
        read() {
          const p = s.P, f = ok(), auto = LAB.app.mode === 'auto', e = p.c === 'en3', n = s.rows.filter(r => r[0] === 'three en').length;
          const v = !IN() ? ['equation', e ? 'A complex and its mirror image' : 'Two Cl on top and bottom', p.r ? 'Now push the two together.' : e ? 'They look alike. Push them together: do they really fit?' : 'This one has a mirror image too. Turn it, then push the two together.'] : f ? ['equation rest', 'They fit: it is the same complex', 'After this turn every partner covers its twin. So there is only one form, not two.'] : e ? ['equation', 'They do not fit', n > 2 || auto ? 'No turn helps. The complex has a left and a right form, like your hands.' : 'Some partners stand alone. Press Apart, choose another turn, and try again.'] : ['equation', 'Not with this turn', 'The en do not cover each other yet. Press Apart and try another angle. Tip: a quarter turn.'];
          return { r: { c: e ? '[Co(en)₃]³⁺' : '[Co(en)₂Cl₂]⁺', r: p.r + '°', f: IN() ? f ? 'yes' : 'no' : 'not tried', h: e ? IN() ? 'two hands' : '?' : IN() && f ? 'one form' : '?' }, verdict: v, table: LAB.rec(s, ['Complex', 'Turned by', 'Fits?'], 'Push once') };
        },
        labels: [{ text: 'complex', at: v => v.set(xl, y - .47, .05), pr: 7, lift: 0 }, { cls: 'cyan', text: () => IN() ? '' : 'mirror image', at: v => v.set(xr, y - .47, .05), pr: 7, lift: 0 }, { cls: 'gold', text: () => IN() ? ok() ? 'fits!' : 'does not fit' : '', at: v => v.set(xl, y + .46, .05), pr: 8, lift: 4 }]
      };
    }
  });
})();

/* ===== tab: who is outside ===== */
/* Glass A: [Co(NH3)5Br]SO4, free sulphate. Glass B: [Co(NH3)5SO4]Br, free bromide. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, G = [['A', 'Br', 'SO4', 0x7a2fc0, [['[Co(NH₃)₅Br]', X.HELD], ['SO₄', X.FREE]], 'ba'], ['B', 'SO4', 'Br', 0xd0203a, [['[Co(NH₃)₅SO₄]', X.HELD], ['Br', X.FREE]], 'ag']], XS = [-.47, .47];
  LAB.act({
    nav: 'Who is outside?', title: 'Two glasses, one recipe', live: 2, startLabel: 'Run', hold: 3.4, place: 'lab', cam: { target: [0, .54, 0], dir: [.02, .08, 1], w: 1.88, wNarrow: 1.84, h: 1.14 },
    explain: 'Both salts are made of cobalt, five NH₃, one bromide and one sulphate. But one of them has a seat, and the other one swims freely. Find out who is free in each glass!',
    params: [{ key: 'w', type: 'pad', label: 'Add to both glasses', options: P(['ag', 'silver ions'], ['ba', 'barium ions']) }, { key: 'g', type: 'choice', label: 'Free bromide is in', def: '', options: P(['A', 'glass A'], ['B', 'glass B'], ['both', 'both']) }],
    reads: [{ k: 'a', label: 'Solid in glass A', c: 'amber' }, { k: 'b', label: 'Solid in glass B', c: 'net' }, { k: 'f', label: 'Free in A', c: 'cyan' }, { k: 'h', label: 'Free in B' }], table: true,
    steps: ['Silver catches free bromide. Add silver ions: in which glass does a solid form?', 'Barium catches free sulphate. Add barium ions and compare.', 'Tell where the free bromide is.', 'Who has the sixth seat in glass A, and who in glass B?'],
    remember: ['Same parts, but another partner has the seat: these salts are ionisation isomers.', '[Co(NH₃)₅Br]SO₄: sulphate is free. Barium ions give white BaSO₄.', '[Co(NH₃)₅SO₄]Br: bromide is free. Silver ions give pale yellow AgBr.', 'Test ions find only partners that swim freely.'],
    auto: [{ set: { ag: 0, ba: 0 }, say: 'Two salts from the same parts: violet and red.' }, { set: { ag: 1, ba: 0 }, say: 'Silver ions: a pale yellow solid in glass B. Bromide is free there.' }, { set: { ag: 1, ba: 1 }, say: 'Barium ions: a white solid in glass A. Sulphate is free there.' }],
    note: 'You see one unit of each salt. Yellow with red is sulphate, brown is bromide. The balls are not to scale.', start: { ag: 0, ba: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, U = G.map((g, i) => { const x = XS[i], pot = LAB.pot(root, LAB.SHAPE.beaker(.2, .32), [x, .03, .08], { op: .1, tint: true }), solid = K.mesh(K.cyl(.18, .18, 1, 50), X.std(0xffffff, { roughness: .9 })), C = X.cplx(root, [x, .74, .02], { k: .95 }), card = X.tint(root, .62, .1, [x, .4, -.02]), f = X.lig(g[2], .95), ask = LAB.card(root, .3, .3, 300), snow = LAB.balls(root, 24, .009, 0xffffff, .5); ask.position.set(x, .74, .06); ask.put('', '?', '', 0x4a3f78); X.disc(root, b, x, .74, .31, -.24, .0); b.add(K.cyl(.23, .235, .03, 50), M.wood(), [x, .015, .08]); root.add(solid, f); return { x, pot, solid, C, card, f, ask, snow }; }), T0 = { ag: -9, ba: -9 }, has = k => !!s.P[k], open = i => has(G[i][5]);
      return {
        tmax: 5, solid: i => has(G[i][5]), clock: () => has('ag') && has('ba') ? 'both tests done' : 'two tests', manual() { Object.assign(s.P, { ag: 0, ba: 0, g: '' }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; Object.assign(s.P, { ag: 0, ba: 0, g: '' }); T0.ag = T0.ba = -9; },
        action(k, v) { if (!s.P[v]) { s.P[v] = 1; T0[v] = s.k; } s.note(v === 'ag' ? ['silver', 'nothing', 'pale yellow solid'] : ['barium', 'white solid', 'nothing']); },
        sync() {
          const auto = LAB.app.mode === 'auto'; U.forEach((u, i) => { const g = G[i], on = open(i), h = LAB.glide(o, 'h' + i, on ? .06 : 0, .0006); u.pot.put(.72, g[3], .92); u.solid.visible = h > .003; u.solid.material.color.setHex(i ? 0xf4e7a0 : 0xffffff); u.solid.scale.y = Math.max(.002, h); u.solid.position.set(u.x, .04 + h / 2, .08); const w = auto ? s.t : s.k - T0[g[5]]; u.snow.material.color.setHex(i ? 0xf4e7a0 : 0xffffff); u.snow.put(on && w < 3 ? Array.from({ length: 24 }, (_, n) => { const z = (w * .7 + n * .618) % 1, r = .15 * Math.sqrt(LAB.rnd(n, 2)), a = n * 2.4; return [u.x + r * Math.cos(a), .24 - .17 * z, .08 + r * Math.sin(a)]; }) : []);
            u.ask.visible = !on; u.C.G.visible = on; u.f.visible = on; const L = Array(6).fill('NH3'); L[1] = g[1]; u.C.put({ shape: 'oct', L, metal: X.COB, edges: false }); u.C.G.rotation.set(.3, .5 + .2 * Math.sin(s.k * .6), 0); const a = .15 + .1 * Math.sin(s.k * .7); u.f.position.set(u.x + .36 * Math.cos(a) * (i ? 1 : -1), .74 + .3 * Math.sin(a) - .12, .12); u.card.put(on ? g[4] : [['glass ' + g[0], '#ffffff']]); });
        },
        read() {
          const a = open(0), c = open(1), p = s.P, auto = LAB.app.mode === 'auto', n = (has('ag') ? 1 : 0) + (has('ba') ? 1 : 0);
          const v = a && c ? p.g === 'B' || auto ? ['equation rest', auto ? 'Same parts, but another seat' : 'Right: free bromide is in glass B', 'In glass A bromide has the seat and sulphate is free. In glass B it is the other way round.'] : p.g ? ['equation', 'Look again', 'Silver catches bromide. In which glass did silver make a solid?'] : ['equation', 'Both tests are done', 'Silver made a solid in B, barium in A. So where is the free bromide?'] : c ? ['equation', 'Silver finds bromide only in B', 'In glass A the bromide sits on cobalt, so silver cannot catch it. Now add barium ions.'] : a ? ['equation', 'Barium finds sulphate only in A', 'In glass B the sulphate sits on cobalt. Now add silver ions.'] : ['equation', 'The same recipe, two colours', 'Silver catches free bromide, barium catches free sulphate. Add one of them.'];
          return { r: { a: a ? 'white' : n ? 'none yet' : 'none', b: c ? 'pale yellow' : n ? 'none yet' : 'none', f: a ? 'sulphate' : '?', h: c ? 'bromide' : '?' }, verdict: v, table: LAB.rec(s, ['Added', 'Glass A', 'Glass B'], 'Add one') };
        },
        labels: [{ text: () => open(0) ? 'free: sulphate' : '', at: v => v.copy(U[0].f.position), pr: 8, lift: 26 }, { cls: 'gold', text: () => open(1) ? 'free: bromide' : '', at: v => v.copy(U[1].f.position), pr: 8, lift: 26 }, { text: 'A', at: v => v.set(XS[0], .2, .3), pr: 7, lift: 0 }, { text: 'B', at: v => v.set(XS[1], .2, .3), pr: 7, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Same parts, other form', place: 'stage', note: 'Isomers have the same parts, but another arrangement.', explain: 'Five short tasks about isomers.',
  params: [{ key: 'a', type: 'range', label: 'Forms', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'm', type: 'choice', label: 'The medicine is', options: LAB.pick('trans', 'cis', 'neither') }, { key: 'h', type: 'choice', label: 'It has two hands', options: LAB.pick(['six NH₃', '6 NH₃'], ['three en', '3 en'], ['five NH₃, one Cl', '5 NH₃, 1 Cl']) }, { key: 't', type: 'range', label: 'Forms', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'o', type: 'choice', label: 'On the seat is', options: LAB.pick('bromide', 'sulphate', 'barium') }].map(p => p.key === 'm' ? Object.assign(p, { key: 'd' }) : p),
  missions: {
    1: { n: 'Flat square', q: 'Platinum has four seats in a flat square. Two NH₃ and two Cl⁻ sit down. How many different forms are there?', use: ['a'], check: P => P.a === 2 || (P.a === 4 ? 'Four is the number of seats.' : 'The two Cl⁻ can be neighbours or opposite.'), eff: 'cis (neighbours) and trans (opposite).' },
    2: { n: 'Which one heals?', q: 'One form of [Pt(NH₃)₂Cl₂] is a medicine against cancer. In this form the two Cl⁻ are neighbours. Which form is it?', use: ['d'], check: P => P.d === 'cis' || 'trans means: on opposite sides.', eff: 'cis-platin. Its two Cl⁻ are side by side.' },
    3: { n: 'Left and right', q: 'Which cobalt complex does NOT fit on its mirror image?', use: ['h'], check: P => P.h === 'three en' || 'This one looks the same from so many sides that its mirror image fits.', eff: '[Co(en)₃]³⁺ has a left and a right form, like two hands.' },
    4: { n: 'Tetrahedron', q: 'Zinc has four seats in a tetrahedron. Two NH₃ and two Cl⁻ sit down. How many different forms are there?', use: ['t'], check: P => P.t === 1 || (P.t === 2 ? 'That is true for the flat square. Are there opposite seats in a tetrahedron?' : 'All seats of a tetrahedron are neighbours.'), eff: 'Only one: in a tetrahedron the two Cl⁻ are always neighbours.' },
    5: { n: 'Barium test', q: 'A salt has cobalt, five NH₃, one bromide and one sulphate. Barium ions give a white solid at once. Who sits on the sixth seat?', use: ['o'], check: P => P.o === 'bromide' || (P.o === 'sulphate' ? 'Barium has just caught the sulphate. So it was free.' : 'Barium is only the test.'), eff: 'Sulphate is free, so bromide has the seat: [Co(NH₃)₅Br]SO₄.' }
  },
  steps: ['Read the mission.', 'See the seats in your mind.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['cis: neighbours. trans: opposite.', 'Optical isomers: like left and right hand.', 'Ionisation isomers: another ion is free.', 'Linkage isomers: the partner holds on with another atom.'],
  auto: [{ set: { m: 1, a: 4 }, say: 'Four is the number of seats.' }, { set: { m: 1, a: 2 }, say: 'Neighbours or opposite: two forms. Correct.' }, { set: { m: 4, t: 1 }, say: 'In a tetrahedron all seats are neighbours: one form.' }]
}, { 1: [['seats', '4', 'flat square'], ['partners', '2 + 2', 'NH₃ and Cl⁻'], ['forms', '2', 'cis and trans']], 2: [['the two Cl⁻', 'neighbours', ''], ['metal', 'Pt', ''], ['medicine', 'cis', 'cisplatin']], 3: [['your hands', 'left, right', 'mirror images'], ['metal', 'Co³⁺', 'six seats'], ['two hands', '[Co(en)₃]³⁺', '']], 4: [['seats', '4', 'tetrahedron'], ['partners', '2 + 2', 'NH₃ and Cl⁻'], ['forms', '1', '']], 5: [['added', 'barium', 'Ba²⁺'], ['you see', 'white solid', 'BaSO₄'], ['on the seat', 'bromide', '']] });
