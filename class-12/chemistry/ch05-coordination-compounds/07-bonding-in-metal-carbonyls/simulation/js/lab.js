/* Bonding in metal carbonyls (Class 12): the 18 electron count, sigma and pi bonding, metal-metal bonds and five missions. */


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

/* ===== tab: count to 18 ===== */
/* Outer electrons of the metal + 2 for each CO = 18. Cr 6, Fe 8, Ni 10. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, ME = { Cr: ['chromium', 6, 0x8a99c8, 'an octahedron'], Fe: ['iron', 8, 0xc97a3a, 'a double pyramid'], Ni: ['nickel', 10, 0xa9b39c, 'a tetrahedron'] }, need = m => (18 - ME[m][1]) / 2, FR = (m, n) => m + (n ? '(CO)' + X.sub(n) : ''), q3 = Math.sqrt(3) / 2; Object.assign(X.SHAPES, { one: [[0, 1, 0]], tri: [[0, 1, 0], [-q3, -.5, 0], [q3, -.5, 0]] }); const SH = [null, 'one', 'line', 'tri', 'tetra', 'tbp', 'oct'];
  LAB.act({
    nav: 'Count to 18', title: 'How many CO sit down?', live: 2, startLabel: 'Run', hold: 3.2, place: 'hall', cam: { target: [0, .56, 0], dir: [.02, .06, 1], w: 1.92, wNarrow: 1.9, h: 1.16 },
    explain: 'Many metals feel best with 18 outer electrons. They have some of their own, the gold balls. Each CO brings two more, the red balls. Add CO until all 18 places on the board are full.',
    params: [{ key: 'm', type: 'choice', label: 'Metal', def: 'Ni', options: P(['Ni', 'nickel'], ['Fe', 'iron'], ['Cr', 'chromium']) }, { key: 'g', type: 'choice', label: 'My guess: CO needed', def: '', options: P([4, '4'], [5, '5'], [6, '6']) }, { key: 'w', type: 'pad', label: 'CO', options: P(['in', 'Add one CO'], ['out', 'Take one']) }],
    reads: [{ k: 'm', label: 'Electrons of the metal', c: 'amber' }, { k: 'c', label: 'Electrons from CO' }, { k: 't', label: 'Together', c: 'net' }, { k: 'f', label: 'Formula', c: 'cyan' }], table: true,
    steps: ['Nickel has 10 outer electrons. Guess how many CO it needs, then add them.', 'Do the same with iron: it has 8.', 'And chromium: it has 6.', 'What happens if you add one CO too many?'],
    remember: ['Complexes of a metal with CO are called metal carbonyls.', 'Each CO brings two electrons. Many carbonyls stop at 18 electrons.', 'Ni(CO)₄: tetrahedron. Fe(CO)₅: trigonal bipyramid. Cr(CO)₆: octahedron.', 'The metal has the oxidation number 0 here, because CO has no charge.'],
    auto: [{ set: { m: 'Ni', n: 4 }, say: 'Nickel: 10 of its own and 8 from four CO make 18.' }, { set: { m: 'Fe', n: 5 }, say: 'Iron: 8 and 10 from five CO make 18.' }, { set: { m: 'Cr', n: 6 }, say: 'Chromium: 6 and 12 from six CO make 18.' }],
    note: 'The 18 electron rule is a counting rule. It works for most simple carbonyls. Carbon monoxide and carbonyls are very poisonous.', start: { m: 'Ni', g: '', n: 0 },
    make(s, { root, b }) {
      const o = {}, cx = -.48, cy = .6, C = X.cplx(root, [cx, cy, .05], { k: 1.2 }); X.disc(root, b, cx, cy, .42, -.3); const bx = .44, px = i => bx - .36 + (i % 9) * .09, py = i => i < 9 ? .6 : .46; X.panel(root, b, bx, .5, .92, .48, -.1, 0xffffff); const sock = new T.InstancedMesh(new T.CircleGeometry(.032, 30), new T.MeshBasicMaterial({ color: 0xc2ced8 }), 18), q = new T.Object3D(); for (let i = 0; i < 18; i++) { q.position.set(px(i), py(i), -.088); q.updateMatrix(); sock.setMatrixAt(i, q.matrix); } root.add(sock); const own = LAB.balls(root, 18, .034, 0xf2b01e, .2), co = LAB.balls(root, 18, .034, 0xe0352b, .2), card = X.tint(root, .56, .14, [bx, .9, -.06]), fly = X.lig('CO', 1.2); root.add(fly); const nn = () => s.P.n || 0;
      return {
        tmax: 5, total: () => ME[s.P.m][1] + 2 * nn(), need: () => need(s.P.m), full: () => nn() === need(s.P.m), clock: () => ME[s.P.m][1] + 2 * nn() + ' of 18', onParam(k) { if (k === 'm') { s.P.n = 0; s.P.g = ''; } s.over = 0; }, manual() { Object.assign(s.P, { m: 'Ni', n: 0, g: '' }); s.over = 0; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.n = 0; s.P.g = ''; s.over = 0; },
        action(k, v) { const N = need(s.P.m), n = nn(); s.over = 0; if (v === 'in') { if (n >= N) { s.over = 1; o.ov = s.k; } else { s.P.n = n + 1; o.t = s.k; if (n + 1 === N) s.note([ME[s.P.m][0], ME[s.P.m][1] + ' + ' + 2 * N, FR(s.P.m, N)]); } } else s.P.n = Math.max(0, n - 1); },
        sync() {
          const p = s.P, n = nn(), [, e, col] = ME[p.m], auto = LAB.app.mode === 'auto', sh = SH[n] || 'one', u = o.t === undefined || auto ? 1 : LAB.ease(s.k - o.t, 0, 1), far = Array(6).fill(0); if (n) far[n - 1] = (1 - u) * .9; C.put({ shape: sh, L: Array(Math.max(1, n)).fill(n ? 'CO' : ''), metal: col, edges: false, far }); if (!n) C.put({ shape: 'one', L: [''], metal: col, edges: false }); C.G.rotation.set(n === 6 ? .34 : .2, .5 + .25 * Math.sin(s.k * .6), 0); own.put(Array.from({ length: e }, (_, i) => [px(i), py(i), -.055])); co.put(Array.from({ length: 2 * n }, (_, i) => [px(e + i), py(e + i), -.055 + (i >= 2 * n - 2 ? (1 - u) * .25 : 0)]));
          const w = s.k - (o.ov === undefined ? -9 : o.ov); fly.visible = !!s.over && w < 2.4; const z = w < 1.1 ? LAB.ease(w, 0, 1.1) : 1 - LAB.ease(w, 1.2, 2.4); fly.position.set(cx + .62 - .3 * z, cy + .36 - .16 * z, .2); card.put([[FR(p.m, n), '#ffffff']]);
        },
        read() {
          const p = s.P, n = nn(), [nm, e, , sh] = ME[p.m], N = need(p.m), t = e + 2 * n, auto = LAB.app.mode === 'auto', Nm = nm[0].toUpperCase() + nm.slice(1);
          const v = s.over ? ['equation', 'No room for one more', 'With 18 electrons the metal is happy. The extra CO flies away again.'] : n === N ? ['equation rest', p.g === '' || auto ? `${FR(p.m, n)}: 18 electrons` : p.g === N ? `Right guess: ${N} CO` : `It needs ${N} CO`, `${e} from the metal and ${2 * n} from ${N} CO. They sit in ${sh}.`] : n === 0 ? ['equation', `${Nm} has ${e} outer electrons`, p.g === '' ? 'Each CO brings two more. How many CO are needed for 18? Make a guess.' : 'Now add CO, one after the other.'] : ['equation', `${t} of 18: ${18 - t} still missing`, 'Each CO brings two electrons. Go on!'];
          return { r: { m: e + '', c: 2 * n + '', t: t + ' of 18', f: FR(p.m, n) }, verdict: v, table: LAB.rec(s, ['Metal', 'Electrons', 'Formula'], 'Fill one') };
        },
        labels: [{ text: () => ME[s.P.m][0], at: v => v.set(cx, cy, .18), pr: 7, lift: 0 }, { cls: 'gold', text: () => 'metal: ' + ME[s.P.m][1], at: v => v.set(bx - .24, .69, -.05), pr: 8, lift: 0 }, { text: () => 'from CO: ' + 2 * nn(), at: v => v.set(bx + .24, .69, -.05), pr: 8, lift: 0 }, { cls: 'net', text: () => ME[s.P.m][1] + 2 * nn() + ' of 18', at: v => v.set(bx, .33, -.05), pr: 9, lift: -6 }]
      };
    }
  });
})();

/* ===== tab: give and take back ===== */
/* CO gives an electron pair to the metal (sigma) and takes electrons back (pi). Stretching vibration of CO in cm-1: free 2143,
   [Mn(CO)6]+ 2090, Cr(CO)6 2000, [V(CO)6]- 1860, [Ti(CO)6]2- 1750 */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, D = [['few', '[Mn(CO)₆]⁺', 2090, .12], ['some', 'Cr(CO)₆', 2000, .4], ['many', '[V(CO)₆]⁻', 1860, .7], ['very many', '[Ti(CO)₆]²⁻', 1750, 1]];
  LAB.act({
    nav: 'Give and take', title: 'A handshake of electrons', live: 2, startLabel: 'Run', hold: 3.6, place: 'study', cam: { target: [0, .56, 0], dir: [.01, .05, 1], w: 1.9, wNarrow: 1.88, h: 1.14 },
    explain: 'CO gives electrons to the metal: blue balls. The metal gives some back: orange balls. Give the metal more electrons and watch both bonds. Which one grows stronger, and which one weaker?',
    params: [{ key: 'e', type: 'range', label: 'Metal electrons', min: 0, max: 3, step: 1, def: 1, fmt: v => D[v][0] }, { key: 'g', type: 'choice', label: 'My guess: C–O gets', def: '', options: P(['up', 'stronger'], ['down', 'weaker']) }],
    reads: [{ k: 'x', label: 'Example' }, { k: 'm', label: 'Metal–C bond', c: 'net' }, { k: 'c', label: 'C–O bond', c: 'amber' }, { k: 'v', label: 'C–O vibrates with', c: 'cyan' }], table: true,
    steps: ['Watch the blue and the orange balls. Who gives, and who takes?', 'Guess: what happens to the C–O bond if the metal gives back more?', 'Move the slider from few to very many. Watch the rods of both bonds.', 'Look at the oxygen: does it vibrate faster or slower?'],
    remember: ['CO gives an electron pair to the metal: sigma bond.', 'The metal gives electrons back to CO: pi back bonding.', 'Giving and taking help each other. This is called the synergic effect.', 'More giving back: the metal–C bond is stronger, and the C–O bond is weaker.'],
    auto: [{ set: { e: 0 }, say: 'The metal has few electrons. It gives almost nothing back.' }, { set: { e: 1 }, say: 'CO gives blue electrons, the metal gives orange ones back.' }, { set: { e: 3 }, say: 'A lot goes back: metal–C grows strong, C–O grows weak.' }],
    note: 'Model: size and number of the balls are not to scale. Free CO vibrates with 2143 cm⁻¹. A smaller number means a weaker bond.', start: { e: 1, g: '' },
    make(s, { root, b }) {
      const o = {}, y = .68, xm = -.56, ball = (r, c) => { const m = K.mesh(new T.SphereGeometry(r, 40, 28), X.std(c, { roughness: .28 })); root.add(m); return m; }, me = ball(.17, 0x8a99c8), c = ball(.105, 0x3c464f), ox = ball(.115, 0xe23a3a); me.position.set(xm, y, 0); root.add(K.mesh(K.rbox(1.78, .62, .016, .016), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .18 }), [0, y, -.26])); for (const x of [-.8, .8]) b.add(K.cyl(.01, .01, y, 14), M.steel(), [x, y / 2, -.28]);
      const rod = col => { const m = K.mesh(K.cyl(1, 1, 1, 20).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: col, roughness: .4, transparent: true })); root.add(m); m.put = (x0, x1, dy, r, op) => { m.visible = op > .03; m.scale.set(Math.max(.001, x1 - x0), r, r); m.position.set((x0 + x1) / 2, y + dy, 0); m.material.opacity = op; }; return m; }, mc = [rod(0x7d8d9b), rod(0xf0861a)], cO = [rod(0x7d8d9b), rod(0x7d8d9b), rod(0x7d8d9b)], give = LAB.balls(root, 6, .027, 0x2f7df0, .45), back = LAB.balls(root, 16, .027, 0xff8a1e, .45);
      const bar = (yy, col) => { const m = K.mesh(K.rbox(1, .085, .085, .014), X.std(col, { roughness: .4, emissive: col, emissiveIntensity: .12 })); root.add(m, K.mesh(K.rbox(1.0, .1, .012, .006), X.std(0xd9c9a8), [.22, yy, .02])); return v => { const L = Math.max(.02, v); m.scale.x = L; m.position.set(-.28 + L / 2, yy, .08); }; }, b1 = bar(.25, 0x2fa84a), b2 = bar(.1, 0xd9422e);
      return {
        tmax: 6, wave: () => D[s.P.e][2], clock: () => D[s.P.e][0] + ' electrons', onParam(k) { if (k === 'e') { s.mv = 1; s.note([D[s.P.e][1], ['weak', 'medium', 'strong', 'very strong'][s.P.e], ['very strong', 'strong', 'medium', 'weaker'][s.P.e], D[s.P.e][2] + '']); } }, manual() { Object.assign(s.P, { e: 1, g: '' }); s.mv = 0; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.g = ''; s.mv = 0; },
        sync() {
          const g = LAB.glide(o, 'g', D[s.P.e][3], .003), t = s.k, xc = .02 - .1 * g, L = .42 + .1 * g, xo = xc + L + (.012 + .03 * g) * Math.sin(t * (13 - 5 * g)); c.position.set(xc, y, 0); ox.position.set(xo, y, 0); me.scale.setScalar(.94 + .12 * g); mc[0].put(xm, xc, .03, .022, 1); mc[1].put(xm, xc, -.045, .022, .12 + .88 * g); cO[0].put(xc, xo, 0, .02, 1); cO[1].put(xc, xo, .055, .02, 1); cO[2].put(xc, xo, -.055, .02, 1 - .8 * g);
          give.put(Array.from({ length: 4 }, (_, i) => { const u = (t * .32 + i / 4) % 1; return [xc + (xm - xc) * u, y + .03 + .2 * Math.sin(Math.PI * u), .1]; })); const n = Math.round(1 + 11 * g); back.put(Array.from({ length: n }, (_, i) => { const u = (t * .3 + i / n) % 1, x1 = (xc + xo) / 2; return [xm + (x1 - xm) * u, y - .045 - .22 * Math.sin(Math.PI * u), .1]; })); b1(.25 + .72 * g); b2(.97 - .5 * g);
        },
        read() {
          const p = s.P, e = p.e, d = D[e], auto = LAB.app.mode === 'auto', ready = s.mv || auto;
          const v = ready && p.g ? p.g === 'down' ? ['equation rest', 'Right: the C–O bond gets weaker', 'The metal pushes electrons into CO. One of the three C–O rods fades, and the metal–C bond gets a second one.'] : ['equation', 'Look at the C–O rods', 'The more electrons go back to CO, the more one of its three rods fades. The bond gets weaker.'] : e === 0 ? ['equation', 'The metal gives little back', 'The C–O bond has three strong rods, almost like in free CO.'] : e === 3 ? ['equation rest', 'The metal gives a lot back', 'The metal–C bond is strong now. The C–O bond is longer, weaker and vibrates more slowly.'] : ['equation', 'Blue comes, orange goes', p.g === '' && !auto ? 'CO gives to the metal, and the metal gives back. Make your guess, then move the slider.' : 'CO gives to the metal, and the metal gives back. Move the slider and compare.'];
          return { r: { x: d[1], m: ['weak', 'medium', 'strong', 'very strong'][e], c: ['very strong', 'strong', 'medium', 'weaker'][e], v: LAB.num(d[2]) + ' cm⁻¹' }, verdict: v, table: LAB.rec(s, ['Example', 'Metal–C', 'C–O', 'cm⁻¹'], 'Move once') };
        },
        labels: [{ text: 'metal', at: v => v.set(xm, y, .18), pr: 8, lift: 0 }, { text: 'C', at: v => v.copy(c.position).setZ(.12), pr: 7, lift: 0 }, { text: 'O', at: v => v.set(.02 - .1 * (o.g || 0) + .42 + .1 * (o.g || 0), y, .13), pr: 7, lift: 0 }, { cls: 'cyan', text: 'CO gives', at: v => v.set(-.28, y + .27, .1), pr: 6, lift: 4 }, { cls: 'gold', text: 'metal gives back', at: v => v.set(-.14, y - .29, .1), pr: 6, lift: -2 }, { cls: 'net', text: 'metal–C bond', at: v => v.set(-.58, .25, .1), pr: 9, lift: 0 }, { text: 'C–O bond', at: v => v.set(-.58, .1, .1), pr: 9, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: two share ===== */
/* Mn(CO)5 and Co(CO)4 have 17 electrons. Two of them share one pair: Mn2(CO)10, and Co2(CO)8 with two CO as bridges. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, V = (...a) => new T.Vector3(...a), ME = { Mn: ['manganese', 7, 5, 0x9a7ac8, 'Mn₂(CO)₁₀'], Co: ['cobalt', 9, 4, X.COB, 'Co₂(CO)₈'] }, DIR = { Mn: [[-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], Co: [[-.82, .42, .38], [-.82, -.42, .38], [-.5, 0, -.86], [.3, .92, .25]] };
  LAB.act({
    nav: 'Two share', title: 'Seventeen plus one', live: 2, startLabel: 'Run', hold: 3.6, place: 'hall', cam: { target: [0, .56, 0], dir: [.01, .07, 1], w: 1.92, wNarrow: 1.9, h: 1.16 },
    explain: 'Manganese with five CO has only 17 electrons. One place on its board stays empty. Here stand two of these halves. How can both of them reach 18? Bring them together!',
    params: [{ key: 'm', type: 'choice', label: 'Metal', def: 'Mn', options: P(['Mn', 'manganese'], ['Co', 'cobalt']) }, { key: 'w', type: 'pad', label: 'The two halves', options: P(['in', 'Together'], ['out', 'Apart']) }, { key: 'g', type: 'choice', label: 'My guess: each half needs', def: '', options: P([1, '1 more'], [2, '2 more'], [3, '3 more']) }],
    reads: [{ k: 'l', label: 'Left half', c: 'amber' }, { k: 'r', label: 'Right half' }, { k: 'b', label: 'Metal–metal bond', c: 'net' }, { k: 'f', label: 'Formula', c: 'cyan' }], table: true,
    steps: ['Count the empty places: how many electrons does each half need?', 'Press Together. Which balls count for both halves?', 'Do the same with cobalt. What do two of the CO do now?', 'Compare Mn₂(CO)₁₀ and Co₂(CO)₈: who has bridges?'],
    remember: ['A half with 17 electrons looks for a partner.', 'Each half gives one electron. The shared pair counts for both: a metal–metal bond.', 'Mn₂(CO)₁₀: two pyramids joined by an Mn–Mn bond.', 'Co₂(CO)₈: a Co–Co bond and two CO that form bridges between the metals.'],
    auto: [{ set: { m: 'Mn', i: 0 }, say: 'Two halves with 17 electrons each. One place stays empty.' }, { set: { m: 'Mn', i: 1 }, say: 'They share a pair of electrons: now both count 18.' }, { set: { m: 'Co', i: 0 }, say: 'Cobalt with four CO: also 17.' }, { set: { m: 'Co', i: 1 }, say: 'Together again, and two CO become bridges.' }],
    note: 'Count: metal electrons, two for each CO, and one from the neighbour. A bridging CO gives one electron to each side.', start: { m: 'Mn', i: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, y = .76, R = .225, up = V(0, 1, 0), A = [0, 1].map(() => { const m = K.mesh(new T.SphereGeometry(.085, 36, 26), X.std(0x9a7ac8, { roughness: .25, metalness: .3 })); root.add(m); return m; }), CO = Array.from({ length: 10 }, () => { const g = X.lig('CO', .95); root.add(g); return g; }), lk = Array.from({ length: 12 }, () => { const m = K.link(X.std(0x9fb0bf), .011); root.add(m); return m; }), mm = K.link(X.std(0xf2b01e, { emissive: 0xf2a000, emissiveIntensity: .4 }), .021); root.add(mm); root.add(K.mesh(K.rbox(1.86, .62, .016, .016), X.std(0xffffff, { roughness: .9, emissive: 0xffffff, emissiveIntensity: .16 }), [0, y, -.34])); for (const x of [-.85, .85]) b.add(K.cyl(.01, .01, y, 14), M.steel(), [x, y / 2, -.36]);
      const px = i => -.64 + i * .08, ry = [.33, .17]; b.add(K.rbox(1.74, .36, .03, .01), X.std(0x8d5b30), [0, .25, .0]); const sock = new T.InstancedMesh(new T.CircleGeometry(.029, 28), new T.MeshBasicMaterial({ color: 0xf3e6cc }), 36), q = new T.Object3D(); for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) { q.position.set(px(i), ry[r], .0165); q.updateMatrix(); sock.setMatrixAt(r * 18 + i, q.matrix); } root.add(sock); const gold = LAB.balls(root, 24, .031, 0xf2b01e, .2), red = LAB.balls(root, 24, .031, 0xe0352b, .2), pair = LAB.balls(root, 2, .036, 0x2f9df0, .6), hole = [0, 1].map(r => { const m = K.mesh(new T.TorusGeometry(.037, .006, 10, 36), new T.MeshBasicMaterial({ color: 0xff3b2e }), [px(17), ry[r], .03], null, false); root.add(m); return m; }); const IN = () => !!s.P.i;
      return {
        tmax: 5, count: () => { const [, e, n] = ME[s.P.m]; return e + 2 * n + (IN() ? 1 : 0); }, clock: () => IN() ? 'together' : 'two halves', onParam(k) { if (k === 'm') { s.P.i = 0; s.P.g = ''; } }, manual() { Object.assign(s.P, { m: 'Mn', i: 0, g: '' }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.i = 0; s.P.g = ''; }, action(k, v) { s.P.i = v === 'in' ? 1 : 0; if (v === 'in') s.note([ME[s.P.m][0], '17 + 1', ME[s.P.m][4], s.P.m === 'Co' ? '2 CO' : 'none']); },
        sync() {
          const p = s.P, [, e, n, col] = ME[p.m], u = LAB.ease(LAB.glide(o, 'u', IN() ? 1 : 0, .002), 0, 1), d = .46 - (p.m === 'Mn' ? .27 : .28) * u, w = .28 + .14 * Math.sin(s.k * .5), rot = v => v.applyAxisAngle(up, w * .6), c = [-1, 1].map(sg => V(sg * d, 0, 0)); let L = 0; lk.forEach(m => { m.visible = false; });
          A.forEach((m, i) => { const q = rot(c[i].clone()); m.position.set(q.x, y + q.y, q.z); m.material.color.setHex(col); }); CO.forEach(g => { g.visible = false; });
          [-1, 1].forEach((sg, i) => DIR[p.m].forEach((v, j) => { const g = CO[i * 5 + j], dir = V(-sg * v[0] * -1, v[1], v[2]); dir.x = sg < 0 ? v[0] : -v[0]; if (i && p.m === 'Co' && j === 3) dir.y = -v[1]; dir.normalize(); const a = c[i].clone().addScaledVector(dir, R), br = p.m === 'Co' && j === 3; let out = dir.clone(); if (br) { const e1 = V(0, (i ? -1 : 1) * .2, .05); a.lerp(e1, u); out.lerp(V(0, i ? -1 : 1, .2).normalize(), u).normalize(); } rot(a); rot(out); g.visible = true; g.position.set(a.x, y + a.y, a.z); g.quaternion.setFromUnitVectors(up, out); lk[L++].put(A[i].position.toArray(), g.position.toArray()); if (br && u > .8) lk[L++].put(A[1 - i].position.toArray(), g.position.toArray()); })); if (u > .6) mm.put(A[0].position.toArray(), A[1].position.toArray()); else mm.visible = false;
          const G = [], F = []; for (let r = 0; r < 2; r++) { for (let i = 0; i < e; i++) G.push([px(i), ry[r], .035]); for (let i = 0; i < 2 * n; i++) F.push([px(e + i), ry[r], .035]); } gold.put(G); red.put(F); pair.put(u > .6 ? [0, 1].map(r => [px(17), ry[r], .04]) : []); hole.forEach(m => { m.visible = u < .6; });
        },
        read() {
          const p = s.P, [nm, e, n, , F] = ME[p.m], auto = LAB.app.mode === 'auto', I = IN(), t = e + 2 * n;
          const v = I ? ['equation rest', p.g === '' || auto ? 'Now both halves count 18' : p.g === 1 ? 'Right: each half needed just one' : 'Each half needed only one more', p.m === 'Mn' ? 'Each manganese gives one electron. The shared pair counts for both: that is the Mn–Mn bond.' : 'The cobalt atoms share a pair. Two CO move to the middle and hold on to both metals.'] : ['equation', `${t} electrons: one place is empty`, p.g === '' && !auto ? `${nm[0].toUpperCase() + nm.slice(1)}: ${e} of its own, ${2 * n} from ${n} CO. How many more does each half need?` : 'The neighbour has the same problem. Press Together!'];
          return { r: { l: t + (I ? 1 : 0) + ' of 18', r: t + (I ? 1 : 0) + ' of 18', b: I ? 'yes' : 'no', f: I ? F : '2 × ' + p.m + '(CO)' + X.sub(n) }, verdict: v, table: LAB.rec(s, ['Metal', 'Electrons', 'Formula', 'Bridges'], 'Join one') };
        },
        labels: [{ text: 'left', at: v => v.set(-.79, ry[0], .04), pr: 7, lift: 0 }, { text: 'right', at: v => v.set(-.79, ry[1], .04), pr: 7, lift: 0 }, { cls: 'cyan', text: () => IN() ? 'shared pair' : 'empty place', at: v => v.set(px(17) - .02, .43, .04), pr: 9, lift: 0 }, { cls: 'gold', text: () => IN() && s.P.m === 'Co' ? 'bridge' : '', at: v => v.set(0, y + .24, .1), pr: 8, lift: 20 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Carbonyl puzzles', place: 'stage', note: 'Each CO brings two electrons. Many carbonyls stop at 18.', explain: 'Five short tasks about metals and CO.',
  params: [{ key: 'n', type: 'range', label: 'CO', min: 0, max: 8, step: 1, dec: 0, unit: '', def: 0 }, { key: 'e', type: 'range', label: 'Electrons from CO', min: 0, max: 18, step: 1, dec: 0, unit: '', def: 0 }, { key: 'b', type: 'choice', label: 'The C–O bond gets', options: LAB.pick('stronger', 'weaker') }, { key: 'x', type: 'range', label: 'Oxidation number', min: 0, max: 4, step: 1, dec: 0, unit: '', def: 4 }, { key: 'h', type: 'choice', label: 'The shape is', options: LAB.pick('square', 'tetrahedron', 'octahedron') }],
  missions: {
    1: { n: 'Nickel wants 18', q: 'Nickel has 10 outer electrons. Each CO brings 2. How many CO does nickel need for 18 electrons?', use: ['n'], check: P => P.n === 4 || (P.n === 8 ? 'Eight electrons are missing, but each CO brings two.' : '18 − 10 = 8 electrons are missing.'), eff: '8 ÷ 2 = 4: Ni(CO)₄.' },
    2: { n: 'Iron counts', q: 'Iron sits with five CO in Fe(CO)₅. How many electrons do the five CO bring together?', use: ['e'], check: P => P.e === 10 || (P.e === 5 ? 'Each CO brings two electrons, not one.' : P.e === 18 ? 'That is all together. How many come from CO?' : 'Five times two.'), eff: '5 × 2 = 10. With 8 from iron that makes 18.' },
    3: { n: 'Giving back', q: 'The metal gives more electrons back to CO. What happens to the C–O bond?', use: ['b'], check: P => P.b === 'weaker' || 'The electrons go into a place that loosens the C–O bond.', eff: 'The metal–C bond gets stronger and the C–O bond weaker.' },
    4: { n: 'Charge zero?', q: 'CO has no charge, and Cr(CO)₆ has no charge either. What is the oxidation number of chromium?', use: ['x'], check: P => P.x === 0 || 'Nothing in this molecule has a charge. So what is left for the metal?', eff: 'Chromium has the oxidation number 0.' },
    5: { n: 'Four around nickel', q: 'Four CO sit around nickel in Ni(CO)₄. They keep as far apart as possible. Which shape do they form?', use: ['h'], check: P => P.h === 'tetrahedron' || (P.h === 'square' ? 'In a flat square they are closer together.' : 'An octahedron has six seats.'), eff: 'Ni(CO)₄ is a tetrahedron.' }
  },
  steps: ['Read the mission.', 'Count: electrons of the metal and two for each CO.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Ni(CO)₄, Fe(CO)₅, Cr(CO)₆: 18 electrons each.', 'CO gives (sigma), the metal gives back (pi).', 'Oxidation number of the metal: 0.', 'Mn₂(CO)₁₀ and Co₂(CO)₈ have a metal–metal bond.'],
  auto: [{ set: { m: 1, n: 8 }, say: 'Eight electrons are missing, but each CO brings two.' }, { set: { m: 1, n: 4 }, say: 'Four CO bring eight electrons. Correct.' }, { set: { m: 3, b: 'weaker' }, say: 'Giving back makes the C–O bond weaker.' }]
}, { 1: [['nickel has', '10', 'electrons'], ['each CO', '+2', ''], ['needed', '4 CO', 'Ni(CO)₄']], 2: [['formula', 'Fe(CO)₅', ''], ['each CO', '+2', ''], ['from CO', '10', 'electrons']], 3: [['metal', 'gives back', 'more'], ['metal–C', 'stronger', ''], ['C–O', 'weaker', '']], 4: [['CO', 'no charge', 'six of them'], ['Cr(CO)₆', 'no charge', ''], ['chromium', '0', '']], 5: [['metal', 'nickel', ''], ['partners', '4 CO', 'far apart'], ['shape', 'tetrahedron', '']] });
