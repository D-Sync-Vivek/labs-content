/* Nomenclature of complexes (Class 12): tags of the partners, the name as a train, the ending -ate and five missions. */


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

/* ===== tab: name tags ===== */
/* Five partners, each with a name for the bottle and a name for the seat. Br (bromido) is given as the example. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, G = X.TAGS = [['NH3', 'NH₃', 'ammonia', 'ammine'], ['H2O', 'H₂O', 'water', 'aqua'], ['Cl', 'Cl⁻', 'chloride', 'chlorido'], ['CN', 'CN⁻', 'cyanide', 'cyanido'], ['CO', 'CO', 'carbon monoxide', 'carbonyl']], XS = [-.76, -.38, 0, .38, .76], SEAT = [1, 0, 2, 3, 5];
  LAB.act({
    nav: 'Name tags', title: 'A new name on a seat', live: 2, startLabel: 'Run', hold: 3, place: 'study', cam: { target: [0, .46, 0], dir: [.01, .1, 1], w: 1.96, wNarrow: 1.96, h: 1.22 },
    explain: 'When a partner sits down on a metal ion, it gets a new name. Look at the example: bromide from the bottle is called bromido on a seat. Give the five partners their tags!',
    params: [{ key: 'p', type: 'choice', label: 'Partner', def: 0, options: P(...G.map((g, i) => [i, g[1]])) }, { key: 'g', type: 'choice', label: 'Its tag on the seat', def: '', options: P('aqua', 'ammine', 'chlorido', 'cyanido', 'carbonyl') }],
    reads: [{ k: 'b', label: 'Name in the bottle' }, { k: 's', label: 'Name on a seat', c: 'net' }, { k: 'n', label: 'Tags found', c: 'amber' }, { k: 'e', label: 'Example: bromide', c: 'cyan' }], table: true,
    steps: ['Start with Cl⁻. Look at the example bromide, bromido. Which tag fits?', 'Do the same with CN⁻.', 'Find the tags of NH₃, H₂O and CO. They have their own special names.', 'When all five are right, all seats are taken.'],
    remember: ['Negative partners end in -ido: chlorido, cyanido, bromido.', 'NH₃ is ammine (with two m), H₂O is aqua, CO is carbonyl.', 'The partner "en" keeps its own name: ethane-1,2-diamine.', 'The exam word for a partner is ligand.'],
    auto: [{ set: { p: 2, g: 'chlorido', n: 1 }, say: 'Chloride sits down. Now it is called chlorido.' }, { set: { p: 3, g: 'cyanido', n: 2 }, say: 'Cyanide becomes cyanido. Minus partners end in -ido.' }, { set: { p: 0, g: 'ammine', n: 3 }, say: 'Ammonia is called ammine, with two m.' }, { set: { p: 1, g: 'aqua', n: 4 }, say: 'Water is called aqua.' }, { set: { p: 4, g: 'carbonyl', n: 5 }, say: 'Carbon monoxide is called carbonyl.' }],
    note: 'This metal ion with six different partners is only a model. It shows all the tags at once.', start: { p: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, got = new Set(), cy = .76, C = X.cplx(root, [0, cy, 0], { k: .88 }), AO = [2, 3, 0, 1, 4]; X.disc(root, b, 0, cy, .32, -.27);
      const has = i => LAB.app.mode === 'auto' ? AO.slice(0, s.P.n || 0).includes(i) : got.has(i), col = [0x2f66ee, 0xe23a3a, 0x2fb84e, 0x6a4fd8, 0x3c464f];
      const row = G.map((g, i) => { const q = X.lig(g[0], 1.75); q.position.set(XS[i], g[0] === 'CN' || g[0] === 'CO' ? .15 : .2, .2); q.rotation.x = .35; root.add(q); b.add(K.cyl(.13, .14, .05, 48), X.std(0xffffff, { roughness: .6 }), [XS[i], .025, .2]); const r = K.mesh(new T.TorusGeometry(.135, .012, 12, 60).rotateX(Math.PI / 2), X.std(0xffb31e, { emissive: 0xffa000, emissiveIntensity: .5 }), [XS[i], .052, .2]); root.add(r); return r; });
      const c1 = LAB.card(root, .56, .24, 640), c2 = LAB.card(root, .56, .24, 640); for (const [c, x] of [[c1, -.64], [c2, .64]]) { c.position.set(x, .74, -.1); b.add(K.cyl(.009, .009, .62, 14), M.steel(), [x, .31, -.12]).add(K.cyl(.05, .055, .014, 30), M.black(), [x, .008, -.12]); }
      return {
        tmax: 5, found: () => got.size, clock: () => (LAB.app.mode === 'auto' ? s.P.n || 0 : got.size) + ' of 5 tags', onParam(k) { if (k === 'p') s.P.g = ''; if (k === 'g' && s.P.g === G[s.P.p][3]) { got.add(s.P.p); s.note([G[s.P.p][1], G[s.P.p][2], G[s.P.p][3]]); } }, clear() { s.rows.length = 0; got.clear(); s.P.g = ''; },
        sync() {
          const p = s.P.p, ok = has(p), L = Array(6).fill(''), F = Array(6).fill(0); L[4] = 'Br'; G.forEach((g, i) => { const h = has(i); if (h && !o['h' + i]) o['t' + i] = s.k; o['h' + i] = h; if (h) { L[SEAT[i]] = g[0]; F[SEAT[i]] = (1 - LAB.ease(s.k - o['t' + i], 0, 1.3)) * .9; } }); C.put({ shape: 'oct', L, metal: X.COB, edges: false, far: F, hot: ok ? [SEAT[p]] : [] }); C.G.rotation.set(.34, .55 + .18 * Math.sin(s.k * .6), 0);
          row.forEach((r, i) => { r.visible = i === p; }); c1.put('in the bottle', G[p][2], '', 0x3b4a58); c2.put('on a seat', ok ? G[p][3] : '?', '', ok ? LAB.GOOD : s.P.g ? LAB.BAD : 0x4a3f78);
        },
        read() {
          const p = s.P.p, g = G[p], ok = has(p), auto = LAB.app.mode === 'auto', n = auto ? s.P.n || 0 : got.size, neg = p === 2 || p === 3;
          const v = ok ? ['equation rest', n === 5 ? 'All five tags are right!' : `Right: ${g[1]} on a seat is ${g[3]}`, n === 5 ? 'All seats are taken and everybody has a name. Now you can read long names.' : neg ? `It has a minus charge, so its name ends in -ido: ${g[2]}, ${g[3]}.` : { ammine: 'A special name. Write it with two m: ammine.', aqua: 'A special name. You know it from aquarium.', carbonyl: 'A special name. It always means the partner CO.' }[g[3]]] : s.P.g ? ['equation', `${s.P.g} is another partner`, neg ? `Think of the example: bromide, bromido. What happens to ${g[2]}?` : `${g[1]} has a special name of its own. Try another tag.`] : ['equation', `Who is ${g[1]} on a seat?`, `In the bottle it is called ${g[2]}. ${neg ? 'Example: bromide becomes bromido.' : 'It gets a special name.'} Choose its tag.`];
          return { r: { b: g[2], s: ok ? g[3] : '?', n: n + ' of 5', e: 'bromido' }, verdict: v, table: LAB.rec(s, ['Partner', 'In the bottle', 'On a seat'], 'Find one') };
        },
        labels: [...G.map((g, i) => ({ text: () => has(i) ? g[3] : g[1], at: v => v.set(XS[i], .02, .36), pr: 6, lift: 0 })), { cls: 'gold', text: 'bromido', at: v => C.at(4, v), pr: 7, lift: -18 }]
      };
    }
  });
})();

/* ===== tab: name train ===== */
/* A name is a train. Each wagon comes from one part of the formula. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, KC = { num: 0xd98a10, lig: 0x2459c4, cl: 0x1f8a3f, met: 0xb8326e, ox: 0x6a3fb0, out: 0x12806a }, N6 = Array(6).fill('NH3');
  /* wagon: [word, kind, seats that glow | 'metal' | 'out', parts of the formula, question, sentence] */
  const E = X.TRAIN = [
    { f: ['[', 'Co', '(NH₃)', '₆', ']', 'Cl₃'], shape: 'oct', L: N6, metal: X.COB, out: 3, W: [['hexa', 'num', [0, 1, 2, 3, 4, 5], [3], 'How many?', 'Six equal partners sit on the seats. The count word for six is hexa.'], ['ammine', 'lig', [0, 1, 2, 3, 4, 5], [2], 'Who sits there?', 'The partners are NH₃. Their tag is ammine.'], ['cobalt', 'met', 'metal', [1], 'Which metal?', 'After the partners comes the metal in the middle: cobalt.'], ['(III)', 'ox', 'metal', [1, 5], 'Its charge?', 'Three Cl⁻ bring three minus charges. So cobalt is 3+. We write the Roman number III.'], ['chloride', 'out', 'out', [5], 'Who is outside?', 'The free ions come last, with their normal name: chloride.']] },
    { f: ['[', 'Co', '(NH₃)', '₅', 'Cl', ']', 'Cl₂'], shape: 'oct', L: ['NH3', 'Cl', 'NH3', 'NH3', 'NH3', 'NH3'], metal: X.COB, out: 2, W: [['penta', 'num', [0, 2, 3, 4, 5], [3], 'How many?', 'Five NH₃ sit on the seats. The count word for five is penta.'], ['ammine', 'lig', [0, 2, 3, 4, 5], [2], 'Who sits there?', 'We start with ammine, because a comes before c in the alphabet.'], ['chlorido', 'cl', [1], [4], 'Who else?', 'One Cl⁻ has a seat: chlorido. For one partner we need no count word.'], ['cobalt', 'met', 'metal', [1], 'Which metal?', 'After all the partners comes the metal: cobalt.'], ['(III)', 'ox', 'metal', [1, 4, 6], 'Its charge?', 'One Cl⁻ on a seat and two outside: three minus charges. So cobalt is 3+, written III.'], ['chloride', 'out', 'out', [6], 'Who is outside?', 'The two free Cl⁻ come last: chloride. We do not say how many.']] },
    { f: ['[', 'Pt', '(NH₃)', '₂', 'Cl', '₂', ']'], shape: 'square', L: ['Cl', 'NH3', 'Cl', 'NH3'], metal: 0xe3b04a, out: 0, W: [['di', 'num', [1, 3], [3], 'How many?', 'Two NH₃ sit on the seats. The count word for two is di.'], ['ammine', 'lig', [1, 3], [2], 'Who sits there?', 'They are NH₃: ammine. The letter a comes first.'], ['di', 'num', [0, 2], [5], 'How many?', 'There are also two Cl⁻. Again the count word is di.'], ['chlorido', 'cl', [0, 2], [4], 'Who are they?', 'Cl⁻ on a seat is called chlorido.'], ['platinum', 'met', 'metal', [1], 'Which metal?', 'The metal in the middle is platinum.'], ['(II)', 'ox', 'metal', [1, 4, 5], 'Its charge?', 'Two Cl⁻ bring two minus charges, and nothing is outside. So platinum is 2+, written II.']] }];
  const name = X.trainName = e => E[e].W.map(w => (w[1] === 'out' ? ' ' : '') + w[0]).join('');
  LAB.act({
    nav: 'Name train', title: 'A long name is a train', live: 2, startLabel: 'Run', hold: 3.4, place: 'hall', cam: { target: [0, .47, 0], dir: [.01, .08, 1], w: 1.96, wNarrow: 1.96, h: 1.24 },
    explain: 'The names look terrible, but they are only trains! Every wagon says one thing. Press Next wagon and watch which part of the model and of the formula glows.',
    params: [{ key: 'e', type: 'choice', label: 'Salt', def: 0, options: P([0, 'Salt 1'], [1, 'Salt 2'], [2, 'Salt 3']) }, { key: 'w', type: 'pad', label: 'Train', options: P(['next', 'Next wagon'], ['new', 'Again']) }],
    reads: [{ k: 'f', label: 'Formula', c: 'cyan' }, { k: 'q', label: 'This wagon tells' }, { k: 'w', label: 'Word', c: 'amber' }, { k: 'n', label: 'Wagons', c: 'net' }], table: true,
    steps: ['Salt 1: press Next wagon until the train is complete. Read the name aloud.', 'Salt 2 has two kinds of partners. Who comes first, and why?', 'Salt 3: say each wagon before you press Next wagon.', 'In which order do the wagons always come?'],
    remember: ['Order: partners, metal, charge as a Roman number. Free ions come as separate words.', 'Count words: di 2, tri 3, tetra 4, penta 5, hexa 6.', 'Partners stand in the order of the alphabet. The count word does not matter for this.', 'The Roman number is the oxidation number of the metal.'],
    auto: [{ set: { e: 0, n: 5 }, say: 'hexa, ammine, cobalt, (III), chloride: five wagons.' }, { set: { e: 1, n: 6 }, say: 'Two kinds of partners: ammine comes before chlorido.' }, { set: { e: 2, n: 6 }, say: 'Nothing is outside, so the train ends with the metal and its charge.' }],
    note: 'The plus ion is always named first. Here the plus ion is the bracket, so chloride comes at the end.', start: { e: 0, n: 0 },
    make(s, { root, b }) {
      const o = {}, cx = -.56, cy = .78, C = X.cplx(root, [cx, cy, 0], { k: .84 }), fr = [0, 1, 2].map(() => { const g = X.lig('Cl', .95); root.add(g); return g; }), glow = () => new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .42, depthWrite: false }), mh = K.mesh(new T.SphereGeometry(.118, 30, 22), glow(), [cx, cy, 0], null, false), fh = [0, 1, 2].map(() => { const m = K.mesh(new T.SphereGeometry(.095, 26, 18), glow(), null, null, false); root.add(m); return m; }); root.add(mh); X.disc(root, b, cx, cy, .31, -.27);
      const card = X.tint(root, .92, .17, [.36, .96, -.08]), big = LAB.card(root, .6, .26, 700); big.position.set(.36, .67, -.08); b.add(K.cyl(.01, .01, .9, 14), M.steel(), [.36, .45, -.12]);
      for (const z of [.1, .26]) b.add(K.box(2.1, .014, .014), M.steel(), [0, .027, z]); for (let i = 0; i < 17; i++) b.add(K.box(.05, .016, .26), M.wood(), [-.99 + i * .124, .01, .18]);
      const wheel = K.cyl(.035, .035, .02, 22).rotateX(Math.PI / 2), red = X.std(0xd02a3a, { roughness: .35 }), dk = X.std(0x23303c), lx = -.86; for (const [g, m, p] of [[K.rbox(.17, .1, .15, .012), red, [lx - .005, .13, .18]], [K.rbox(.075, .13, .15, .012), red, [lx + .05, .22, .18]], [K.rbox(.095, .018, .17, .006), dk, [lx + .05, .292, .18]], [K.cyl(.02, .016, .09, 20), dk, [lx - .05, .22, .18]], [wheel, dk, [lx - .05, .066, .265]], [wheel, dk, [lx + .045, .066, .265]]]) b.add(g, m, p);
      const tile = (w, h) => { const q = K.screen(w, h, 420); q.put = (t, c) => q.set(t + c, (g, W, H) => { g.fillStyle = LAB.css(c); g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.strokeRect(5, 5, W - 10, H - 10); let z = H * .5; g.textAlign = 'center'; g.font = `800 ${z}px system-ui,sans-serif`; const m = g.measureText(t).width; if (m > W * .84) { z *= W * .84 / m; g.font = `800 ${z}px system-ui,sans-serif`; } g.fillStyle = '#ffffff'; g.fillText(t, W / 2, H / 2 + z * .34); }); return q; }; const wg = Array.from({ length: 6 }, () => { const g = new T.Group(), m = X.std(0xffffff, { roughness: .4 }), t = tile(.226, .13); g.add(K.mesh(K.rbox(.25, .19, .16, .014), m, [0, .185, .18]), t); t.position.set(0, .19, .272); for (const x of [-.07, .07]) g.add(K.mesh(wheel, dk, [x, .066, .265])); g.add(K.mesh(K.box(.05, .012, .02), dk, [-.13, .1, .18])); root.add(g); g.m = m; g.t = t; return g; });
      const e = () => E[s.P.e], cnt = () => Math.min(s.P.n || 0, e().W.length), step = () => { if (LAB.app.mode !== 'auto') return cnt(); return Math.max(0, Math.min(cnt(), 1 + Math.floor((s.t - .3) / .8))); };
      return {
        tmax: 6, count: cnt, clock: () => 'salt ' + (s.P.e + 1), onParam() { s.P.n = 0; }, manual() { Object.assign(s.P, { e: 0, n: 0 }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.n = 0; },
        action(k, v) { s.P.n = v === 'new' ? 0 : Math.min(e().W.length, cnt() + 1); if (s.P.n === e().W.length) s.note([e().f.join(''), name(s.P.e)]); },
        sync() {
          const q = e(), n = step(), w = n ? q.W[n - 1] : null, h = w ? w[2] : null, key = s.P.e; if (o.e !== key) { o.e = key; for (let i = 0; i < 6; i++) o['v' + i] = 0; } C.put({ shape: q.shape, L: q.L, metal: q.metal, edges: false, hot: Array.isArray(h) ? h : [] }); C.G.rotation.set(q.shape === 'oct' ? .34 : .22, .5 + .16 * Math.sin(s.k * .6), 0); mh.visible = h === 'metal';
          fr.forEach((g, i) => { const on = i < q.out, a = .95 + i * 2.05 + .1 * Math.sin(s.k * .7 + i); g.visible = on; g.position.set(cx + .335 * Math.cos(a), cy + .3 * Math.sin(a), .12); fh[i].visible = on && h === 'out'; fh[i].position.copy(g.position); });
          wg.forEach((g, i) => { const on = i < n; g.visible = on; if (on && !o['v' + i]) { o['v' + i] = 1; o['t' + i] = s.k; } if (!on) { o['v' + i] = 0; return; } const u = LAB.ease(s.k - o['t' + i], 0, .9); g.position.x = -.625 + i * .272 + (1 - u) * 1.2; const c = KC[q.W[i][1]]; g.m.color.setHex(c); g.t.put(q.W[i][0], c); });
          card.put(q.f.map((t, i) => [t, w && w[3].includes(i) ? '#ffd23a' : '#ffffff'])); big.put(w ? w[4] : 'Ready', w ? w[0] : '?', '', w ? KC[w[1]] : 0x3b4a58);
        },
        read() {
          const q = e(), n = step(), N = q.W.length, w = n ? q.W[n - 1] : null, all = n === N;
          const v = !n ? ['equation', `The train for ${q.f.join('')}`, 'Press Next wagon. The glowing part shows where the word comes from.'] : all ? ['equation rest', name(s.P.e), `${w[5]} The name is complete.`] : ['equation', `Wagon ${n}: ${w[0]}`, w[5]];
          return { r: { f: q.f.join(''), q: w ? w[4] : 'press Next', w: w ? w[0] : '–', n: n + ' of ' + N }, verdict: v, table: LAB.rec(s, ['Formula', 'Name'], 'Finish one') };
        },
        labels: [{ cls: 'net', text: () => e().out && step() === e().W.length ? 'free Cl⁻' : '', at: v => v.copy(fr[0].position), pr: 6, lift: 20 }, { text: () => step() === 0 ? 'the wagons come here' : '', at: v => v.set(.1, .14, .25), pr: 5, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: plus or minus ===== */
/* Charge of the bracket = charge of the metal + charges of the partners. Negative bracket: ending -ate */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, R = ['', 'I', 'II', 'III'];
  /* [metal, formula, shape, partner, count, charge of metal, minus per partner, count word + tag, name, name in a minus bracket, colour, plain metal] */
  const B = X.BR = [['Ag', '[Ag(NH₃)₂]⁺', 'line', 'NH3', 2, 1, 0, 'diammine', 'silver', 'argentate', 0xc9d2da], ['Ag', '[Ag(CN)₂]⁻', 'line', 'CN', 2, 1, 1, 'dicyanido', 'silver', 'argentate', 0xc9d2da], ['Co', '[Co(NH₃)₆]³⁺', 'oct', 'NH3', 6, 3, 0, 'hexaammine', 'cobalt', 'cobaltate', X.COB], ['Co', '[Co(CN)₆]³⁻', 'oct', 'CN', 6, 3, 1, 'hexacyanido', 'cobalt', 'cobaltate', X.COB], ['Fe', '[Fe(CN)₆]⁴⁻', 'oct', 'CN', 6, 2, 1, 'hexacyanido', 'iron', 'ferrate', 0xd9782a], ['Cu', '[CuCl₄]²⁻', 'tetra', 'Cl', 4, 2, 1, 'tetrachlorido', 'copper', 'cuprate', 0xc8703c]], minus = q => q[4] * q[6], neg = q => q[5] - minus(q) < 0, metal = q => neg(q) ? q[9] : q[8], full = X.brName = q => `${q[7]}${metal(q)}(${R[q[5]]})`;
  LAB.act({
    nav: 'Plus or minus?', title: 'The metal changes its name', live: 2, startLabel: 'Run', hold: 3.4, place: 'lab', cam: { target: [0, .48, 0], dir: [.01, .09, 1], w: 1.92, wNarrow: 1.92, h: 1.24 },
    explain: 'Compare the two towers: red plus and blue minus. If minus wins, the metal gets a new ending: -ate. If not, it keeps its name. Press: it stays, or + ate?',
    params: [{ key: 'c', type: 'range', label: 'Bracket', min: 1, max: 6, step: 1, def: 1, fmt: v => B[v - 1][1] }, { key: 'g', type: 'choice', label: 'Name of the metal', def: '', options: P(['keep', 'stays'], ['ate', '+ ate']) }],
    reads: [{ k: 'p', label: 'Plus from the metal' }, { k: 'm', label: 'Minus from partners', c: 'cyan' }, { k: 'q', label: 'Who wins?', c: 'amber' }, { k: 'n', label: 'Name of the metal', c: 'net' }], table: true,
    steps: ['Bracket 1 and 2: the same metal, silver. Which one gets the ending -ate?', 'Do the same with cobalt, brackets 3 and 4.', 'Iron and copper get old Latin names here. Find them.', 'Count: how many brackets are right?'],
    remember: ['Plus bracket or no charge: the metal keeps its name, for example cobalt(III).', 'Minus bracket: the metal ends in -ate, for example cobaltate(III).', 'Latin names: iron ferrate, copper cuprate, silver argentate.', 'K₄[Fe(CN)₆] is potassium hexacyanidoferrate(II).'],
    auto: [{ set: { c: 1, g: 'keep' }, say: 'NH₃ brings no charge. Plus wins: silver keeps its name.' }, { set: { c: 2, g: 'ate' }, say: 'Two CN⁻ bring two minus. Minus wins: argentate.' }, { set: { c: 5, g: 'ate' }, say: 'Two plus against six minus: iron becomes ferrate.' }],
    note: 'One block is one charge. The Roman number shows the charge of the metal, not of the whole bracket.', start: { c: 1, g: '' },
    make(s, { root, b }) {
      const o = {}, done = new Set(), cx = -.48, cy = .6, C = X.cplx(root, [cx, cy, .02], { k: 1.02 }); X.disc(root, b, cx, cy, .4, -.3);
      const sign = (c, t) => new T.MeshBasicMaterial({ map: K.canvasTex(240, 96, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(w / 2 - 34, h / 2 - 8, 68, 16); if (t) g.fillRect(w / 2 - 8, h / 2 - 34, 16, 68); }) }), SP = sign('#d3202f', 1), SM = sign('#1f62d8', 0), tower = (x, mat, c, n) => Array.from({ length: n }, (_, i) => { const g = new T.Group(); g.add(K.mesh(K.rbox(.26, .088, .15, .01), X.std(c)), K.mesh(new T.PlaneGeometry(.235, .07), mat, [0, 0, .0765], null, false)); g.position.set(x, .115 + .095 * i, .02); root.add(g); return g; }), A = tower(.26, SP, 0xd3202f, 3), Z = tower(.64, SM, 0x1f62d8, 6); b.add(K.rbox(.86, .05, .3, .012), M.wood(), [.45, .035, .02]);
      const card = X.tint(root, 1.0, .15, [.42, .98, -.1]); b.add(K.cyl(.01, .01, .9, 14), M.steel(), [.45, .46, -.14]); const q = () => B[s.P.c - 1], right = () => s.P.g !== '' && (s.P.g === 'ate') === neg(q());
      return {
        tmax: 5, right, solved: () => done.size, clock: () => done.size + ' of 6 right', onParam(k) { if (k === 'c') s.P.g = ''; if (k === 'g') { if (right()) done.add(s.P.c); s.note([q()[1], neg(q()) ? 'minus' : 'plus', right() ? full(q()) : 'look again']); } }, clear() { s.rows.length = 0; done.clear(); s.P.g = ''; },
        sync() { const z = q(), ok = right(), L = Array(z[4]).fill(z[3]); C.put({ shape: z[2], L, metal: z[10], edges: false }); C.G.rotation.set(.3, .55 + .2 * Math.sin(s.k * .6), 0); if (o.c !== s.P.c) { o.c = s.P.c; o.t = s.k; } const u = (s.k - o.t) * 7; A.forEach((g, i) => { g.visible = i < z[5] && u > i; }); Z.forEach((g, i) => { g.visible = i < minus(z) && u > i; }); card.put(ok ? [[z[7], '#9fd0ff'], [metal(z), neg(z) ? '#ffd23a' : '#ffffff'], ['(' + R[z[5]] + ')', X.HELD]] : [[z[7], '#9fd0ff'], [' ? ', '#ffd23a']]); },
        read() {
          const z = q(), m = minus(z), ok = right(), g = s.P.g, w = neg(z), all = done.size === 6, d = Math.abs(z[5] - m);
          const v = ok ? ['equation rest', all ? 'All six are right!' : full(z), w ? `Minus wins by ${d}. So ${z[8]} becomes ${z[9]}.` : `The partners bring no minus. Plus wins, and ${z[8]} keeps its name.`] : g ? ['equation', 'Look at the towers again', w ? 'The blue tower is higher: the bracket is negative. What happens then?' : 'There is no blue tower. The bracket is positive.'] : ['equation', `Who wins in ${z[1]}?`, `The metal gives ${z[5]} plus. ${m ? `${z[4]} ${X.LIG[z[3]][1]} bring ${m} minus.` : 'NH₃ has no charge.'} Now decide about the name.`];
          return { r: { p: z[5] + '', m: m + '', q: w ? 'minus, by ' + d : 'plus, by ' + d, n: ok ? metal(z) : '?' }, verdict: v, table: LAB.rec(s, ['Bracket', 'Winner', 'Name'], 'Decide one') };
        },
        labels: [{ text: () => 'plus: ' + q()[5], at: v => v.set(.26, .03, .2), pr: 7, lift: 0 }, { cls: 'cyan', text: () => 'minus: ' + minus(q()), at: v => v.set(.64, .03, .2), pr: 7, lift: 0 }, { cls: 'gold', text: () => q()[8], at: v => v.set(cx, cy, .12), pr: 6, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Find the right word', place: 'stage', note: 'Partners in the order of the alphabet, then the metal, then its charge as a Roman number.', explain: 'Five short tasks about names.',
  params: [{ key: 'a', type: 'choice', label: 'The tag', options: LAB.pick('chloride', 'chlorido', 'chlorine') }, { key: 'b', type: 'choice', label: 'Count word', options: LAB.pick('di', 'hexa', 'tetra') }, { key: 'c', type: 'choice', label: 'Comes first', options: LAB.pick('ammine', 'chlorido', 'cobalt') }, { key: 'd', type: 'range', label: 'Charge of nickel', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'e', type: 'choice', label: 'The metal', options: LAB.pick('iron', 'ferrate', 'ferric') }],
  missions: {
    1: { n: 'Name on a seat', q: 'A chloride ion sits down on a metal ion. What is it called now?', use: ['a'], check: P => P.a === 'chlorido' || (P.a === 'chloride' ? 'That is its name outside, as a free ion.' : 'Chlorine is the gas.'), eff: 'Minus partners on a seat end in -ido: chlorido.' },
    2: { n: 'Count the partners', q: 'In [Cu(NH₃)₄]²⁺ the name begins with a count word. Which one?', use: ['b'], check: P => P.b === 'tetra' || (P.b === 'di' ? 'Di means two. That is the charge here.' : 'Hexa means six.'), eff: 'Four NH₃: tetraamminecopper(II).' },
    3: { n: 'Who comes first?', q: 'In [Co(NH₃)₄Cl₂]⁺ there are NH₃ and Cl⁻. Which word comes first in the name?', use: ['c'], check: P => P.c === 'ammine' || (P.c === 'cobalt' ? 'The metal comes after the partners.' : 'Use the alphabet: a or c?'), eff: 'Alphabet: tetraamminedichloridocobalt(III).' },
    4: { n: 'Find the Roman number', q: 'K₂[Ni(CN)₄] is potassium tetracyanidonickelate(?). Each CN⁻ has one minus, each K⁺ one plus. Which charge has nickel?', use: ['d'], check: P => P.d === 2 || (P.d === 4 ? 'Four is the number of CN⁻.' : 'Two plus from potassium, four minus from CN⁻. What is missing?'), eff: '2 + 2 − 4 = 0. Nickel is 2+, so we write (II).' },
    5: { n: 'Right ending', q: 'K₄[Fe(CN)₆] is potassium hexacyanido...(II). What do we write for the metal?', use: ['e'], check: P => P.e === 'ferrate' || (P.e === 'iron' ? 'The bracket is negative. The metal needs another ending.' : 'This is an old word for Fe³⁺.'), eff: 'Minus bracket: -ate. Iron becomes ferrate.' }
  },
  steps: ['Read the mission.', 'Think of the train: count word, partner, metal, charge.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Cl⁻ chlorido, CN⁻ cyanido, NH₃ ammine, H₂O aqua, CO carbonyl.', 'di 2, tri 3, tetra 4, penta 5, hexa 6.', 'Alphabet for the partners, not for the count words.', 'Minus bracket: the metal ends in -ate.'],
  auto: [{ set: { m: 1, a: 'chloride' }, say: 'Chloride is the name outside.' }, { set: { m: 1, a: 'chlorido' }, say: 'On a seat it is chlorido. Correct.' }, { set: { m: 5, e: 'ferrate' }, say: 'The bracket is negative, so iron becomes ferrate.' }]
}, { 1: [['partner', 'Cl⁻', 'minus'], ['place', 'on a seat', ''], ['its tag', 'chlorido', '']], 2: [['partner', 'NH₃', ''], ['how many', 'four', ''], ['count word', 'tetra', '']], 3: [['partners', 'NH₃, Cl⁻', ''], ['rule', 'alphabet', ''], ['first', 'ammine', '']], 4: [['potassium', '2 K⁺', ''], ['partners', '4 CN⁻', ''], ['nickel', '2+', 'written (II)']], 5: [['metal', 'Fe²⁺', ''], ['bracket', 'negative', '4−'], ['we write', 'ferrate', '']] });
