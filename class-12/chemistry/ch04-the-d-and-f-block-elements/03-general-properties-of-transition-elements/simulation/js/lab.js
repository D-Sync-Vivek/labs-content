/* General properties of transition elements (Class 12): colours of ions, magnetic moments, a ladder of oxidation states and five missions. */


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

/* ===== data and small parts ===== */
(function () {
  const K = LAB.kit, T = THREE, X = LAB.c4;
  /* Painted text on a clear sheet */
  X.text = (root, t, w, h, pos, c = '#ffffff') => { const m = K.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(Math.round(360 * w / h > 900 ? 900 : 100 * w / h), 100, (g, W, H) => { g.fillStyle = c; g.textAlign = 'center'; g.font = `800 ${Math.min(H * .86, W * 1.7 / Math.max(1, t.length))}px system-ui,sans-serif`; g.fillText(t, W / 2, H * .8); }) }), pos, null, false); m.renderOrder = 7; root.add(m); return m; };
  X.solid = (c, k) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .45, metalness: 0, envMapIntensity: .35, emissive: c, emissiveIntensity: .16 }, k));
  X.ion = (e, q) => e + (q > 1 ? LAB.sup(q) : '') + '⁺';
  /* d electrons of a free ion: 4s is empty */
  X.dOf = (e, q) => LAB.zOf(e) - 18 - q; X.unp = d => d > 5 ? 10 - d : d; X.mu = n => Math.sqrt(n * (n + 2));
})();

/* ===== tab: colours of ions ===== */
/* Colours of the ions in water from NCERT Table 4.8. The colour taken from white light is the one on the other side of the colour wheel (model). */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4, P = LAB.pick, RB = [['red', 0xe8202c], ['orange', 0xff8a1a], ['yellow', 0xf7d21e], ['green', 0x1fae4a], ['blue-green', 0x12b5b0], ['blue', 0x2462ec], ['violet', 0x8a35d8]];
  /* element, charge, colour word, hex, strength, place of the colour that is taken */
  const L = [['Sc', 3, 'colourless', 0xdcefff, .2, -1], ['Ti', 3, 'purple', 0x9a2fc8, .9, 4], ['V', 3, 'green', 0x179a48, .9, 0], ['V', 2, 'violet', 0x7138cc, .9, 2], ['Cr', 3, 'violet', 0x6a48b8, .9, 2], ['Cr', 2, 'blue', 0x2f5fe8, .9, 1], ['Mn', 2, 'pink', 0xf59ac0, .62, 4], ['Fe', 3, 'yellow', 0xf0b010, .88, 6], ['Fe', 2, 'green', 0x6fcb6a, .72, 0], ['Co', 2, 'pink', 0xe8408a, .88, 4], ['Ni', 2, 'green', 0x12a84c, .92, 0], ['Cu', 2, 'blue', 0x0f74f0, .92, 1], ['Zn', 2, 'colourless', 0xdcefff, .2, -1]], name = i => X.ion(L[i][0], L[i][1]), d = i => X.dOf(L[i][0], L[i][1]), place = i => i < 6 ? [(i - 2.5) * .255, .46, -.14] : [(i - 9) * .255, .12, .13];
  LAB.act({
    nav: 'Colours of ions', title: 'Coloured or not?', live: 2, startLabel: 'Run', hold: 3, place: 'lab', cam: { target: [0, .42, 0], dir: [.02, .1, 1], w: 1.84, wNarrow: 1.82, h: 1.16 },
    explain: 'Thirteen ions in water hide under lids, in the order of their d electrons. Look at the five boxes first: has this ion a colour? Say your guess, and the lid goes up.',
    params: [{ key: 'i', type: 'range', label: 'Ion', min: 1, max: 13, step: 1, dec: 0, unit: '', def: 1, fmt: v => name(Math.round(v) - 1) }, { key: 'w', type: 'pad', label: 'My guess', options: P(['yes', 'Coloured'], ['no', 'No colour']) }],
    reads: [{ k: 'i', label: 'Ion' }, { k: 'd', label: '3d subshell', c: 'amber' }, { k: 't', label: 'Taken from the light', c: 'net' }, { k: 'c', label: 'Colour in water', c: 'cyan' }], table: true,
    steps: ['Start with Sc³⁺. It has no d electron at all. Coloured or not?', 'Open all thirteen lids. How many of your guesses are right?', 'Which ions are colourless? Compare their boxes.', 'V³⁺ and V²⁺ are the same metal. Do they have the same colour?'],
    remember: ['Ions with 1 to 9 d electrons are usually coloured in water.', 'd⁰ and d¹⁰ are colourless: Sc³⁺, Ti⁴⁺, Cu⁺, Zn²⁺.', 'A d electron jumps to a higher d orbital and takes one part of the white light.', 'We see the rest of the light: the complementary colour.'],
    auto: [{ set: { i: 1 }, say: 'Sc³⁺ has no d electron. Nothing can jump: no colour.' }, { set: { i: 2 }, say: 'Ti³⁺ has one. It takes blue-green light, and we see purple.' }, { set: { i: 12 }, say: 'Cu²⁺ takes orange light. The rest looks blue.' }, { set: { i: 13 }, say: 'Zn²⁺: all d places are full. No jump, no colour.' }],
    note: 'Colours of ions surrounded by water, as in the NCERT book. The part of the light that is taken is a simple model: the other side of the colour wheel.', start: { i: 1 },
    make(s, { root, b }) {
      const o = {}, A = {}, open = {}; let right = 0, last = '';
      b.add(K.rbox(1.84, .12, .3, .012), M.shell(0xe8eef4), [0, .06, .13]).add(K.rbox(1.62, .46, .26, .012), M.shell(0xcfdae6), [0, .23, -.15]);
      const G = L.map((q, i) => { const p = place(i), pot = LAB.pot(root, LAB.SHAPE.beaker(.095, .2), p, { op: .1, tint: true }), lid = new T.Group(), m = X.solid(0x6b35b8), tag = LAB.card(root, .2, .085, 300); lid.add(K.mesh(K.cyl(.112, .116, .215, 40), m, [0, .108, 0]), K.mesh(new T.SphereGeometry(.02, 20, 14), M.brass(), [0, .23, 0])); X.text(lid, '?', .13, .13, [0, .115, .119]); root.add(lid); tag.position.set(p[0], i < 6 ? .395 : .06, i < 6 ? -.008 : .292); return { p, pot, lid, tag }; });
      const ring = K.mesh(new T.TorusGeometry(.116, .007, 10, 70).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffc81e }), null, null, false); root.add(ring);
      b.add(K.rbox(.62, .15, .02, .008), M.shell(0x17324e), [-.56, .87, -.18]).add(K.rbox(1.06, .15, .02, .008), M.shell(0x17324e), [.36, .87, -.18]); for (const x of [-.56, .36]) b.add(K.cyl(.009, .009, .5, 12), M.steel(), [x, .62, -.24]); const rk = LAB.rack(root, b, -.715, -.155, [['3d', 5]], { box: .09, y: { '3d': .87 }, x: { '3d': 0 } }), bricks = RB.map((q, i) => { const m = K.mesh(K.rbox(.128, .1, .05, .01), X.solid(q[1], { emissiveIntensity: .45 })); root.add(m); return m; });
      const cur = () => Math.round(s.P.i) - 1;
      return {
        tmax: 6, L, dOf: d, right: () => right, opened: () => Object.keys(open).length, clock: () => Object.keys(open).length + ' of 13 open', onParam() { last = ''; }, clear() { s.rows.length = 0; for (const k in open) delete open[k]; right = 0; last = ''; },
        action(k, v) { const i = cur(); if (open[i]) { last = 'twice'; return; } const col = L[i][5] >= 0, r = (v === 'yes') === col; open[i] = 1; s.fl = s.k; if (r) right++; last = r ? 'ok' : 'no'; s.note([name(i), '3d' + LAB.sup(d(i)), v === 'yes' ? 'coloured' : 'no colour', L[i][2]]); },
        sync() {
          const i = cur(), auto = LAB.app.mode === 'auto', on = auto || open[i]; G.forEach((g, k) => { const u = LAB.glide(A, k, auto || open[k] ? 1 : 0, .004); g.lid.visible = u < .97; g.lid.position.set(g.p[0], g.p[1] + .16 * u, g.p[2]); g.lid.scale.setScalar(Math.max(.02, 1 - u * u)); g.pot.put(.84, L[k][3], Math.min(1, L[k][4] * 1.08)); g.tag.put('', name(k), '', k === i ? 0xb86a00 : u > .5 ? 0x1f5a8a : 0x4a3a78); });
          const g = G[i]; ring.position.set(g.p[0], g.p[1] + .008, g.p[2]); rk.put({ '3d': LAB.hund(d(i), 5) }, d(i) > 0 && d(i) < 10 ? '3d' : ''); const t = on ? L[i][5] : -1; bricks.forEach((m, k) => { const u = LAB.glide(o, 'b' + k, k === t ? 1 : 0, .003), x = -.072 + k * .144; m.position.set(x + (g.p[0] - x) * u, .87 + (g.p[1] + .1 - .87) * u + .1 * Math.sin(Math.PI * u), -.14 + (g.p[2] + .14 + .0) * u * (1 - u) * 2 + (g.p[2] + .14) * u); m.scale.setScalar(Math.max(.01, 1 - u)); m.visible = u < .985; });
        },
        read() {
          const i = cur(), n = d(i), on = LAB.app.mode === 'auto' || open[i], q = L[i], t = q[5] >= 0 ? RB[q[5]][0] : 'nothing', all = Object.keys(open).length === 13;
          const why = q[5] < 0 ? n ? 'All ten d places are taken. No electron can jump, so no light is taken.' : 'There is no d electron that could jump, so no light is taken.' : q[0] === 'Mn' ? `Five d electrons, one in each box. Such a jump is rare, so the pink is very pale.` : `A d electron jumps and takes ${t} light. The rest looks ${q[2]}.`;
          return { r: { i: name(i) + ', 3d' + LAB.sup(n), d: n === 0 ? 'empty' : n === 10 ? 'full' : 'partly filled', t: on ? t : '?', c: on ? q[2] : '?' }, verdict: all && last ? ['equation rest', `All open: ${right} of 13 right`, `${last === 'ok' ? 'Right. ' : ''}${why}`] : on ? ['equation' + (last === 'no' ? '' : ' rest'), last === 'ok' ? `Right: ${name(i)} is ${q[2]}` : last === 'no' ? `Not quite: ${name(i)} is ${q[2]}` : `${name(i)} is ${q[2]}`, why] : ['equation', `${name(i)}: coloured or not?`, `It has ${n} d electron${n === 1 ? '' : 's'}. Could one of them jump into a free place? Say your guess.`], table: LAB.rec(s, ['Ion', '3d', 'My guess', 'Really'], 'Guess one') };
        },
        labels: [{ cls: 'gold', text: () => { const i = cur(); return LAB.app.mode === 'auto' || open[i] ? L[i][2] : ''; }, at: v => { const p = G[cur()].p; v.set(p[0], p[1] + .2, p[2]); }, pr: 8, lift: 14 }, { text: '3d electrons', at: v => v.set(-.42, .95, -.17), pr: 3, lift: 16 }, { text: 'White light', at: v => v.set(.36, .95, -.17), pr: 3, lift: 16 }]
      };
    }
  });
})();

/* ===== tab: weigh the magnetism ===== */
/* Spin-only moment √(n(n + 2)) and measured values from NCERT Table 4.7. The pull is proportional to n(n + 2); its size in mg is a model. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4, P = LAB.pick, L = [['Sc', 3, 0, '0'], ['Ti', 3, 1.75, '1.75'], ['Ti', 2, 2.76, '2.76'], ['V', 2, 3.86, '3.86'], ['Cr', 2, 4.8, '4.80'], ['Mn', 2, 5.96, '5.96'], ['Fe', 2, 5.4, '5.3 to 5.5'], ['Co', 2, 4.8, '4.4 to 5.2'], ['Ni', 2, 3.15, '2.9 to 3.4'], ['Cu', 2, 2, '1.8 to 2.2'], ['Zn', 2, 0, 'no value']], COL = [0x8795a5, 0x3b7cf0, 0x14aab0, 0x2fae50, 0xf09a12, 0xe23030], name = i => X.ion(L[i][0], L[i][1]), d = i => X.dOf(L[i][0], L[i][1]), n = i => X.unp(d(i)), H = .125, HUNT = [5, 6, 2, 7, 9, 3, 8, 4];
  LAB.act({
    nav: 'Weigh magnetism', title: 'Count electrons with a magnet', live: 2, startLabel: 'Run', hold: 3, place: 'study', cam: { target: [0, .46, 0], dir: [.03, .1, 1], w: 1.98, wNarrow: 1.96, h: 1.06 },
    explain: 'Unpaired electrons are tiny magnets. A magnet pulls a salt down, and the balance feels it. Predict the number of unpaired electrons, weigh, and build the mountain. Then find ion X.',
    params: [{ key: 'i', type: 'range', label: 'Ion', min: 1, max: 11, step: 1, dec: 0, unit: '', def: 1, fmt: v => name(Math.round(v) - 1) }, { key: 'n', type: 'choice', label: 'Unpaired electrons', def: '', options: P(0, 1, 2, 3, 4, 5) }, { key: 'w', type: 'pad', label: 'Balance', options: P(['go', 'Weigh'], ['mys', 'Unknown X']) }],
    reads: [{ k: 'd', label: '3d electrons', c: 'amber' }, { k: 'm', label: 'Extra weight' }, { k: 'c', label: 'Calculated moment', c: 'net' }, { k: 'o', label: 'Measured moment', c: 'cyan' }], table: true,
    steps: ['Mn²⁺ has 3d⁵. Put one electron in each box first. How many are unpaired?', 'Weigh all eleven ions. Where is the top of the mountain?', 'Cr²⁺ and Fe²⁺ have the same number. Why?', 'Press Unknown X. Move to the ion you suspect and press Weigh.'],
    remember: ['Unpaired electrons make an ion paramagnetic: a magnet attracts it.', 'Spin-only moment: μ = √(n(n + 2)) BM, where n is the number of unpaired electrons.', 'n = 1, 2, 3, 4, 5 gives 1.73, 2.83, 3.87, 4.90, 5.92 BM.', 'All electrons paired: diamagnetic, very weakly pushed away.'],
    auto: [{ set: { i: 1 }, say: 'Sc³⁺ has no unpaired electron. The magnet does not pull it.' }, { set: { i: 6 }, say: 'Mn²⁺ has five unpaired electrons. This is the strongest pull.' }, { set: { i: 10 }, say: 'Cu²⁺ has 3d⁹: only one electron has no partner.' }, { set: { i: 11 }, say: 'Zn²⁺: ten electrons, five pairs, no pull.' }],
    note: 'Extra weight in mg is a model value. Gold balls: measured moments from the NCERT book (middle of the range). Fe²⁺, Co²⁺ and Ni²⁺ lie above the formula.', start: { i: 1, n: '' },
    make(s, { root, b }) {
      const o = {}, A = {}, done = {}; let res = '', mys = -1, k = 0, found = 0, guess = 0, hang = -1; const x0 = -.3, dx = .116, Y0 = .12, mx = -.72;
      /* magnet and frame */
      const red = X.solid(0xd82436), blue = X.solid(0x2456d8), iron = M.metal(0x6d7a88, .4); b.add(K.rbox(.5, .07, .24, .012), iron, [mx, .035, 0]); for (const q of [-1, 1]) b.add(K.rbox(.07, .26, .18, .012), iron, [mx + q * .215, .17, 0]); root.add(K.mesh(K.rbox(.12, .16, .16, .014), red, [mx - .125, .22, 0]), K.mesh(K.rbox(.12, .16, .16, .014), blue, [mx + .125, .22, 0])); X.text(root, 'N', .1, .1, [mx - .125, .22, .082]); X.text(root, 'S', .1, .1, [mx + .125, .22, .082]);
      b.add(K.cyl(.011, .013, .93, 18), M.steel(), [mx - .2, .465, -.14]).add(K.rbox(.3, .024, .03, .006), M.steel(), [mx - .07, .92, -.14]).add(K.rbox(.03, .024, .16, .006), M.steel(), [mx, .92, -.07]); const lcd = LAB.lcd(root, [mx, .034, .134], .36, .07);
      const spring = K.mesh(new T.BufferGeometry(), M.metal(0xc8d2dc, .3)), tube = new T.Group(), salt = X.solid(0xffffff), tg = LAB.card(root, .13, .07, 240); tube.add(K.mesh(K.cyl(.0025, .0025, .16, 8), M.black(), [0, .2, 0]), K.mesh(K.cyl(.026, .026, .2, 30), salt, [0, 0, 0]), K.mesh(K.cyl(.029, .029, .03, 30), M.brass(), [0, .11, 0])); root.add(spring, tube); let sk = '';
      const arrow = K.mesh(K.lathe([[0, 0], [.03, .05], [.012, .05], [.012, .12], [0, .12]], 30), X.solid(0xffc21a, { emissiveIntensity: .5 })); root.add(arrow);
      /* mountain */
      b.add(K.rbox(dx * 11 + .06, .12, .24, .012), M.shell(0xf3ead8), [x0 + 5 * dx, .06, 0]).add(K.rbox(dx * 11 + .06, .84, .02, .008), X.solid(0x21425f, { emissiveIntensity: 0 }), [x0 + 5 * dx, .54, -.1]); for (let q = 1; q <= 6; q++) { b.add(K.box(dx * 11 + .02, .003, .003), X.solid(0x6f93b0), [x0 + 5 * dx, Y0 + q * H, -.088], [0, 0, 0], [1, 1, 1], true); X.text(root, String(q), .05, .05, [x0 - dx * .5 - .055, Y0 + q * H, -.06], '#173048'); }
      const C = L.map((q, i) => { const x = x0 + i * dx, m = K.mesh(K.rbox(.086, 1, .09, .008), X.solid(COL[n(i)])), t = X.text(root, X.mu(n(i)).toFixed(2), .1, .04, [x, 0, .05]), ball = K.mesh(new T.SphereGeometry(.018, 24, 16), X.solid(0xffc21a, { emissiveIntensity: .5 })), tag = LAB.card(root, .104, .075, 220); tag.position.set(x, .058, .128); root.add(m, ball); return { x, m, t, ball, tag }; }), cur = () => Math.round(s.P.i) - 1;
      return {
        tmax: 6, L, n, mu: i => X.mu(n(i)), mystery: () => mys, found: () => found, count: () => Object.keys(done).length, right: () => guess, clock: () => Object.keys(done).length + ' of 11 weighed', onParam(q) { if (q === 'i') { s.P.n = ''; if (mys < 0) hang = -1; } if (q === 'i' || q === 'n') res = res === 'x' || mys >= 0 ? 'x' : ''; }, clear() { s.rows.length = 0; for (const q in done) delete done[q]; res = ''; mys = hang = -1; found = guess = k = 0; },
        action(q, v) {
          const i = cur(); if (v === 'mys') { mys = HUNT[k++ % HUNT.length]; if (mys === i) mys = HUNT[k++ % HUNT.length]; res = 'x'; hang = mys; return; }
          if (mys >= 0) { done[i] = 1; if (i === mys) { found++; res = 'found'; mys = -1; hang = i; s.note(['X = ' + name(i), n(i) + '', X.mu(n(i)).toFixed(2), 'found']); } else res = 'nox'; return; }
          if (s.P.n === '') { res = 'ask'; return; } const r = s.P.n === n(i); res = r ? 'ok' : 'no'; if (r && !done[i]) guess++; done[i] = 1; hang = i; s.note([name(i), n(i) + '', X.mu(n(i)).toFixed(2), s.P.n + (r ? ', right' : ', wrong')]);
        },
        sync() {
          const i = cur(), auto = LAB.app.mode === 'auto', h = auto ? i : hang, N = h < 0 ? 0 : n(h), pull = N * (N + 2), dy = LAB.glide(o, 'y', pull / 35 * .13, .0005), y = .31 - dy; tube.position.set(mx, y, 0); const top = y + .28, key = top.toFixed(3); if (key !== sk) { sk = key; const len = .905 - top, pts = Array.from({ length: 121 }, (_, q) => new T.Vector3(.022 * Math.cos(q / 120 * 2 * Math.PI * 9), top + len * q / 120, .022 * Math.sin(q / 120 * 2 * Math.PI * 9))); spring.geometry.dispose(); spring.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 240, .0036, 6); spring.position.x = mx; }
          const c = mys >= 0 ? 0x7a3ac8 : COL[n(i)]; salt.color.setHex(c); salt.emissive.setHex(c); tg.position.set(mx, y - .02, .1); tg.put('', mys >= 0 ? 'X' : name(i), '', mys >= 0 ? 0x5b2a86 : 0x17324e); arrow.visible = pull > 0; arrow.scale.setScalar(.5 + .8 * pull / 35); arrow.position.set(mx + .32, .2 - .06 * pull / 35, .1); lcd.put(h < 0 ? 'ready' : '+ ' + pull + ' mg');
          C.forEach((q, j) => { const u = LAB.glide(A, j, done[j] || auto && j <= Math.max(i, 5) ? 1 : 0, .004), hh = Math.max(.008, X.mu(n(j)) * H * u); q.m.scale.y = hh; q.m.position.set(q.x, Y0 + hh / 2, 0); q.t.visible = q.ball.visible = u > .9; q.t.position.set(q.x, hh > .12 ? Y0 + hh - .062 : Y0 + hh + .03, .05); q.ball.visible = u > .9 && j < 10; q.ball.position.set(q.x, Y0 + L[j][2] * H, .078); q.tag.put('', name(j), '', j === i ? 0xb86a00 : 0x2c4a66); });
        },
        read() {
          const i = cur(), auto = LAB.app.mode === 'auto', on = auto || done[i] && mys < 0, N = n(i), m = X.mu(N), D = d(i), pull = v => v * (v + 2);
          const v = res === 'x' ? mys < 0 ? ['equation', 'Press Unknown X', 'Then find out which ion it is.'] : ['equation', `X: ${LAB.num(X.mu(n(mys)), 2)} BM, d electrons: ${d(mys) > 5 ? 'over 5' : 'up to 5'}`, `It pulls with ${pull(n(mys))} mg. First find n from n(n + 2) = ${pull(n(mys))}. Then move to the ion and press Weigh.`] : res === 'nox' ? ['equation', `${name(i)} is not X`, N === n(mys) ? 'The number of unpaired electrons fits. But look at the d electrons: up to 5 or over 5?' : `${name(i)} has ${N} unpaired. X pulls with ${pull(n(mys))} mg = n(n + 2).`] : res === 'found' ? ['equation rest', `Found: X is ${name(i)}`, `${D} d electrons, ${N} unpaired, ${LAB.num(m, 2)} BM. Press Unknown X for the next one.`] : res === 'ask' ? ['equation', 'First say how many', 'How many electrons are alone in their box? Choose 0 to 5, then weigh.'] : res === 'no' ? ['equation', `Not ${s.P.n}: it has ${N} unpaired`, D > 5 ? `${D} d electrons: five boxes get one each, then ${D - 5} find a partner.` : `${D} d electrons and five boxes: each electron gets its own box.`] : on ? ['equation rest', N ? `${name(i)}: ${N} unpaired, ${LAB.num(m, 2)} BM` : `${name(i)}: no unpaired electron`, N ? `√(${N} × ${N + 2}) = √${pull(N)} = ${LAB.num(m, 2)}. ${i > 5 && i < 9 ? 'The measured value is a little higher, because the motion round the nucleus also counts.' : 'The measured value fits well.'}` : 'All electrons are paired, or there is none. The magnet does not pull it: it is diamagnetic.'] : ['equation', `${name(i)} has ${D} d electrons`, 'Fill the five boxes, one electron each first. How many stay unpaired?'];
          return { r: { d: '3d' + LAB.sup(D), m: on ? '+' + pull(N) + ' mg' : mys >= 0 ? 'X: +' + pull(n(mys)) + ' mg' : '?', c: on ? LAB.num(m, 2) + ' BM' : '?', o: on ? L[i][3] + (i < 10 ? ' BM' : '') : '?' }, verdict: v, table: LAB.rec(s, ['Ion', 'Unpaired', 'BM', 'My guess'], 'Weigh one') };
        },
        labels: [{ cls: 'gold', text: 'gold: measured', at: v => v.set(x0 + 9 * dx, .9, 0), pr: 3, lift: 0 }, { cls: 'net', text: 'moment in BM', at: v => v.set(x0 + 1.2 * dx, .9, 0), pr: 3, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: ladder of charges ===== */
/* Oxidation states of the first row from NCERT Table 4.3 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4, P = LAB.pick, L = [['Sc', { 3: 'Sc₂O₃' }], ['Ti', { 2: 'TiO', 3: 'TiCl₃', 4: 'TiO₂' }], ['V', { 2: 'VCl₂', 3: 'V₂O₃', 4: 'VO₂', 5: 'V₂O₅' }], ['Cr', { 2: 'CrCl₂', 3: 'Cr₂O₃', 4: 'CrO₂', 5: 'CrF₅', 6: 'K₂Cr₂O₇' }], ['Mn', { 2: 'MnSO₄', 3: 'Mn₂O₃', 4: 'MnO₂', 5: 'K₃MnO₄', 6: 'K₂MnO₄', 7: 'KMnO₄' }], ['Fe', { 2: 'FeSO₄', 3: 'Fe₂O₃', 4: 'SrFeO₃', 6: 'K₂FeO₄' }], ['Co', { 2: 'CoCl₂', 3: 'CoF₃', 4: 'CoO₂' }], ['Ni', { 2: 'NiSO₄', 3: 'NiO(OH)', 4: 'K₂NiF₆' }], ['Cu', { 1: 'Cu₂O', 2: 'CuSO₄' }], ['Zn', { 2: 'ZnO' }]], COL = [0, 0x6c7f93, 0x2f74ea, 0x12a6ae, 0x2faa4a, 0xe8b010, 0xf07818, 0xdc2436], top = i => Math.max(...Object.keys(L[i][1]).map(Number)), sd = i => { const o = LAB.fill(21 + i); return [o['4s'] || 0, o['3d'] || 0]; };
  LAB.act({
    nav: 'Ladder of charges', title: 'Who climbs highest?', live: 2, startLabel: 'Run', hold: 3, place: 'hall', cam: { target: [-.03, .47, 0], dir: [.05, .1, 1], w: 1.92, wNarrow: 1.92, h: 1.1 },
    explain: 'Transition metals can take many oxidation states. Look at the 4s and 3d electrons of the atom: how high can the metal climb? Set the charge and check. If you are right, its tower rises.',
    params: [{ key: 'e', type: 'range', label: 'Metal', min: 1, max: 10, step: 1, dec: 0, unit: '', def: 1, fmt: v => L[Math.round(v) - 1][0] }, { key: 'o', type: 'range', label: 'Charge', min: 1, max: 7, step: 1, dec: 0, unit: '', def: 1, fmt: v => '+' + Math.round(v) }, { key: 'w', type: 'pad', label: 'My answer', options: P(['go', 'This is the top']) }],
    reads: [{ k: 'e', label: 'Metal' }, { k: 's', label: '4s and 3d electrons', c: 'amber' }, { k: 'h', label: 'Highest charge', c: 'net' }, { k: 'x', label: 'Example', c: 'cyan' }], table: true,
    steps: ['Scandium: 4s² 3d¹. Add the electrons. Is this its highest charge?', 'Build Ti, V, Cr and Mn in the same way. What is the rule?', 'Now iron: does the rule still work? What about copper and zinc?', 'Tower open? Move the charge slider to see an example for each step.'],
    remember: ['Up to manganese: highest oxidation state = number of 4s and 3d electrons.', 'Manganese has the most: every state from +2 to +7.', 'After manganese the d electrons form pairs, and the high states become unstable.', 'The states of one metal often differ by 1. Oxygen and fluorine bring out the highest ones.'],
    auto: [{ set: { e: 3, o: 5 }, say: 'Vanadium: 2 + 3 electrons. Its top is +5, as in V₂O₅.' }, { set: { e: 5, o: 7 }, say: 'Manganese: 2 + 5 electrons. +7 in KMnO₄ is the peak.' }, { set: { e: 6, o: 6 }, say: 'Iron does not reach +8. Its top is +6, and +2 and +3 are usual.' }, { set: { e: 10, o: 2 }, say: 'Zinc gives only its two 4s electrons: always +2.' }],
    note: 'States from Table 4.3 of the NCERT book. Some are rare, such as Fe(+4), Fe(+6), Co(+4) and Ni(+4).', start: { e: 1, o: 1 },
    make(s, { root, b }) {
      const o = {}, A = {}, done = {}; let res = '', tries = 0; const x0 = -.72, dx = .166, Y = q => .15 + (q - .5) * .112, cur = () => Math.round(s.P.e) - 1, q0 = () => Math.round(s.P.o);
      b.add(K.rbox(dx * 10 + .16, .13, .3, .014), M.shell(0xf2ece0), [x0 + 4.5 * dx - .03, .065, 0]); for (let q = 1; q <= 7; q++) { const c = LAB.card(root, .09, .075, 200); c.position.set(x0 - .165, Y(q), -.06); c.put('', '+' + q, '', COL[q]); b.add(K.box(dx * 10 - .02, .003, .003), X.solid(0xffffff), [x0 + 4.5 * dx, Y(q) - .056, -.09], [0, 0, 0], [1, 1, 1], true); }
      const tx = {}, W = L.map(([e, S], i) => { const x = x0 + i * dx, tag = LAB.card(root, .145, .095, 260), cov = K.mesh(K.rbox(.138, .36, .12, .012), X.solid(0x6b35b8), [x, .31, 0]), ask = X.text(root, '?', .14, .14, [x, .32, .0625]); tag.position.set(x, .066, .158); root.add(cov); const cu = Object.keys(S).map(Number).map(q => { const m = K.mesh(K.rbox(.138, .1, .12, .012), X.solid(COL[q])); m.add(X.text(new T.Group(), '+' + q, .1, .075, [0, 0, .0625])); root.add(m); return { q, m }; }); return { x, tag, cov, ask, cu }; });
      const card = LAB.card(root, .62, .17, 800), rk = LAB.rack(root, b, .42, -.1, [['3d', 5], ['4s', 1]], { box: .082, y: { '3d': .74, '4s': .645 }, x: { '3d': 0, '4s': 0 } }); card.position.set(.56, .89, -.1); b.add(K.rbox(.62, .22, .012, .006), M.shell(0x17324e), [.56, .69, -.125]);
      const gap = K.mesh(K.cyl(.012, .012, .12, 16), M.steel(), [x0 + 5 * dx, Y(5), 0]); root.add(gap); const hand = K.mesh(new T.ConeGeometry(.03, .06, 30).rotateZ(-Math.PI / 2), X.solid(0xffc21a, { emissiveIntensity: .5 })); root.add(hand);
      return {
        tmax: 6, L, top, sd, solved: () => Object.keys(done).length, clock: () => Object.keys(done).length + ' of 10 towers', onParam(k) { res = ''; if (k === 'e') tries = 0; }, clear() { s.rows.length = 0; for (const k in done) delete done[k]; res = ''; tries = 0; },
        action() { const i = cur(), q = q0(); if (done[i]) { res = 'done'; return; } tries++; if (q === top(i)) { done[i] = 1; res = 'ok'; s.note([LAB.FULL[21 + i], sd(i).join(' + '), '+' + q, tries + '']); } else res = q < top(i) ? 'low' : 'high'; },
        sync() {
          const i = cur(), auto = LAB.app.mode === 'auto'; W.forEach((w, k) => { const u = LAB.glide(A, k, done[k] || auto ? 1 : 0, .004); w.cov.visible = u < .6; w.cov.scale.y = Math.max(.02, 1 - u / .6); w.cov.position.y = .13 + .18 * w.cov.scale.y; w.ask.visible = u < .08; w.cu.forEach(({ q, m }, j) => { const v = K.clamp(u * 1.6 - j * .1, 0, 1); m.visible = v > .02; m.position.set(w.x, .17 + (Y(q) - .17) * v, 0); m.scale.setScalar(.3 + .7 * v + (k === i && q === q0() ? .1 : 0)); }); w.tag.put('', L[k][0], '', k === i ? 0xb86a00 : u > .5 ? 0x1f6a48 : 0x4a3a78); });
          gap.visible = A[5] > .97; const e = sd(i); rk.put({ '3d': LAB.hund(e[1], 5), '4s': LAB.hund(e[0], 1) }, '3d'); card.put(LAB.FULL[21 + i], done[i] || auto ? L[i][1][q0()] || 'nothing at +' + q0() : '4s' + LAB.sup(e[0]) + '  3d' + LAB.sup(e[1]), done[i] || auto ? 'oxidation state +' + q0() : 'highest charge?', done[i] || auto ? 0x1f5a8a : 0x5b2a86); hand.position.set(W[i].x - .098, LAB.glide(o, 'h', Y(q0()), .001), .03);
        },
        read() {
          const i = cur(), on = done[i] || LAB.app.mode === 'auto', [a, c] = sd(i), nm = LAB.FULL[21 + i], low = nm.toLowerCase(), q = q0(), all = Object.keys(done).length === 10, ex = L[i][1][q], sum = a + c;
          const v = all && res === 'ok' ? ['equation rest', 'All ten towers stand!', 'The towers climb to manganese, +7, and then fall again. In the middle there are many unpaired d electrons to share.'] : res === 'ok' ? ['equation rest', `Right: ${low} reaches +${q}`, i < 5 ? `${a} + ${c} = ${sum}: all its 4s and 3d electrons take part, as in ${ex}.` : `Not +${sum}. After manganese the paired d electrons are held too firmly. Example: ${ex}.`] : res === 'low' ? ['equation', 'It can climb higher', i < 5 ? `Count all its 4s and 3d electrons: ${a} + ${c}.` : 'This charge is too low for the top. Try one step more.'] : res === 'high' ? ['equation', 'Too high', i < 5 ? `It has only ${a} + ${c} electrons outside the argon core.` : `It has ${a} + ${c} electrons, but pairs of d electrons are hard to use. Go lower.`] : on ? ex ? ['equation rest', `${nm} at +${q}: ${ex}`, q === top(i) ? 'This is the top of its tower.' : `Its tower has ${Object.keys(L[i][1]).length} steps. The highest one is +${top(i)}.`] : ['equation', `No common ${low} compound at +${q}`, `Its tower shows: ${Object.keys(L[i][1]).map(z => '+' + z).join(', ')}.`] : ['equation', `How high can ${low} climb?`, `It has 4s${LAB.sup(a)} and 3d${LAB.sup(c)} outside the argon core. Set the charge, then press This is the top.`];
          return { r: { e: nm, s: a + ' + ' + c + ' = ' + sum, h: on ? '+' + top(i) : '?', x: on ? ex || 'none at +' + q : '?' }, verdict: v, table: LAB.rec(s, ['Metal', '4s + 3d', 'Highest', 'Tries'], 'Build one') };
        },
        labels: [{ cls: 'net', text: () => done[4] || LAB.app.mode === 'auto' ? 'KMnO₄' : '', at: v => v.set(W[4].x, Y(7) + .05, 0), pr: 5, lift: 12 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Property detective', place: 'stage', note: 'Spin-only formula: μ = √(n(n + 2)) BM. Standard electrode potentials from the NCERT book.', explain: 'Five questions about magnetism, colour, oxidation states and electrode potentials.',
  params: [{ key: 'n', type: 'range', label: 'Unpaired', min: 0, max: 5, step: 1, dec: 0, unit: '', def: 0 }, { key: 'c', type: 'choice', label: 'Colourless ion', options: LAB.pick('Ni²⁺', 'Cu⁺', 'Cu²⁺') }, { key: 'o', type: 'range', label: 'Highest charge', min: 0, max: 8, step: 1, dec: 0, unit: '', def: 0 }, { key: 'e', type: 'choice', label: 'No hydrogen from acid', options: LAB.pick('zinc', 'iron', 'copper') }, { key: 'b', type: 'range', label: 'Moment', min: 0, max: 8, step: .1, dec: 1, unit: 'BM', def: 0 }],
  missions: {
    1: { n: 'Count by magnet', q: 'A salt has a magnetic moment of 3.87 BM. How many unpaired electrons has its metal ion?', use: ['n'], check: P => P.n === 3 || (P.n === 4 ? 'For 4 it is √24 = 4.90.' : 'n(n + 2) must be 15, because √15 = 3.87.'), eff: '√(3 × 5) = √15 = 3.87: three unpaired electrons.' },
    2: { n: 'Without colour', q: 'Which of these ions is colourless in its compounds?', use: ['c'], check: P => P.c === 'Cu⁺' || (P.c === 'Ni²⁺' ? 'It has 3d⁸. An electron can jump.' : 'It has 3d⁹. One place is free, so it is blue.'), eff: 'Cu⁺ has 3d¹⁰: no free place, no jump, no colour.' },
    3: { n: 'Top of vanadium', q: 'Vanadium has 3d³ 4s². What is its highest oxidation state?', use: ['o'], check: P => P.o === 5 || (P.o === 3 ? 'Do not forget the two 4s electrons.' : 'Add the 3d and the 4s electrons.'), eff: '3 + 2 = 5, as in V₂O₅.' },
    4: { n: 'No bubbles', q: 'Three metals lie in dilute hydrochloric acid. Which one does NOT drive out hydrogen?', use: ['e'], check: P => P.e === 'copper' || (P.e === 'zinc' ? 'Zinc bubbles well: −0.76 V is below zero.' : 'Iron bubbles slowly: −0.44 V is below zero.'), eff: 'Copper has +0.34 V. It is the only metal of the first row with a positive value.' },
    5: { n: 'Iron, three plus', q: 'Fe³⁺ has 3d⁵. Calculate its spin-only magnetic moment in BM.', use: ['b'], check: P => Math.abs(P.b - 5.92) < .11 || (Math.abs(P.b - 4.9) < .11 ? 'That is for 4 unpaired electrons.' : 'Five unpaired electrons: √(5 × 7).'), eff: '√35 = 5.92 BM, the same as for Mn²⁺.' }
  },
  steps: ['Read the mission.', 'Write down the d electrons first.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['μ = √(n(n + 2)) BM.', 'd⁰ and d¹⁰ ions are colourless.', 'Up to Mn: highest state = 4s + 3d electrons.', 'Only copper has a positive E° (M²⁺/M) in this row.'],
  auto: [{ set: { m: 1, n: 4 }, say: 'For 4 it would be 4.90 BM. Too much.' }, { set: { m: 1, n: 3 }, say: '√(3 × 5) = 3.87. Correct: three unpaired electrons.' }, { set: { m: 3, o: 5 }, say: 'Vanadium: 3 + 2 = 5, as in V₂O₅.' }]
}, { 1: [['moment', '3.87', 'BM'], ['formula', '√(n(n+2))', 'BM'], ['unpaired', '3', '√15']], 2: [['three ions', 'colour?', ''], ['needed', 'a free place', 'and a d electron'], ['colourless', 'Cu⁺', '3d¹⁰']], 3: [['vanadium', 'Z = 23', ''], ['outside', '3d³ 4s²', ''], ['top', '+5', 'V₂O₅']], 4: [['acid', 'H⁺', 'dilute HCl'], ['hydrogen', '0.00 V', 'by definition'], ['no bubbles', 'Cu', '+0.34 V']], 5: [['ion', 'Fe³⁺', '3d⁵'], ['formula', '√(n(n+2))', 'BM'], ['moment', '5.92', '√35']] }, { 5: 'BM' });
