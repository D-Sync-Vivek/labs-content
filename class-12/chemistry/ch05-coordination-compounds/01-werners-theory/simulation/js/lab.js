/* Werner's theory (Class 12): free and held chlorides, the seats of a metal ion, two arrangements and five missions. */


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

/* ===== tab: free or held ===== */
/* One unit of the salt in water. n NH3 and c Cl sit on the six seats, the other Cl swim. Each silver ion catches one free Cl. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, S = [['yellow', 6, 0, 0xffc814], ['purple', 5, 1, 0xa3187a], ['green', 4, 2, 0x149a4a]], free = i => 3 - S[i][2], ORD = [1, 4, 0, 3, 2, 5], SPOT = [[.4, .74, .1], [.72, .6, .06], [.3, .45, .14]];
  LAB.act({
    nav: 'Free or held?', title: 'What can silver catch?', live: 2, startLabel: 'Run', hold: 3.2, place: 'study', cam: { target: [0, .52, 0], dir: [.02, .07, 1], w: 1.86, wNarrow: 1.84, h: 1.12 },
    explain: 'Look into the water! Each salt has three chlorides, the green balls. Some swim freely, some are held by cobalt. Add silver ions one by one. Which chlorides can silver catch?',
    params: [{ key: 'c', type: 'choice', label: 'Salt', def: 0, options: P([0, 'yellow'], [1, 'purple'], [2, 'green']) }, { key: 'g', type: 'choice', label: 'My guess: silver catches', def: '', options: P([1, '1'], [2, '2'], [3, '3']) }, { key: 'w', type: 'pad', label: 'Silver', options: P(['ag', 'Add silver'], ['new', 'Again']) }],
    reads: [{ k: 't', label: 'Chlorides in the salt' }, { k: 'f', label: 'Caught by silver', c: 'net' }, { k: 'h', label: 'Held by cobalt', c: 'amber' }, { k: 'n', label: 'Silver ions added', c: 'cyan' }], table: true,
    steps: ['Yellow salt: guess how many chlorides silver can catch.', 'Press Add silver until nothing happens any more. Each press adds one silver ion.', 'Do the same with the purple and the green salt.', 'Compare: what do the chlorides have in common that silver cannot catch?'],
    remember: ['Free chloride swims in the water. Silver catches it: Ag⁺ + Cl⁻ → AgCl, a white solid.', 'Held chloride sits on cobalt. Silver cannot take it away.', 'We write the held partners inside the bracket [ ] and the free ions outside.', 'Example: [Co(NH₃)₅Cl]Cl₂ has one held and two free chlorides.'],
    auto: [{ set: { c: 0, n: 3 }, say: 'Yellow salt: all three chlorides swim freely. Silver catches all three.' }, { set: { c: 1, n: 3 }, say: 'Purple: one chloride sits on cobalt. Silver catches only two.' }, { set: { c: 2, n: 2 }, say: 'Green: two sit on cobalt. Only one chloride is free.' }],
    note: 'You see one unit of the salt. The balls are not to scale: pink is cobalt, blue with white is NH₃, green is chloride.', start: { c: 0, g: '', n: 0 },
    make(s, { root, b }) {
      const o = {}, cx = -.36, cy = .55, C = X.cplx(root, [cx, cy, .02], { k: 1.18 }), water = new T.MeshBasicMaterial({ color: 0xffffff, map: K.canvasTex(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#c9c9c9'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) }), add = []; X.disc(root, b, cx, cy, .385, -.21, .05);
      const glass = new T.MeshPhysicalMaterial({ color: 0x9cc9e0, transparent: true, opacity: .07, roughness: .05, clearcoat: 1, depthWrite: false }), W = 1.72, H = .84; b.add(K.rbox(W + .06, .05, .5, .01), X.std(0x8d5b30), [0, .025, 0]); for (const [w, h, d, x, y, z] of [[W, H, .01, 0, .05 + H / 2, .24], [.01, H, .48, -W / 2, .05 + H / 2, 0], [.01, H, .48, W / 2, .05 + H / 2, 0]]) { const m = K.mesh(K.box(w, h, d), glass, [x, y, z], null, false); m.renderOrder = 8; root.add(m); } for (const x of [-1, 1]) b.add(K.rbox(.018, H + .02, .018, .004), M.steel(), [x * W / 2, .05 + H / 2, .24]); b.add(K.rbox(W, .014, .014, .003), M.steel(), [0, .05 + H, .24]);
      root.add(K.mesh(new T.PlaneGeometry(W + .15, .93), water, [0, .515, -.235], null, false)); const cl = [0, 1, 2].map(() => { const g = X.lig('Cl', 1.2); root.add(g); return g; }), ag = Array.from({ length: 5 }, () => { const m = K.mesh(new T.SphereGeometry(.058, 32, 22), new T.MeshStandardMaterial({ color: 0xe6ecf2, metalness: .85, roughness: .22, envMapIntensity: 1.1 })); root.add(m); return m; }), snow = [0, 1, 2].map(i => { const m = K.mesh(K.rbox(.2, .085, .15, .02), X.std(0xffffff, { roughness: .8, emissive: 0xffffff, emissiveIntensity: .18 })); root.add(m); return m; });
      b.add(K.cyl(.03, .008, .09, 24), M.glass(0xd6eef8, .5), [.55, 1.0, .08]).add(new T.SphereGeometry(.045, 24, 16), X.std(0xd02a3a), [.55, 1.075, .08]); const card = X.tint(root, .78, .12, [-.36, 1.02, -.15]);
      const now = i => LAB.app.mode === 'auto' ? s.t - .4 - i * .9 : add[i] === undefined ? -1 : s.k - add[i], count = () => LAB.app.mode === 'auto' ? s.P.n || 0 : add.length, spot = (i, t) => [SPOT[i][0] + .03 * Math.sin(t * .8 + i * 2), SPOT[i][1] + .025 * Math.sin(t * 1.1 + i), SPOT[i][2]];
      return {
        tmax: 6, count, caught: () => Math.min(count(), free(s.P.c)), clock: () => S[s.P.c][0] + ' salt', onParam(k) { if (k === 'c') { add.length = 0; s.P.g = ''; } }, manual() { Object.assign(s.P, { c: 0, g: '', n: 0 }); add.length = 0; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; add.length = 0; s.P.g = ''; },
        action(k, v) { if (v === 'new') { add.length = 0; return; } if (add.length < free(s.P.c) + 1) add.push(s.k); const i = s.P.c; if (add.length > free(i)) s.note([S[i][0], free(i) + '', S[i][2] + '', X.formula('Co', S[i][1], S[i][2], free(i))]); },
        sync() {
          const i = s.P.c, [, n, c, col] = S[i], L = Array(6).fill('NH3'), f = free(i), N = count(), t = s.k; for (let j = 0; j < c; j++) L[ORD[j]] = 'Cl'; C.put({ shape: 'oct', L, metal: X.COB, edges: false }); C.G.rotation.set(.34, .55 + .22 * Math.sin(t * .6), 0); water.color.setHex(LAB.mix(col, 0xffffff, .42)); let all = 0;
          for (let j = 0; j < 5; j++) { const u = j < N ? now(j) : -1, a = ag[j]; a.visible = u >= 0; if (u < 0) { if (j < 3) { cl[j].visible = j < f; snow[j].visible = false; if (j < f) cl[j].position.set(...spot(j, t)); } continue; }
            if (j >= f) { const q = LAB.ease(u, 0, 1.2); a.position.set(.55 + .12 * Math.sin(t * .7) * q, .95 - .27 * q + .03 * Math.sin(t * 1.3) * q, .1); if (j < 3) { cl[j].visible = false; snow[j].visible = false; } continue; }
            const S0 = spot(j, t), g = LAB.ease(u, 0, 1), z = LAB.ease(u, 1.1, 2.3), dx = .2 + .235 * j, bot = [dx, .1, .12]; const P0 = [.55 + (S0[0] + .1 - .55) * g, .95 + (S0[1] - .95) * g, .08 + (S0[2] - .08) * g], mid = [S0[0], S0[1], S0[2]].map((v, k) => v + (bot[k] - v) * z); cl[j].visible = u < 2.3; a.visible = u < 2.3; cl[j].position.set(...mid); a.position.set(...(u < 1 ? P0 : [mid[0] + .1, mid[1], mid[2]])); snow[j].visible = u >= 2.3; snow[j].position.set(dx, .098, .12); if (u >= 1) all++; }
          s.land = snow.filter(m => m.visible).length; const done = N >= f && all >= f; card.put(done ? [['[Co(NH₃)' + X.sub(n) + (c ? 'Cl' + X.sub(c) : '') + ']', X.HELD], ['Cl' + X.sub(f), X.FREE]] : [['CoCl₃ with ' + n + ' NH₃', '#ffffff']]);
        },
        read() {
          const i = s.P.c, f = free(i), c = S[i][2], N = count(), k = Math.min(N, f), auto = LAB.app.mode === 'auto', g = s.P.g, end = N > f || auto, w = n => ['no', 'one', 'two', 'three'][n];
          const v = end ? ['equation rest', g === '' || auto ? `Silver catches ${w(f)}, cobalt holds ${c ? w(c) : 'none'}` : g === f ? `Your guess was right: ${w(f)}` : `Silver catches only ${w(f)}`, c ? `${c === 1 ? 'One chloride sits' : 'Two chlorides sit'} on cobalt, and silver cannot take ${c === 1 ? 'it' : 'them'} away. In the formula ${c === 1 ? 'it stands' : 'they stand'} inside the bracket.` : 'All three chlorides swim freely. In the formula they stand outside the bracket.'] : N === f ? ['equation', `Caught: ${k}. Is there more?`, 'Add one more silver ion and see if it finds a partner.'] : N ? ['equation', `Caught: ${k}`, 'Silver and chloride stick together and sink as a white solid. Go on!'] : ['equation', 'Three green balls in each salt', g === '' ? 'How many of them can silver catch? Make a guess, then add silver ions.' : `Your guess is ${g}. Now add silver ions one by one.`];
          return { r: { t: '3', f: k + '', h: end || N >= f ? c + '' : '?', n: N + '' }, verdict: v, table: LAB.rec(s, ['Salt', 'Free', 'Held', 'Formula'], 'Finish one') };
        },
        labels: [{ text: 'cobalt', at: v => v.set(cx, cy, .1), pr: 7, lift: 0 }, { cls: 'gold', text: () => S[s.P.c][2] ? 'held Cl⁻' : '', at: v => C.at(ORD[0], v), pr: 8, lift: 20 }, { cls: 'net', text: () => count() ? '' : 'free Cl⁻', at: v => v.set(SPOT[0][0], SPOT[0][1], .1), pr: 8, lift: 24 }, { text: () => count() > free(s.P.c) ? 'silver finds no partner' : count() && now(count() - 1) >= 0 && now(count() - 1) < 1.6 ? 'Ag⁺' : '', at: v => v.copy(ag[Math.max(0, Math.min(4, count() - 1))].position), pr: 9, lift: 24 }, { cls: 'cyan', text: () => s.land ? 'white solid: ' + s.land : '', at: v => v.set(.44, .15, .2), pr: 6, lift: 8 }]
      };
    }
  });
})();

/* ===== tab: six seats ===== */
/* A metal ion has a fixed number of seats and a charge. NH3 fills seats only. Cl fills the charge, and a seat when one is empty. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, ME = { Co: ['Co³⁺', 6, 3, X.COB, 'cobalt'], Pt: ['Pt²⁺', 4, 2, 0xe3b04a, 'platinum'] }, W = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  LAB.act({
    nav: 'Six seats', title: 'No seat stays empty', live: 2, startLabel: 'Run', hold: 3.4, place: 'hall', cam: { target: [.02, .56, 0], dir: [.02, .06, 1], w: 1.92, wNarrow: 1.94, h: 1.16 },
    explain: 'Cobalt has six seats, and every seat must be taken. Take one NH₃ away and watch: who sits down on the empty seat? The lamp shows how many ions still swim freely.',
    params: [{ key: 'm', type: 'choice', label: 'Metal ion', def: 'Co', options: P(['Co', 'Co³⁺'], ['Pt', 'Pt²⁺']) }, { key: 'w', type: 'pad', label: 'NH₃', options: P(['out', 'Take one'], ['in', 'Put back']) }, { key: 'g', type: 'choice', label: 'My guess: the lamp is dark at', def: '', options: P([5, '5 NH₃'], [4, '4 NH₃'], [3, '3 NH₃'], [2, '2 NH₃']) }],
    reads: [{ k: 's', label: 'Seats taken', c: 'amber' }, { k: 'h', label: 'Cl⁻ on a seat' }, { k: 'f', label: 'Cl⁻ free', c: 'net' }, { k: 'i', label: 'Ions in water', c: 'cyan' }], table: true,
    steps: ['Cobalt with six NH₃: all seats are taken. How bright is the lamp?', 'Guess: how many NH₃ are left when the lamp goes dark?', 'Press Take one: one NH₃ leaves. Who takes the seat each time?', 'Change to platinum, Pt²⁺. How many seats does it have?'],
    remember: ['Seats = secondary valence, today called coordination number. Co³⁺ has 6, Pt²⁺ has 4.', 'Charge = primary valence, today called oxidation number. Co³⁺ needs three Cl⁻.', 'NH₃ has no charge. It can fill a seat, but not the charge.', 'A Cl⁻ on a seat does both jobs: it fills a seat and a part of the charge.'],
    auto: [{ set: { m: 'Co', n: 6 }, say: 'Six NH₃ on six seats. Three Cl⁻ swim freely: bright lamp.' }, { set: { m: 'Co', n: 5 }, say: 'One NH₃ leaves. A Cl⁻ sits down: only two are free now.' }, { set: { m: 'Co', n: 3 }, say: 'Three Cl⁻ have a seat. Nobody swims: the lamp is dark.' }, { set: { m: 'Pt', n: 4 }, say: 'Platinum, Pt²⁺, has only four seats.' }],
    note: 'Pink ring: this Cl⁻ sits on a seat and also counts for the charge. More free ions carry more current: brighter lamp.', start: { m: 'Co', n: 6, g: '' },
    make(s, { root, b }) {
      const o = {}, cx = -.46, cy = .6, C = X.cplx(root, [cx, cy, .05], { k: 1.25 }), free = [0, 1, 2].map(() => { const g = X.lig('Cl', 1.25); root.add(g); return g; }), me = () => ME[s.P.m], NN = () => s.P.n === undefined ? me()[1] : s.P.n, held = () => me()[1] - NN(), fr = () => me()[2] - held(); X.disc(root, b, cx, cy, .43, -.3, .1); b.add(K.rbox(1.84, .1, .44, .012), X.std(0xfbf8f2), [0, .05, .05]);
      const bx = .44, px = i => bx - .375 + i * .15; X.panel(root, b, bx, .43, .98, .56, -.1, 0xffffff);
      const ring = (x, y) => { const m = K.mesh(new T.TorusGeometry(.066, .007, 10, 40), X.std(0x8fa2b2), [x, y, -.085], null, false); root.add(m); return m; }, slot = (x, y) => { const a = X.lig('NH3', .95), c = X.lig('Cl', .95); for (const g of [a, c]) { g.position.set(x, y, -.03); g.rotation.x = 1.1; root.add(g); } return { a, c, r: ring(x, y) }; }, R1 = Array.from({ length: 6 }, (_, i) => slot(px(i), .55)), R2 = Array.from({ length: 3 }, (_, i) => slot(px(i), .25)), mark = [0, 1, 2].map(i => { const m = K.mesh(new T.TorusGeometry(.075, .01, 10, 40), X.std(0xe0407f), [px(i), .25, -.05], null, false); root.add(m); return m; });
      const bulbM = new T.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffc93a, emissiveIntensity: 0, roughness: .2 }), lx = .8, ly = .93, halo = K.mesh(new T.PlaneGeometry(.56, .56), new T.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: K.canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }) }), [lx, ly, .04], null, false); halo.renderOrder = 7; root.add(K.mesh(new T.SphereGeometry(.075, 36, 26), bulbM, [lx, ly, -.04]), halo); b.add(K.cyl(.035, .035, .07, 24), M.steel(), [lx, ly - .1, -.04]).add(K.rbox(.13, .03, .1, .006), M.black(), [lx, ly - .15, -.06]); const card = X.tint(root, .7, .13, [.3, .92, -.06]);
      return {
        tmax: 6, n: NN, held, free: fr, clock: () => NN() + ' NH₃', onParam(k) { if (k === 'm') { s.P.n = ME[s.P.m][1]; s.P.g = ''; } }, manual() { Object.assign(s.P, { m: 'Co', n: 6, g: '' }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.n = me()[1]; s.P.g = ''; },
        action(k, v) { const [, N, q] = me(), n = NN(); s.P.n = v === 'out' ? Math.max(N - q, n - 1) : Math.min(N, n + 1); s.note([me()[4] + ', ' + s.P.n + ' NH₃', held() + '', fr() + '', X.formula(s.P.m, s.P.n, held(), fr())]); },
        sync() {
          const [, N, q, col] = me(), n = NN(), h = held(), f = fr(), sh = N === 6 ? 'oct' : 'square', ord = N === 6 ? [1, 4, 0, 3, 2, 5] : [0, 2, 1, 3], L = Array(N).fill('NH3'); for (let i = 0; i < h; i++) L[ord[i]] = 'Cl'; for (let i = 0; i < N; i++) { const t = L[i] + sh; if (o['t' + i] !== t) { const first = o['t' + i] === undefined; o['t' + i] = t; if (!first) o['m' + i] = s.k; } } C.put({ shape: sh, L, metal: col, edges: false, far: L.map((_, i) => { const u = o['m' + i] === undefined ? 1 : LAB.ease(s.k - o['m' + i], 0, 1.3); return (1 - u) * .8; }) }); C.G.rotation.set(N === 6 ? .34 : .22, .55 + .2 * Math.sin(s.k * .6), 0);
          free.forEach((g, i) => { g.visible = i < f; const w = .75 + i * 2.05 + .12 * Math.sin(s.k * .7 + i); g.position.set(cx + .44 * Math.cos(w), cy + .42 * Math.sin(w), .14); });
          R1.forEach((r, i) => { const on = i < N; r.r.visible = on; r.a.visible = on && i < n; r.c.visible = on && i >= n; }); R2.forEach((r, i) => { const on = i < q; r.r.visible = on; r.a.visible = false; r.c.visible = on; mark[i].visible = on && i >= q - h; }); const g = LAB.glide(o, 'lamp', f / 3, .003); bulbM.emissiveIntensity = 1.5 * g; halo.material.opacity = .9 * g;
          card.put([['[' + s.P.m + (n ? '(NH₃)' + X.sub(n) : '') + (h ? 'Cl' + X.sub(h) : '') + ']', X.HELD], ...(f ? [['Cl' + X.sub(f), X.FREE]] : [])]);
        },
        read() {
          const [, N, q, , nm] = me(), n = NN(), h = held(), f = fr(), g = s.P.g, auto = LAB.app.mode === 'auto', dark = N - q, Nm = nm[0].toUpperCase() + nm.slice(1);
          const v = f === 0 ? ['equation rest', g === '' || auto ? 'The lamp is dark: no free ions' : g === dark ? 'Right guess: now the lamp is dark' : 'The lamp goes dark only now', `All ${W[h]} Cl⁻ have a seat. Nothing swims freely, so no current flows.`] : h === 0 ? ['equation', `${Nm}: ${W[N]} seats, ${W[n]} NH₃`, `All seats are taken by NH₃. The ${W[q]} Cl⁻ swim outside. ${g === '' && !auto ? 'Guess when the lamp goes dark, then take one NH₃ away.' : 'They carry the current.'}`] : ['equation', `${h === 1 ? 'One Cl⁻ has' : W[h][0].toUpperCase() + W[h].slice(1) + ' Cl⁻ have'} taken a seat`, `${h === 1 ? 'It fills' : 'They fill'} the empty ${h === 1 ? 'seat' : 'seats'}, so only ${W[f]} Cl⁻ ${f === 1 ? 'swims' : 'swim'} freely. All ${W[N]} seats are taken again.`];
          return { r: { s: `${N} of ${N}`, h: h + '', f: f + '', i: f ? 1 + f + '' : 'none' }, verdict: v, table: LAB.rec(s, ['Salt', 'On a seat', 'Free', 'Formula'], 'Take one away') };
        },
        labels: [{ text: () => me()[0], at: v => v.set(cx, cy, .15), pr: 7, lift: 0 }, { cls: 'net', text: () => fr() > 0 ? 'free Cl⁻' : '', at: v => v.copy(free[0].position), pr: 6, lift: 22 }, { cls: 'gold', text: () => held() > 0 ? 'on a seat' : '', at: v => C.at(me()[1] === 6 ? 1 : 0, v), pr: 8, lift: 24 }, { text: () => me()[1] + ' seats, all taken', at: v => v.set(bx, .67, -.05), pr: 9, lift: 0 }, { cls: 'net', text: () => `charge ${me()[2]}+ needs ${me()[2]} Cl⁻`, at: v => v.set(bx, .385, -.05), pr: 9, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: green or violet ===== */
/* [Co(NH3)4Cl2]+: the two Cl side by side (violet) or opposite (green). Seat 1 is opposite to seat 4. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, GR = 0x149a4a, VI = 0x6a2fd0, opp = p => p === 4;
  LAB.act({
    nav: 'Green or violet?', title: 'Same parts, two colours', live: 2, startLabel: 'Run', hold: 3.4, place: 'study', cam: { target: [0, .54, 0], dir: [.02, .06, 1], w: 1.86, wNarrow: 1.84, h: 1.12 },
    explain: 'Four NH₃ and two Cl⁻ sit around cobalt. One Cl⁻ stays on seat 1. Give the other one a new seat and watch the colour in the glass. How many different salts can you make?',
    params: [{ key: 'p', type: 'range', label: 'Seat of the second Cl⁻', min: 2, max: 6, step: 1, dec: 0, unit: '', def: 2 }, { key: 'r', type: 'range', label: 'Turn the model', min: 0, max: 360, step: 10, dec: 0, unit: '°', def: 30 }, { key: 'g', type: 'choice', label: 'My guess: different salts', def: '', options: P([2, '2'], [3, '3'], [5, '5']) }],
    reads: [{ k: 'p', label: 'The two Cl⁻ are', c: 'amber' }, { k: 'c', label: 'Colour of the salt', c: 'net' }, { k: 't', label: 'Seats tried', c: 'cyan' }, { k: 'n', label: 'Different salts found' }], table: true,
    steps: ['Make a guess. Then put the second Cl⁻ on seat 2. Which colour do you see?', 'Try the seats 3, 4, 5 and 6.', 'Turn the model. Do the seats 2, 3, 5 and 6 look the same from another side?', 'How many different salts are there?'],
    remember: ['Side by side: violet. Opposite: green. The same parts, but another arrangement.', 'The six seats have fixed directions. They form an octahedron.', 'In an octahedron only two arrangements are possible, and chemists know exactly two salts.', 'This helped Alfred Werner to find the shape. He won the Nobel Prize in 1913.'],
    auto: [{ set: { p: 2, r: 30, n: 1 }, say: 'Seat 2: the two Cl⁻ are neighbours. The salt is violet.' }, { set: { p: 4, r: 30, n: 3 }, say: 'Seat 4: the two Cl⁻ are opposite. The salt is green!' }, { set: { p: 6, r: 110, n: 5 }, say: 'Seat 6: neighbours again, only turned. Violet.' }],
    note: 'Both salts have the formula [Co(NH₃)₄Cl₂]Cl. The model shows only the part in the bracket.', start: { p: 2, r: 30, g: '' },
    make(s, { root, b }) {
      const o = {}, tried = new Set(), cx = -.4, cy = .6, C = X.cplx(root, [cx, cy, .05], { k: 1.3 }); X.disc(root, b, cx, cy, .44, -.3);
      const kinds = [['side by side', VI, .76, 2], ['opposite', GR, .31, 4]].map(([t, c, y, p]) => { root.add(K.mesh(K.rbox(.86, .42, .016, .012), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .12 }), [.5, y, -.14])); const q = X.cplx(root, [.28, y, .02], { k: .62 }), pot = LAB.pot(root, LAB.SHAPE.beaker(.085, .18), [.72, y - .13, 0], { op: .1, tint: true }), ask = LAB.card(root, .3, .3, 300); b.add(K.rbox(.3, .016, .2, .005), M.wood(), [.72, y - .138, -.02]); ask.position.set(.28, y, .02); ask.put('', '?', '', 0x4a3f78); return { t, c, p, q, pot, ask, y }; }); for (const x of [.14, .86]) b.add(K.cyl(.01, .01, 1.0, 14), M.steel(), [x, .5, -.17]);
      const glass = LAB.pot(root, LAB.SHAPE.beaker(.1, .17), [-.76, .1, .16], { op: .1, tint: true }); b.add(K.cyl(.115, .125, .1, 44), M.wood(), [-.76, .05, .16]); const list = () => LAB.app.mode === 'auto' ? new Set([2, 3, 4, 5, 6].slice(0, s.P.n || 0)) : tried, has = k => [...list()].some(p => opp(p) === k), num = () => (has(false) ? 1 : 0) + (has(true) ? 1 : 0);
      return {
        tmax: 6, kinds: num, seats: () => tried.size, colour: () => opp(s.P.p) ? 'green' : 'violet', clock: () => 'seats 1 and ' + s.P.p, onParam(k) { if (k === 'p') { tried.add(s.P.p); s.note(['1 and ' + s.P.p, opp(s.P.p) ? 'opposite' : 'side by side', opp(s.P.p) ? 'green' : 'violet']); } }, manual() { Object.assign(s.P, { p: 2, r: 30, g: '' }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; tried.clear(); s.P.p = 2; s.P.g = ''; },
        sync() {
          const p = s.P, L = Array(6).fill('NH3'); L[0] = L[p.p - 1] = 'Cl'; if (o.p !== p.p) { o.was = o.p; o.p = p.p; if (o.was) o.t = s.k; } const u = o.t === undefined ? 1 : LAB.ease(s.k - o.t, 0, 1.1); C.put({ shape: 'oct', L, metal: X.COB, num: true, far: L.map((_, i) => i === p.p - 1 || i === (o.was || 0) - 1 ? (1 - u) * .7 : 0) }); C.G.rotation.set(.36, LAB.glide(o, 'r', p.r * Math.PI / 180, .003), 0); glass.put(.8, LAB.mix(VI, GR, LAB.glide(o, 'c', opp(p.p) ? 1 : 0, .004)), .92);
          kinds.forEach((k, i) => { const on = has(i === 1), Q = Array(6).fill('NH3'); Q[0] = Q[k.p - 1] = 'Cl'; k.q.G.visible = on; k.ask.visible = !on; k.q.put({ shape: 'oct', L: Q, metal: X.COB }); k.q.G.rotation.set(.34, .5 + .2 * Math.sin(s.k * .5), 0); k.pot.g.visible = on; k.pot.put(.8, k.c, .92); });
        },
        read() {
          const p = s.P, q = opp(p.p), T5 = list().size, n = num(), auto = LAB.app.mode === 'auto', all = T5 === 5;
          const v = all ? ['equation rest', p.g === '' || auto ? 'Only two different salts' : p.g === 2 ? 'Right guess: only two salts' : 'There are only two salts', 'Four seats give violet, one seat gives green. Turn the model: all violet ones are the same.'] : q ? ['equation', 'Opposite: the salt is green', 'Cobalt stands between the two Cl⁻. The same parts, but another colour!'] : ['equation', 'Side by side: the salt is violet', T5 > 1 ? 'The two Cl⁻ are neighbours. Is this a new salt, or the same one turned?' : p.g === '' && !auto ? 'The two Cl⁻ are neighbours. Make your guess, then try the other seats.' : 'The two Cl⁻ are neighbours. Now try the other seats.'];
          return { r: { p: q ? 'opposite' : 'side by side', c: q ? 'green' : 'violet', t: T5 + ' of 5', n: n + '' }, verdict: v, table: LAB.rec(s, ['Seats', 'Arrangement', 'Colour'], 'Try a seat') };
        },
        labels: [{ text: () => opp(s.P.p) ? 'green salt' : 'violet salt', at: v => v.set(-.76, .27, .2), pr: 7, lift: 14 }, { cls: 'cyan', text: 'side by side', at: v => v.set(.5, .97, -.1), pr: 6, lift: 0 }, { cls: 'net', text: 'opposite', at: v => v.set(.5, .52, -.1), pr: 6, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Seats and free ions', place: 'stage', note: 'Inside the bracket: on a seat. Outside the bracket: free.', explain: 'Five short tasks. Think of the seats!',
  params: [{ key: 'f', type: 'range', label: 'Free Cl⁻', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'h', type: 'range', label: 'Cl⁻ on a seat', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 's', type: 'range', label: 'White solids', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'l', type: 'choice', label: 'The lamp is', options: LAB.pick('bright', 'weak', 'dark') }, { key: 'i', type: 'range', label: 'Ions', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }],
  missions: {
    1: { n: 'Look outside the bracket', q: 'The salt is [Co(NH₃)₆]Cl₃. How many Cl⁻ swim freely in water?', use: ['f'], check: P => P.f === 3 || (P.f === 6 ? 'Six is the number of NH₃ on the seats.' : 'Free ions stand outside the bracket.'), eff: 'Cl₃ stands outside the bracket: three free Cl⁻.' },
    2: { n: 'Who takes the seat?', q: 'Cobalt has six seats. A salt has five NH₃ and three Cl⁻. How many Cl⁻ must sit down on a seat?', use: ['h'], check: P => P.h === 1 || (P.h === 3 ? 'There is not enough room for all three.' : 'Count the empty seats: six minus five.'), eff: 'One seat is empty, so one Cl⁻ sits down: [Co(NH₃)₅Cl]Cl₂.' },
    3: { n: 'Add silver', q: 'You add plenty of silver ions to one unit of [Co(NH₃)₄Cl₂]Cl. How many AgCl can form?', use: ['s'], check: P => P.s === 1 || (P.s === 3 ? 'Silver cannot take the Cl⁻ from the seats.' : 'Silver catches only the Cl⁻ outside the bracket.'), eff: 'Only one Cl⁻ is free, so only one AgCl forms.' },
    4: { n: 'Lamp on or off?', q: 'Platinum, Pt²⁺, has four seats. A salt has two NH₃ and two Cl⁻. What does the lamp do in its solution?', use: ['l'], check: P => P.l === 'dark' || 'Two NH₃ and two Cl⁻ for four seats. Is anything left outside?', eff: 'All four seats are taken and no ion is free: [Pt(NH₃)₂Cl₂].' },
    5: { n: 'Count all ions', q: 'How many ions does one unit of [Co(NH₃)₅Cl]Cl₂ give in water?', use: ['i'], check: P => P.i === 3 || (P.i === 2 ? 'The bracket is an ion too.' : P.i === 4 ? 'The Cl⁻ on the seat does not leave.' : 'Count the bracket as one ion. Then add the free Cl⁻.'), eff: 'One bracket and two free Cl⁻: three ions.' }
  },
  steps: ['Read the mission.', 'Ask: who has a seat, and who is free?', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Inside the bracket: on a seat, held.', 'Outside the bracket: free ions.', 'Silver catches only free Cl⁻.', 'Ions in water = the bracket + the free ions.'],
  auto: [{ set: { m: 1, f: 6 }, say: 'Six is the number of NH₃. We look for free Cl⁻.' }, { set: { m: 1, f: 3 }, say: 'Three Cl⁻ stand outside the bracket. Correct.' }, { set: { m: 4, l: 'dark' }, say: 'No free ions, no current: the lamp stays dark.' }]
}, { 1: [['on the seats', '6 NH₃', ''], ['in the salt', '[Co(NH₃)₆]Cl₃', ''], ['free', '3 Cl⁻', '']], 2: [['seats', '6', 'of cobalt'], ['NH₃', '5', ''], ['on a seat', '1 Cl⁻', '']], 3: [['on the seats', '4 NH₃, 2 Cl', ''], ['outside', '1 Cl⁻', ''], ['white solid', '1 AgCl', '']], 4: [['seats', '4', 'of Pt²⁺'], ['partners', '2 + 2', 'NH₃ and Cl⁻'], ['lamp', 'dark', 'no free ions']], 5: [['bracket', 'Co(NH₃)₅Cl', 'stays together'], ['outside', '2 Cl⁻', ''], ['in water', '3 ions', '']] });
