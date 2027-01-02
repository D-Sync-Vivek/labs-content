/* Key terms of coordination compounds (Class 12): central ion, ligand, sphere, counter ion, hands on seats, oxidation number and five missions. */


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

/* ===== tab: who is who ===== */
/* [Co(NH3)5Cl]Cl2: choose a word and its part lights up, or name the part that glows. */
(function () {
  const K = LAB.kit, P = LAB.pick, X = LAB.c4, T = THREE, GO = '#ffd34a', WH = '#ffffff';
  const W = { ion: ['central ion', 'the metal in the middle', 'Co', 'The central ion stands in the middle. Here it is cobalt. It owns the seats.'], lig: ['ligand', 'a partner on a seat', '(NH₃)₅Cl', 'A ligand is a partner that sits on a seat: here five NH₃ and one Cl⁻.'], sph: ['sphere', 'metal + ligands', '[Co(NH₃)₅Cl]', 'The coordination sphere is the metal with all its ligands. We write it inside the bracket.'], ctr: ['counter ion', 'a free ion outside', 'Cl₂', 'A counter ion has no seat. It balances the charge of the bracket: here two Cl⁻.'] }, ALL = Object.keys(W), ORDER = ['lig', 'ctr', 'ion', 'sph', 'ctr', 'lig', 'sph', 'ion'];
  LAB.act({
    nav: 'Who is who?', title: 'Four words, one picture', live: 2, startLabel: 'Run', hold: 3.2, place: 'study', cam: { target: [0, .55, 0], dir: [.02, .06, 1], w: 1.8, wNarrow: 1.62, h: 1.14 },
    explain: 'A metal ion has seats, and partners sit on them. Choose a word and see which part lights up. Then press Test me: a part lights up, and you find its name.',
    params: [{ key: 'w', type: 'choice', label: 'Word', def: 'ion', options: P(['ion', 'central ion'], ['lig', 'ligand'], ['sph', 'sphere'], ['ctr', 'counter ion']) }, { key: 't', type: 'pad', label: 'Game', options: P(['test', 'Test me'], ['show', 'Just show']) }],
    reads: [{ k: 'w', label: 'Word', c: 'amber' }, { k: 'm', label: 'This is' }, { k: 'f', label: 'In the formula', c: 'cyan' }, { k: 'n', label: 'Named in the game', c: 'net' }], table: true,
    steps: ['Press the four words one after the other. Which part lights up?', 'Look at the formula on top: the same part turns yellow there.', 'Press Test me. Something lights up. What is its name?', 'Play until you have named all four.'],
    remember: ['Central ion: the metal in the middle.', 'Ligand: a partner that sits on a seat, like NH₃ or Cl⁻.', 'Coordination sphere: the metal and its ligands, all inside the bracket [ ].', 'Counter ion: a free ion outside the bracket. It balances the charge.'],
    auto: [{ set: { w: 'ion' }, say: 'The central ion stands in the middle: cobalt.' }, { set: { w: 'lig' }, say: 'The ligands sit on the seats: five NH₃ and one Cl⁻.' }, { set: { w: 'sph' }, say: 'Metal and ligands together: the coordination sphere.' }, { set: { w: 'ctr' }, say: 'The two free Cl⁻ outside are the counter ions.' }],
    note: 'The balls are not to scale: pink is cobalt, blue with white is NH₃, green is chloride.', start: { w: 'ion' },
    make(s, { root, b }) {
      const o = {}, named = new Set(), cx = -.14, cy = .56, k = 1.32, C = X.cplx(root, [cx, cy, .02], { k }), L = ['NH3', 'Cl', 'NH3', 'NH3', 'NH3', 'NH3'], F = [[.52, .74, .08], [-.68, .42, .08]], free = F.map(() => { const g = X.lig('Cl', k); root.add(g); return g; }); X.disc(root, b, cx, cy, .43, -.26);
      const glow = (r, op) => { const m = K.mesh(new T.SphereGeometry(r, 44, 30), new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: op, depthWrite: false }), [cx, cy, .02], null, false); m.renderOrder = 7; root.add(m); return m; }, gi = glow(.16, .5), gs = glow(.47, .33), gc = F.map(() => glow(.135, .5)), card = X.tint(root, .86, .14, [cx, 1.07, -.1]); let q = 0, test = null;
      const lit = () => test ? test.k : s.P.w || 'ion';
      return {
        tmax: 5, lit, testing: () => !!test, named: () => named.size, clock: () => named.size + ' of 4 named', onParam() { if (!test) return; if (test.ok) { test = null; return; } test.a = s.P.w; test.ok = s.P.w === test.k; if (test.ok) { named.add(test.k); s.note([W[test.k][0], W[test.k][1], W[test.k][2]]); } }, manual() { s.P.w = 'ion'; test = null; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; named.clear(); test = null; s.P.w = 'ion'; },
        action(a, v) { if (v === 'show') { test = null; s.P.w = s.P.w || 'ion'; return; } let n = ORDER[q++ % ORDER.length]; for (let i = 0; i < 8 && named.size < 4 && named.has(n); i++) n = ORDER[q++ % ORDER.length]; test = { k: n, ok: false, a: '' }; s.P.w = ''; },
        sync() {
          const w = lit(), pulse = 1 + .05 * Math.sin(s.k * 4); C.put({ shape: 'oct', L, metal: X.COB, edges: false, hot: w === 'lig' ? [0, 1, 2, 3, 4, 5] : [] }); C.G.rotation.set(.34, .55 + .2 * Math.sin(s.k * .5), 0); free.forEach((g, i) => { g.position.set(F[i][0] + .02 * Math.sin(s.k + i), F[i][1] + .025 * Math.sin(s.k * .8 + 2 * i), F[i][2]); gc[i].position.copy(g.position); gc[i].visible = w === 'ctr'; gc[i].scale.setScalar(pulse); }); gi.visible = w === 'ion'; gi.scale.setScalar(pulse); gs.visible = w === 'sph'; gs.scale.setScalar(1 + .02 * Math.sin(s.k * 3));
          const c = a => w === 'sph' && a !== 'ctr' || w === a ? GO : WH; card.put([['[', c('sph')], ['Co', c('ion')], ['(NH₃)₅Cl', c('lig')], [']', c('sph')], ['Cl₂', c('ctr')]]);
        },
        read() {
          const w = lit(), A = W[w], hide = test && !test.ok, n = named.size;
          const v = test ? test.ok ? ['equation rest', n === 4 ? 'You know all four words!' : `Right: ${A[0]}`, A[3]] : test.a ? ['equation', `No, this is not the ${W[test.a][0]}`, `The ${W[test.a][0]} is ${W[test.a][1]}. Look at the yellow part again.`] : ['equation', 'What is the yellow part called?', 'Look at the model and at the formula. Then choose the right word.'] : ['equation', A[0][0].toUpperCase() + A[0].slice(1), A[3]];
          return { r: { w: hide ? '?' : A[0], m: hide ? '?' : A[1], f: A[2], n: n + ' of 4' }, verdict: v, table: LAB.rec(s, ['Word', 'Meaning', 'Here'], 'Play the game') };
        },
        labels: [{ cls: 'gold', text: () => { const w = lit(); return test && !test.ok ? '?' : W[w][0]; }, at: v => { const w = lit(); if (w === 'ion') v.set(cx, cy + .16, .15); else if (w === 'lig') C.at(1, v), v.y += .06; else if (w === 'sph') v.set(cx + .36, cy + .33, .1); else v.copy(free[0].position), v.y += .1; }, pr: 9, lift: 12 }]
      };
    }
  });
})();

/* ===== tab: how many hands ===== */
/* Each hand takes one seat. Cobalt has six seats: 6 NH3, 3 en or 1 EDTA. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, H = { NH3: ['NH₃', 1], en: ['en', 2], ED: ['EDTA', 6] }, max = k => 6 / H[k][1], ORD = [1, 4, 0, 3, 2, 5], EN = [[0, 1], [3, 2], [4, 5]], ARM = [[0, 1], [0, 4], [0, 5], [1, 3], [1, 2]], N = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  LAB.act({
    nav: 'How many hands?', title: 'Six seats for the hands', live: 2, startLabel: 'Run', hold: 3.4, place: 'hall', cam: { target: [.02, .56, 0], dir: [.02, .06, 1], w: 1.86, wNarrow: 1.84, h: 1.16 },
    explain: 'Cobalt has six seats. Some partners hold on with one hand, others with two or even six. Each hand takes one seat! How many partners fit?',
    params: [{ key: 'k', type: 'choice', label: 'Partner', def: 'NH3', options: P(['NH3', 'NH₃'], ['en', 'en'], ['ED', 'EDTA']) }, { key: 'g', type: 'choice', label: 'My guess: so many fit', def: '', options: P([1, '1'], [3, '3'], [6, '6']) }, { key: 'w', type: 'pad', label: 'Seats', options: P(['in', 'Seat one'], ['out', 'Empty all']) }],
    reads: [{ k: 'h', label: 'Hands of one partner', c: 'amber' }, { k: 'n', label: 'Partners on cobalt' }, { k: 's', label: 'Seats taken', c: 'cyan' }, { k: 'f', label: 'Seats still empty', c: 'net' }], table: true,
    steps: ['NH₃ has one hand. Guess how many fit, then press Seat one until all seats are taken.', 'Choose en. It has two hands. How many fit now?', 'Choose EDTA. What happens after one press?', 'Compare: the number of partners changes. What stays the same?'],
    remember: ['Coordination number = number of seats taken. We count the hands, not the partners.', 'One hand: unidentate, like NH₃ and Cl⁻. Two hands: didentate, like en.', 'EDTA⁴⁻ has six hands: two N and four O atoms. It is hexadentate.', 'A partner that grips one metal ion with two or more hands makes a ring: a chelate.'],
    auto: [{ set: { k: 'NH3', n: 6 }, say: 'NH₃ has one hand. Six of them fill the six seats.' }, { set: { k: 'en', n: 1 }, say: 'en has two hands. One en takes two seats.' }, { set: { k: 'en', n: 3 }, say: 'Three en are enough: 3 × 2 = 6 seats.' }, { set: { k: 'ED', n: 1 }, say: 'EDTA has six hands. One alone fills all the seats!' }],
    note: 'en is short for ethane-1,2-diamine. The yellow rings mark the hands. The models are simplified: some H and O atoms are left out.', start: { k: 'NH3', g: '', n: 0 },
    make(s, { root, b }) {
      const o = {}, cx = -.42, cy = .58, k = 1.3, C = X.cplx(root, [cx, cy, .03], { k }), gold = X.std(0xffc62e, { emissive: 0xffa800, emissiveIntensity: .4 }), coal = X.std(0x3c464f, { roughness: .35 }), red = X.std(0xe23a3a, { roughness: .32 }), teal = X.std(0x12a5a5, { roughness: .32 }), st = X.std(0x8c9dac), ball = (r, m, p, g) => { const q = K.mesh(new T.SphereGeometry(r, 28, 20), m, p); (g || root).add(q); return q; }, rod = (p, q) => { const m = K.link(st, .011); m.put(p, q); root.add(m); }; X.disc(root, b, cx, cy, .43, -.3);
      /* the three partners on a board, yellow rings round their hands */
      const bx = .5, rows = { NH3: .86, en: .6, ED: .26 }, hand = (x, y, r = .058) => root.add(K.mesh(new T.TorusGeometry(r, .008, 10, 40), gold, [x, y, .0], null, false)); X.panel(root, b, bx, .55, .82, .9, -.12, 0xffffff); const frame = {}; for (const [q, h] of [['NH3', .2], ['en', .22], ['ED', .38]]) { const g = new T.Group(); for (const [w, hh, x, y] of [[.78, .012, 0, h / 2], [.78, .012, 0, -h / 2], [.012, h, -.39, 0], [.012, h, .39, 0]]) g.add(K.mesh(K.rbox(w, hh, .012, .004), gold, [x, y, 0], null, false)); g.position.set(bx, rows[q], -.1); root.add(g); frame[q] = g; }
      { const g = X.lig('NH3', 1.1); g.position.set(bx + .17, rows.NH3, -.02); g.rotation.z = Math.PI; root.add(g); hand(bx + .17, rows.NH3, .066); }
      { const y = rows.en, p = [[bx + .02, y - .02, -.02], [bx + .12, y + .03, -.02], [bx + .22, y + .03, -.02], [bx + .32, y - .02, -.02]]; p.forEach((q, i) => ball(i % 3 ? .038 : .05, i % 3 ? coal : teal, q)); for (let i = 0; i < 3; i++) rod(p[i], p[i + 1]); hand(p[0][0], p[0][1]); hand(p[3][0], p[3][1]); }
      { const y = rows.ED, N0 = [[bx + .05, y, -.02], [bx + .25, y, -.02]], c = [[bx + .117, y + .02, -.02], [bx + .183, y + .02, -.02]]; N0.forEach(q => ball(.042, teal, q)); c.forEach(q => ball(.028, coal, q)); rod(N0[0], c[0]); rod(c[0], c[1]); rod(c[1], N0[1]); N0.forEach((q, i) => { hand(q[0], q[1], .05); for (const u of [-1, 1]) { const d = i ? 1 : -1, a = [q[0] + d * .03, y + u * .065, -.02], e = [q[0] + d * .05, y + u * .125, -.02]; ball(.028, coal, a); ball(.042, red, e); rod(q, a); rod(a, e); hand(e[0], e[1], .05); } }); }
      /* EDTA on the seats: four O balls and five double-carbon arms */
      const ox = [2, 3, 4, 5].map(i => [i, ball(.055 * k, red, [0, 0, 0], C.G)]), arm = ARM.map(() => ({ c: [0, 1].map(() => ball(.033 * k, coal, [0, 0, 0], C.G)), l: [0, 1, 2].map(() => { const m = K.link(st, .0105 * k); C.G.add(m); return m; }) })), D = X.SHAPES.oct.map(d => new T.Vector3(...d)), NN = () => s.P.n || 0, h = () => H[s.P.k][1];
      return {
        tmax: 5, n: NN, taken: () => NN() * h(), full: () => NN() === max(s.P.k), clock: () => NN() * h() + ' of 6 seats', onParam(q) { if (q === 'k') { s.P.n = 0; s.P.g = ''; } }, manual() { Object.assign(s.P, { k: 'NH3', g: '', n: 0 }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.n = 0; s.P.g = ''; },
        action(q, v) { const c = s.P.k; if (v === 'out') { s.P.n = 0; return; } if (NN() < max(c)) { s.P.n = NN() + 1; if (NN() === max(c)) s.note([H[c][0], h() + '', NN() + '', '6']); } },
        sync() {
          const c = s.P.k, n = Math.min(NN(), max(c)), L = Array(6).fill(''), ed = c === 'ED' && n > 0; if (c === 'NH3') for (let i = 0; i < n; i++) L[ORD[i]] = 'NH3'; else if (c === 'en') for (let i = 0; i < n; i++) EN[i].forEach(q => { L[q] = 'en'; }); else if (ed) { L[0] = L[1] = 'en'; for (let i = 2; i < 6; i++) L[i] = 'O'; }
          for (let i = 0; i < 6; i++) { if (o['t' + i] !== L[i]) { o['t' + i] = L[i]; o['m' + i] = s.k; } } const far = L.map((t, i) => t ? .8 * (1 - LAB.ease(s.k - o['m' + i], 0, 1.1)) : 0); C.put({ shape: 'oct', L, metal: X.COB, edges: false, far, pairs: c === 'en' ? EN.slice(0, n) : [] }); C.G.rotation.set(.34, .55 + .25 * Math.sin(s.k * .55), 0);
          const at = i => D[i].clone().multiplyScalar(C.R * (1 + 2.2 * far[i])); ox.forEach(([i, m]) => { m.visible = ed; m.position.copy(at(i)); }); arm.forEach((a, j) => { const p = at(ARM[j][0]), e = at(ARM[j][1]), on = ed && far[0] < .5; a.c.forEach(m => { m.visible = on; }); if (!on) { a.l.forEach(m => { m.visible = false; }); return; } const m = p.clone().add(e).multiplyScalar(.5), u = m.clone().normalize(), t = e.clone().sub(p).normalize(), R = m.length() + .115 * k, x = u.clone().multiplyScalar(R).addScaledVector(t, -.048 * k), y = u.clone().multiplyScalar(R).addScaledVector(t, .048 * k); a.c[0].position.copy(x); a.c[1].position.copy(y); a.l[0].put(p.toArray(), x.toArray()); a.l[1].put(x.toArray(), y.toArray()); a.l[2].put(y.toArray(), e.toArray()); });
          for (const q in frame) frame[q].visible = q === c;
        },
        read() {
          const c = s.P.k, n = NN(), t = n * h(), m = max(c), g = s.P.g, auto = LAB.app.mode === 'auto', nm = H[c][0], hn = `${N[h()]} ${h() === 1 ? 'hand' : 'hands'}`;
          const v = t >= 6 ? ['equation rest', g === '' || auto ? `Full: ${n} × ${nm} on six seats` : g === m ? `Right guess: ${n} fit` : m > g ? `${n} fit, more than you guessed` : `Only ${n === 1 ? 'one fits' : n + ' fit'}, fewer than you guessed`, `${n} ${n === 1 ? 'partner' : 'partners'} with ${hn}${n === 1 ? '' : ' each'}: ${n} × ${h()} = 6 seats. The coordination number is 6.`] : n ? ['equation', `${t} of 6 seats are taken`, `${N[n][0].toUpperCase() + N[n].slice(1)} ${nm} with ${hn}${n === 1 ? '' : ' each'}. ${6 - t} seats are still empty. Seat one more!`] : ['equation', `${nm} holds on with ${hn}`, g === '' && !auto ? 'How many of them fit on the six seats? Make a guess, then press Seat one.' : 'Now press Seat one.'];
          return { r: { h: h() + '', n: n + '', s: t + ' of 6', f: 6 - t + '' }, verdict: v, table: LAB.rec(s, ['Partner', 'Hands', 'How many fit', 'Seats'], 'Fill the seats') };
        },
        labels: [...[['NH3', 'NH₃: 1 hand'], ['en', 'en: 2 hands'], ['ED', 'EDTA: 6 hands']].map(([q, t], i) => ({ cls: q === 'NH3' ? 'cyan' : q === 'en' ? 'net' : '', text: t, at: v => v.set(bx - .2, rows[q], -.05), pr: 8 - i, lift: 0 })), { cls: 'gold', text: () => 'cobalt: ' + NN() * h() + ' of 6 seats', at: v => v.set(cx, .1, .2), pr: 9, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: find the charge ===== */
/* metal charge + charges of the partners = charge of the bracket */
(function () {
  const K = LAB.kit, P = LAB.pick, X = LAB.c4, T = THREE, Z = { Co: ['cobalt', 'oct', ['NH3', 'Cl', 'NH3', 'NH3', 'NH3', 'NH3'], 1, 2, X.COB, '[Co(NH₃)₅Cl]²⁺', 'one Cl⁻'], Fe: ['iron', 'oct', Array(6).fill('CN'), 6, -4, 0xd07a3a, '[Fe(CN)₆]⁴⁻', 'six CN⁻'], Cu: ['copper', 'tetra', Array(4).fill('Cl'), 4, -2, 0xd17a42, '[CuCl₄]²⁻', 'four Cl⁻'], Ni: ['nickel', 'tetra', Array(4).fill('CO'), 0, 0, 0xb4ae9c, '[Ni(CO)₄]', 'no charged partner'] }, sg = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0', need = k => Z[k][4] + Z[k][3];
  LAB.act({
    nav: 'Find the charge', title: 'Red and blue blocks', live: 2, startLabel: 'Run', hold: 3.4, place: 'lab', cam: { target: [.02, .54, 0], dir: [.02, .07, 1], w: 1.9, wNarrow: 1.88, h: 1.12 },
    explain: 'The metal brings red plus blocks, charged partners bring blue minus blocks. One red and one blue cancel. Move the slider until the blocks that are left match the charge of the bracket.',
    params: [{ key: 'c', type: 'choice', label: 'Metal in the bracket', def: 'Co', options: P(['Co', 'Co'], ['Fe', 'Fe'], ['Cu', 'Cu'], ['Ni', 'Ni']) }, { key: 'q', type: 'range', label: 'Plus blocks of the metal', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }],
    reads: [{ k: 'm', label: 'Metal brings', c: 'amber' }, { k: 'p', label: 'Partners bring', c: 'cyan' }, { k: 'l', label: 'Left over' }, { k: 't', label: 'The bracket needs', c: 'net' }], table: true,
    steps: ['Cobalt: the one Cl⁻ brings one blue block. NH₃ brings nothing.', 'Move the slider until two red blocks are left over. How many does cobalt bring?', 'Iron: six CN⁻ bring six blue blocks. Four must be left over.', 'Solve copper and nickel too.'],
    remember: ['Charge of the metal = its oxidation number. We write it in Roman numbers: cobalt(III).', 'Cl⁻ and CN⁻ have the charge −1. NH₃, H₂O, CO and en have no charge.', 'Metal + partners = charge of the bracket.', 'Example: Fe + 6 × (−1) = −4, so Fe is +2.'],
    auto: [{ set: { c: 'Co', q: 3 }, say: 'Cobalt: three red, one blue. Two red are left: 2+. It fits!' }, { set: { c: 'Fe', q: 2 }, say: 'Iron: two red, six blue. Four blue are left: 4−.' }, { set: { c: 'Cu', q: 2 }, say: 'Copper: two red, four blue. Two blue are left: 2−.' }, { set: { c: 'Ni', q: 0 }, say: 'Nickel: CO has no charge, the bracket has none. Nickel is 0!' }],
    note: 'One block stands for one charge. A red and a blue block that cancel turn grey. Yellow rings mark the blocks that are left.', start: { c: 'Co', q: 0 },
    make(s, { root, b }) {
      const o = {}, won = new Set(), cx = -.52, cy = .52, C = X.cplx(root, [cx, cy, .03], { k: 1.1 }), px = i => .02 + i * .148, RED = 0xe0303f, BLU = 0x2f6fe8, GRY = 0x6f8090; X.disc(root, b, cx, cy, .37, -.28); X.panel(root, b, .39, .5, .98, .62, -.12, 0xffffff);
      const mk = (y, c, t) => Array.from({ length: 6 }, (_, i) => { const m = K.mesh(K.rbox(.128, .128, .1, .016), X.std(c, { roughness: .4, emissive: c, emissiveIntensity: .12 }), [px(i), y, -.05]); root.add(m); const w = X.words(root, t, [px(i), y, .002], .11, '#ffffff', 'center', .11); return { m, w }; }), R = mk(.66, RED, '+'), B = mk(.4, BLU, '−'), pair = Array.from({ length: 6 }, (_, i) => { const m = K.mesh(K.rbox(.03, .2, .03, .006), X.std(0x6f8090), [px(i), .53, -.075], null, false); root.add(m); return m; }), ring = Array.from({ length: 6 }, () => { const m = K.mesh(new T.TorusGeometry(.094, .0085, 10, 44), X.std(0xffc62e, { emissive: 0xffa800, emissiveIntensity: .5 }), null, null, false); root.add(m); return m; }), card = X.tint(root, .74, .14, [cx, 1.0, -.1]);
      const left = () => s.P.q - Z[s.P.c][3], fits = () => left() === Z[s.P.c][4];
      return {
        tmax: 5, left, fits, need: () => need(s.P.c), won: () => won.size, clock: () => won.size + ' of 4 solved', onParam(k) { if (k === 'c') s.P.q = s.P.c === 'Ni' ? 2 : 0; else if (fits()) { won.add(s.P.c); s.note([Z[s.P.c][6], sg(s.P.q), Z[s.P.c][3] ? '−' + Z[s.P.c][3] : '0', sg(left())]); } }, manual() { Object.assign(s.P, { c: 'Co', q: 0 }); s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; won.clear(); s.P.q = s.P.c === 'Ni' ? 2 : 0; },
        sync() {
          const z = Z[s.P.c], q = s.P.q, n = z[3], k = Math.min(q, n), ok = fits(); C.put({ shape: z[1], L: z[2], metal: z[5], edges: false }); C.G.rotation.set(z[1] === 'tetra' ? .1 : .34, .5 + .25 * Math.sin(s.k * .55), 0); R.forEach(({ m, w }, i) => { const u = LAB.glide(o, 'r' + i, i < q ? 1 : 0, .004); m.visible = w.visible = u > .03; m.scale.setScalar(Math.max(.03, u)); m.material.color.setHex(i < k ? GRY : RED); m.material.emissiveIntensity = i < k ? 0 : .12; }); B.forEach(({ m, w }, i) => { const on = i < n; m.visible = w.visible = on; m.material.color.setHex(i < k ? GRY : BLU); m.material.emissiveIntensity = i < k ? 0 : .12; }); pair.forEach((m, i) => { m.visible = i < k; }); const l = Math.abs(q - n), y = q > n ? .66 : .4; ring.forEach((m, i) => { m.visible = i < l; m.position.set(px(k + i), y, .004); }); card.put([[z[6], ok ? X.FREE : '#ffffff']]);
        },
        read() {
          const z = Z[s.P.c], l = left(), ok = fits(), Nm = z[0][0].toUpperCase() + z[0].slice(1), all = won.size === 4 && LAB.app.mode !== 'auto';
          const v = ok ? ['equation rest', all ? 'All four are solved!' : `It fits: ${z[0]} is ${sg(s.P.q)}`, `${sg(s.P.q)} from ${z[0]} and ${z[3] ? '−' + z[3] : '0'} from the partners: ${sg(l)} is left. This is the charge of the bracket.`] : ['equation', `Left over: ${sg(l)}, needed: ${sg(z[4])}`, `The partners bring ${z[3] ? '−' + z[3] : 'nothing'} (${z[7]}). ${Nm} needs ${l < z[4] ? 'more' : 'fewer'} red blocks. Move the slider.`];
          return { r: { m: sg(s.P.q), p: z[3] ? '−' + z[3] : '0', l: sg(l), t: sg(z[4]) }, verdict: v, table: LAB.rec(s, ['Bracket', 'Metal', 'Partners', 'Left over'], 'Solve one') };
        },
        labels: [{ cls: 'amber', text: () => 'metal: ' + sg(s.P.q), at: v => v.set(.72, .775, 0), pr: 8, lift: 0 }, { cls: 'cyan', text: () => 'partners: ' + (Z[s.P.c][3] ? '−' + Z[s.P.c][3] : '0'), at: v => v.set(.72, .53, 0), pr: 7, lift: 0 }, { cls: 'gold', text: () => 'left over: ' + sg(left()), at: v => v.set(.39, .245, 0), pr: 9, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Know your words', place: 'stage', note: 'Inside the bracket: metal and ligands. Outside: counter ions.', explain: 'Five short tasks. Think of seats and hands!',
  params: [{ key: 'i', type: 'choice', label: 'Counter ion', options: LAB.pick('Fe²⁺', 'K⁺', 'CN⁻') }, { key: 'n', type: 'range', label: 'Seats taken', min: 0, max: 8, step: 1, dec: 0, unit: '', def: 0 }, { key: 'c', type: 'range', label: 'Charge of iron', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'e', type: 'range', label: 'So many en', min: 0, max: 6, step: 1, dec: 0, unit: '', def: 0 }, { key: 'l', type: 'range', label: 'Ligands', min: 0, max: 8, step: 1, dec: 0, unit: '', def: 0 }],
  missions: {
    1: { n: 'Who stands outside?', q: 'The salt is K₄[Fe(CN)₆]. Which one is the counter ion?', use: ['i'], check: P => P.i === 'K⁺' || (P.i === 'CN⁻' ? 'CN⁻ sits on a seat. It is a ligand.' : 'Iron is the central ion.'), eff: 'K⁺ stands outside the bracket. It balances the charge.' },
    2: { n: 'Count the hands', q: 'In [Co(en)₃]³⁺ three en sit on cobalt, each with two hands. How many seats are taken?', use: ['n'], check: P => P.n === 6 || (P.n === 3 ? 'Three is the number of partners. Count the hands!' : 'Three partners with two hands each.'), eff: '3 × 2 = 6. The coordination number is 6.' },
    3: { n: 'Blocks for iron', q: 'The bracket [Fe(CN)₆]³⁻ has six CN⁻. What is the charge of iron?', use: ['c'], check: P => P.c === 3 || (P.c === 6 ? 'Then nothing would be left over.' : P.c === 2 ? 'Then −4 would be left over.' : 'Iron and six times −1 must give −3.'), eff: '+3 − 6 = −3. This is iron(III).' },
    4: { n: 'Four seats only', q: 'Platinum, Pt²⁺, has four seats. How many en fit, if each one uses both hands?', use: ['e'], check: P => P.e === 2 || (P.e === 4 ? 'One en takes two seats.' : 'Four seats, two hands for each en.'), eff: '4 ÷ 2 = 2: [Pt(en)₂]²⁺.' },
    5: { n: 'Count the ligands', q: 'How many ligands sit on platinum in [Pt(NH₃)₂Cl₂]?', use: ['l'], check: P => P.l === 4 || (P.l === 2 ? 'NH₃ and Cl⁻ are both ligands.' : 'Count everything in the bracket except platinum.'), eff: 'Two NH₃ and two Cl⁻: four ligands.' }
  },
  steps: ['Read the mission.', 'Look for the bracket in the formula.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Ligands have a seat. Counter ions stand outside.', 'Coordination number = seats taken = hands.', 'en has two hands, NH₃ and Cl⁻ have one.', 'Metal + partners = charge of the bracket.'],
  auto: [{ set: { m: 2, n: 3 }, say: 'Three is the number of partners. We count the hands.' }, { set: { m: 2, n: 6 }, say: 'Three partners with two hands each: six seats. Correct.' }, { set: { m: 1, i: 'K⁺' }, say: 'K⁺ stands outside the bracket: the counter ion.' }]
}, { 1: [['outside', '4 ions', 'no seat'], ['inside', 'Fe(CN)₆', ''], ['counter ion', 'K⁺', '']], 2: [['partners', '3 en', ''], ['hands of each', '2', ''], ['seats taken', '6', '']], 3: [['partners', '−6', 'six CN⁻'], ['bracket', '3−', ''], ['iron', '+3', '']], 4: [['seats', '4', 'of Pt²⁺'], ['hands', '2', 'of one en'], ['fit', '2 en', '']], 5: [['one kind', 'NH₃', ''], ['other kind', 'Cl⁻', ''], ['ligands', '4', '2 + 2']] });
