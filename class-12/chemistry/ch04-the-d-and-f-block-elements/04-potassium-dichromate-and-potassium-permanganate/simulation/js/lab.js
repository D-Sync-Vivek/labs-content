/* Potassium dichromate and potassium permanganate (Class 12): the pH balance, a titration of Fe2+, three reductions of permanganate and five missions. */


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

/* ===== helpers of this lab ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4;
  X.std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: 0, envMapIntensity: .35 }, o));
  /* bright board behind models */
  X.panel = (root, b, x, y, w, h, z = -.12, c = 0xf3f7fa) => { root.add(K.mesh(K.rbox(w, h, .016, .012), X.std(c, { roughness: .8, emissive: 0xffffff, emissiveIntensity: .12 }), [x, y, z])); for (const s of [-1, 1]) b.add(K.cyl(.009, .009, y, 14), M.steel(), [x + s * w * .4, y / 2, z - .02]).add(K.cyl(.05, .055, .014, 32), M.black(), [x + s * w * .4, .008, z - .02]); };
  /* words on a bright board: text, place, height, colour */
  X.words = (root, t, p, h, c = '#17324a', al = 'center', w = h * 9) => { const m = K.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(Math.round(120 * w / h), 120, (g, W, H) => { g.fillStyle = c; g.textAlign = al; g.font = '700 84px system-ui,sans-serif'; g.fillText(t, al === 'left' ? 6 : W / 2, H * .72); }) }), p, null, false); m.renderOrder = 5; root.add(m); return m; };
})();

/* ===== tab: yellow or orange ===== */
/* 2 CrO4(2-) + 2 H+ <-> Cr2O7(2-) + H2O, log K = 14.6, 0.10 mol/L chromium. HCrO4(-) is left out. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, C = .1, YE = 0xffe11a, OR = 0xff6a0c;
  const share = pH => { const k = 10 ** (14.6 - 2 * pH), x = 2 * C / (1 + Math.sqrt(1 + 8 * k * C)); return 1 - x / C; }, name = f => f < .1 ? 'yellow' : f < .9 ? 'yellow-orange' : 'orange';
  LAB.act({
    nav: 'Yellow or orange?', title: 'One metal, two colours', live: 2, startLabel: 'Run', hold: 3.2, place: 'study', cam: { target: [0, .46, 0], dir: [.04, .1, 1], w: 1.74, wNarrow: 1.78, h: 1.02 },
    explain: 'Yellow chromate turns orange in acid, and back again in alkali. Does chromium change its oxidation number? Make your guess, then move the pH. Can you hit the point where it is half and half?',
    params: [{ key: 'g', type: 'choice', label: 'In acid, the number of Cr', def: '', options: P(['up', 'goes up'], ['same', 'stays'], ['down', 'goes down']) }, { key: 'h', type: 'range', label: 'pH of the solution', min: 2, max: 12, step: .2, dec: 1, unit: '', def: 11 }, { key: 'w', type: 'pad', label: 'Notebook', options: P(['rec', 'Record']) }],
    reads: [{ k: 'c', label: 'Colour', c: 'amber' }, { k: 'y', label: 'Chromium in CrO₄²⁻' }, { k: 'o', label: 'Chromium in Cr₂O₇²⁻', c: 'net' }, { k: 'n', label: 'Oxidation number of Cr', c: 'cyan' }], table: true,
    steps: ['Guess: does the oxidation number of Cr change when the colour changes?', 'Start at pH 11 and make the solution more acidic. Record pH 11, 8, 6 and 3.', 'Find the pH where half of the chromium is in each ion.', 'Go back to pH 11. Does the yellow colour return?'],
    remember: ['In alkali: yellow chromate CrO₄²⁻. In acid: orange dichromate Cr₂O₇²⁻.', '2 CrO₄²⁻ + 2 H⁺ ⇌ Cr₂O₇²⁻ + H₂O', 'Chromium stays at +6 in both ions. So this is not a redox reaction.', 'Dichromate: two tetrahedra that share one oxygen atom. The angle Cr–O–Cr is 126°.'],
    auto: [{ set: { h: 11 }, say: 'pH 11: every chromium atom has its own four oxygen atoms. Yellow.' }, { set: { h: 6.8 }, say: 'pH 6.8: half of the chromium is already in dichromate.' }, { set: { h: 3 }, say: 'pH 3: two ions share one oxygen, and water leaves. Orange.' }, { set: { h: 11 }, say: 'Alkali again: back to yellow. The reaction goes both ways.' }],
    note: 'Model: 0.10 mol/L chromium, log K = 14.6. The ion HCrO₄⁻ is left out. Chromium(VI) is poisonous: never touch it.', start: { h: 11, g: '' },
    make(s, { root, b }) {
      const o = {}, px = .33, py = .62; X.panel(root, b, px, .575, 1.0, .66, -.13);
      const pot = LAB.pot(root, LAB.SHAPE.beaker(.2, .4), [-.5, .012, .05], { op: .1, tint: true }); b.add(K.cyl(.22, .225, .012, 60), M.shell(0xf4f6f8), [-.5, .006, .05]);
      const lcd = LAB.lcd(root, [-.5, .78, .0], .3, .12), probe = new T.Group(); probe.add(K.mesh(K.cyl(.011, .011, .5, 18), M.paint(0x23405c), [0, .47, 0]), K.mesh(new T.SphereGeometry(.0125, 20, 14), M.glass(0xbfe8ff, .7), [0, .22, 0])); probe.position.set(-.42, 0, .03); root.add(probe); b.add(K.cyl(.009, .009, .74, 14), M.steel(), [-.5, .37, -.19]).add(K.cyl(.07, .075, .016, 32), M.black(), [-.5, .008, -.19]);
      /* atoms: 2 Cr, 8 O, 2 H */
      const cr = X.std(YE, { roughness: .35 }), ox = X.std(0xe02c2c, { roughness: .35 }), hm = X.std(0xffffff, { roughness: .4, emissive: 0x8aa0b0, emissiveIntensity: .15 }), st = X.std(0x8d9aa6, { roughness: .4 }), L = .15, A = 63 * Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);
      const mk = (m, r) => { const q = K.mesh(new T.SphereGeometry(r, 32, 22), m); root.add(q); return q; }, Cr = [mk(cr, .056), mk(cr, .056)], O = Array.from({ length: 8 }, () => mk(ox, .047)), H = [mk(hm, .028), mk(hm, .028)], lk = Array.from({ length: 11 }, () => { const q = K.link(st, .0125); root.add(q); return q; });
      const dirs = sg => { const d = V(sg * Math.sin(A), Math.cos(A), 0), e = V(0, 0, 1), f = d.clone().cross(e); return [d, ...[0, 1, 2].map(i => { const a = i * 2.0944 + .5; return d.clone().multiplyScalar(-1 / 3).addScaledVector(e, .9428 * Math.cos(a)).addScaledVector(f, .9428 * Math.sin(a)); })]; }, DL = dirs(1), DR = dirs(-1);
      const by = K.mesh(K.rbox(1, .07, .07, .012), X.std(YE, { roughness: .4 })), bo = K.mesh(K.rbox(1, .07, .07, .012), X.std(OR, { roughness: .4 })), W = .96; root.add(by, bo); b.add(K.rbox(W + .05, .02, .12, .006), M.wood(), [px, .07, .12]).add(K.box(.02, .06, .1), M.wood(), [px - .4, .03, .12]).add(K.box(.02, .06, .1), M.wood(), [px + .4, .03, .12]); let f = 0;
      
      return {
        tmax: 5, share: () => share(s.P.h), clock: () => 'pH ' + LAB.num(s.P.h, 1), onParam(k) { if (k === 'g') s.seen = 0; }, clear() { s.rows.length = 0; s.seen = 0; }, action() { const q = share(s.P.h); s.seen = 1; s.note(['pH ' + LAB.num(s.P.h, 1), name(q), LAB.num(q * 100) + ' %', '+6']); },
        sync() {
          const F = share(s.P.h); f = LAB.glide(o, 'f', F, .003); const u = LAB.ease(LAB.glide(o, 'u', F > .5 ? 1 : 0, .003), 0, 1), col = LAB.mix(YE, OR, f); pot.put(.72, col, .95); cr.color.setHex(LAB.mix(0xf2c200, OR, u)); lcd.put('pH ' + LAB.num(s.P.h, 1), s.P.h < 6.9 ? '#ffb08a' : s.P.h > 7.1 ? '#8ad0ff' : '#8dffb0');
          const half = L * Math.sin(A) + .135 * (1 - u), y0 = -.02, l = V(-half, y0, 0), r = V(half, y0 - .0, 0), wob = .012 * Math.sin(s.k * 1.6), P0 = []; l.y += wob * (1 - u); r.y -= wob * (1 - u); DL.forEach((d, i) => P0.push(l.clone().addScaledVector(d, L))); [1, 2, 3].forEach(i => P0.push(r.clone().addScaledVector(DR[i], L))); const e = LAB.ease(u, .15, 1), from = r.clone().addScaledVector(DR[0], L), to = V(.33, .17, .06), w = from.lerp(to, e); w.y += .07 * Math.sin(Math.PI * e); P0.push(w);
          const th = .42 + .3 * Math.sin(s.k * .7), ct = Math.cos(th), sn = Math.sin(th), at = a => [px + a.x * ct + a.z * sn, py + a.y, .06 + a.z * ct - a.x * sn * .55]; Cr[0].position.set(...at(l)); Cr[1].position.set(...at(r)); O.forEach((m, i) => m.position.set(...at(P0[i])));
          const hw = [V(-.052, -.045, .02), V(.052, -.045, .02)], hf = [V(.0, .2, .05), V(.12, .2, .05)], HP = hw.map((d, i) => hf[i].clone().add(V(0, .012 * Math.sin(s.k * 2 + i), 0)).lerp(w.clone().add(d), LAB.ease(u, 0, .7))); H.forEach((m, i) => m.position.set(...at(HP[i])));
          DL.forEach((d, i) => lk[i].put(at(l), at(P0[i]))); [0, 1, 2].forEach(i => lk[4 + i].put(at(r), at(P0[4 + i]))); lk[7].put(at(r), at(w)); lk[7].visible = u < .3; lk[8].put(at(r), at(P0[0])); lk[8].visible = u > .86; HP.forEach((h, i) => { lk[9 + i].put(at(h), at(w)); lk[9 + i].visible = u > .6; });
          const a = Math.max(.002, W * (1 - f)), c = Math.max(.002, W * f); by.scale.x = a; by.position.set(px - W / 2 + a / 2, .116, .12); bo.scale.x = c; bo.position.set(px + W / 2 - c / 2, .116, .12); by.visible = a > .004; bo.visible = c > .004;
        },
        read() {
          const F = share(s.P.h), q = s.P.g, ok = q === 'same', nice = Math.abs(F - .5) < .07;
          const v = s.seen && q ? ok ? ['equation rest', 'Right: chromium stays at +6', 'No electrons move. Two chromate ions share one oxygen, and water leaves. This is not a redox reaction.'] : ['equation', 'Count again: still +6', 'CrO₄²⁻: 4 × (−2) + 6 = −2. Cr₂O₇²⁻: 7 × (−2) + 2 × 6 = −2. The number does not change.'] : nice ? ['equation rest', 'Half and half!', 'Half of the chromium is in chromate, half in dichromate. A little acid or alkali tips the balance.'] : F > .5 ? ['equation rest', 'Acid side: orange dichromate', '2 CrO₄²⁻ + 2 H⁺ → Cr₂O₇²⁻ + H₂O. Two tetrahedra now share one oxygen atom.'] : ['equation', 'Alkaline side: yellow chromate', q ? 'Each chromium has its own four oxygen atoms. Now make it more acidic, and press Record.' : 'Each chromium has its own four oxygen atoms. First make your guess.'];
          return { r: { c: name(F), y: LAB.num((1 - F) * 100) + ' %', o: LAB.num(F * 100) + ' %', n: s.seen || LAB.app.mode === 'auto' ? '+6' : 'your guess?' }, verdict: v, table: LAB.rec(s, ['pH', 'Colour', 'In Cr₂O₇²⁻', 'Number of Cr'], 'Record one') };
        },
        labels: [{ text: () => f < .5 ? '2 CrO₄²⁻ + 2 H⁺' : 'Cr₂O₇²⁻ + H₂O', at: v => v.set(px, .325, .03), pr: 6, lift: 0 }, { cls: 'gold', text: () => f < .93 ? 'chromate ' + LAB.num((1 - share(s.P.h)) * 100) + ' %' : '', at: v => v.set(px - W / 2 + Math.max(.18, W * (1 - f) / 2), .16, .15), pr: 5, lift: 8 }, { cls: 'net', text: () => f > .3 ? 'dichromate ' + LAB.num(share(s.P.h) * 100) + ' %' : '', at: v => v.set(px + W / 2 - Math.max(.2, W * f / 2), .16, .15), pr: 4, lift: 8 }]
      };
    }
  });
})();

/* ===== tab: titrate iron ===== */
/* 10.0 mL of Fe2+ in acid. MnO4(-) takes 5 electrons, Cr2O7(2-) takes 6. Both solutions 0.020 mol/L. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, S = { A: .12, B: .15, C: .09 }, OX = { Mn: ['KMnO₄', 5, 0x8a1fb0, 0x7a0f98], Cr: ['K₂Cr₂O₇', 6, 0xff7a10, 0xff7a10] }, C0 = .02, need = (a, o) => S[a] * 10 / (OX[o][1] * C0), conc = (V, o) => OX[o][1] * C0 * V / 10;
  LAB.act({
    nav: 'Titrate iron', title: 'How much iron is in the flask?', live: 2, startLabel: 'Run', hold: 3.2, place: 'lab', cam: { target: [.08, .48, 0], dir: [.03, .07, 1], w: 1.74, wNarrow: 1.7, h: 1.06 },
    explain: 'The flask holds 10 mL of an acidic Fe²⁺ solution. Purple permanganate loses its colour there, drop by drop, until all Fe²⁺ is used up. Stop at the first colour that stays!',
    params: [{ key: 's', type: 'choice', label: 'Unknown solution', def: 'A', options: P('A', 'B', 'C') }, { key: 'o', type: 'choice', label: 'In the burette', def: 'Mn', options: P(['Mn', 'KMnO₄'], ['Cr', 'K₂Cr₂O₇']) }, { key: 'd', type: 'pad', label: 'Open the tap', options: P([5, '5 mL'], [1, '1 mL'], [.1, '0.1 mL']) }, { key: 'w', type: 'pad', label: 'Flask', options: P(['rec', 'End point!'], ['new', 'New flask']) }],
    reads: [{ k: 'v', label: 'Used from the burette', c: 'cyan' }, { k: 'c', label: 'Colour in the flask', c: 'amber' }, { k: 'r', label: 'One ion takes' }, { k: 'f', label: 'Fe²⁺ in the flask was', c: 'net' }], table: true,
    steps: ['Solution A with KMnO₄: add 5 mL, 5 mL, then 1 mL steps, and 0.1 mL steps near the end.', 'Press End point! when the pink colour stays.', 'Take a new flask and use K₂Cr₂O₇. Why do you need less of it?', 'Find the concentration of B and C.'],
    remember: ['MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O', 'Cr₂O₇²⁻ + 14 H⁺ + 6 Fe²⁺ → 2 Cr³⁺ + 6 Fe³⁺ + 7 H₂O', 'KMnO₄ shows the end by itself: the first drop too many stays pink.', 'The acid is dilute H₂SO₄. HCl would be oxidised to chlorine by permanganate.'],
    auto: [{ set: { s: 'A', o: 'Mn', V: 5 }, say: 'Every permanganate ion meets five Fe²⁺ ions and loses its colour.' }, { set: { s: 'A', o: 'Mn', V: 12 }, say: '12.0 mL: all Fe²⁺ is used up. Pink stays: the end point.' }, { set: { s: 'A', o: 'Mn', V: 14 }, say: 'Too far! Purple ions find no partner any more.' }, { set: { s: 'A', o: 'Cr', V: 10 }, say: 'Dichromate takes six electrons. 10.0 mL are enough.' }],
    note: 'Both burette solutions: 0.020 mol/L. With K₂Cr₂O₇ an indicator turns violet at the end. One column of balls stands for 1 mL.', start: { s: 'A', o: 'Mn', V: 0 },
    make(s, { root, b }) {
      const o = {}, fx = -.5, N = 16, bx0 = -.145, dx = .0615, y0 = .2, dy = .086;
      b.add(K.rbox(.4, .014, .34, .006), M.shell(0xf6f8fa), [fx, .007, .03]).add(K.cyl(.01, .01, 1.04, 16), M.steel(), [fx - .17, .52, -.06]).add(K.rbox(.15, .018, .018, .004), M.steel(), [fx - .09, .72, -.03]).add(K.rbox(.05, .03, .05, .006), M.black(), [fx, .72, 0]).add(K.cyl(.006, .004, .07, 14), M.glass(0xd6eef8, .5), [fx, .36, .03]).add(K.cyl(.011, .011, .05, 18).rotateZ(Math.PI / 2), M.paint(0xd02a3a), [fx, .405, .03]).add(K.rbox(.008, .034, .012, .003), M.paint(0xd02a3a), [fx + .03, .405, .03]);
      const Y0 = .43, YH = .56, tube = K.mesh(K.cyl(.03, .03, YH + .03, 30), new T.MeshPhysicalMaterial({ color: 0xe6f5ff, transparent: true, opacity: .16, roughness: .05, clearcoat: 1, depthWrite: false }), [fx, Y0 + YH / 2 + .01, .03], null, false), lm = X.std(0x8a1fb0, { roughness: .3, emissive: 0x8a1fb0, emissiveIntensity: .25 }), liq = K.mesh(K.cyl(.026, .026, 1, 30), lm), scale = K.mesh(new T.PlaneGeometry(.07, YH), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(120, 960, (g, W, H) => { g.fillStyle = g.strokeStyle = '#ffffff'; g.textAlign = 'right'; g.font = '800 46px system-ui,sans-serif'; for (let i = 0; i <= 25; i++) { const y = 8 + (H - 16) * i / 25; g.lineWidth = 5; g.beginPath(); g.moveTo(W, y); g.lineTo(W - (i % 5 ? 22 : 42), y); g.stroke(); if (i % 5 === 0) g.fillText(i, W - 50, Math.min(H - 4, Math.max(36, y + 16))); } }) }), [fx - .068, Y0 + YH / 2, .035], null, false); scale.renderOrder = 8; tube.renderOrder = 6; root.add(tube, liq, scale);
      const pot = LAB.pot(root, LAB.SHAPE.conical(.17, .33), [fx, .014, .03], { op: .12, tint: true }), drops = LAB.balls(root, 4, .009, 0xffffff, .4), cloud = LAB.balls(root, 9, .022, 0xffffff, .3);
      X.panel(root, b, .315, .485, 1.08, .78, -.1); const ions = LAB.balls(root, N, .0305, 0xffffff, .25), fe = LAB.balls(root, N * 6, .0275, 0xf0a010, .15), used = LAB.balls(root, N * 2, .0275, 0xffffff, .2); let last = 0, t0 = -9;
      X.words(root, 'one column = 1 mL from the burette', [.315, .137, -.088], .042, '#17324a', 'center', .76); { const ring = new T.InstancedMesh(new T.CircleGeometry(.0235, 28), new T.MeshBasicMaterial({ color: 0xc3ced8 }), N * 7), q = new T.Object3D(); for (let i = 0; i < N; i++) for (let j = 0; j < 7; j++) { q.position.set(bx0 + i * dx, y0 + .02 + j * dy, -.0895); q.updateMatrix(); ring.setMatrixAt(i * 7 + j, q.matrix); } root.add(ring); }
      const at = (i, j) => [bx0 + i * dx, y0 + .02 + j * dy, -.06], tap = v => { s.P.V = Math.min(25, +(s.P.V + v).toFixed(2)); t0 = s.k; last = v; s.res = ''; };
      return {
        tmax: 5, need: () => need(s.P.s, s.P.o), V: () => s.P.V || 0, result: () => s.res, clock: () => LAB.num(s.P.V || 0, 1) + ' mL', onParam() { s.P.V = 0; s.res = ''; t0 = -9; }, manual() { Object.assign(s.P, { s: 'A', o: 'Mn', V: 0 }); s.res = ''; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; s.P.V = 0; s.res = ''; },
        action(k, v) { if (k === 'd') return tap(v); if (v === 'new') { s.P.V = 0; s.res = ''; return; } const n = need(s.P.s, s.P.o), d = s.P.V - n; s.res = d < -1e-6 ? 'early' : d > .2 + 1e-6 ? 'late' : 'ok'; if (s.res === 'ok') s.note([s.P.s, OX[s.P.o][0], LAB.num(s.P.V, 1) + ' mL', LAB.num(conc(s.P.V, s.P.o), 3) + ' mol/L']); },
        sync() {
          const p = s.P; p.V = p.V || 0; const q = OX[p.o], n = need(p.s, p.o), V = LAB.glide(o, 'V', p.V, .01), fr = Math.min(1, V / n), ex = V - n, end = ex > -.01; lm.color.setHex(q[2]); lm.emissive.setHex(q[2]); const h = Math.max(.004, YH * (1 - V / 25)); liq.scale.y = h; liq.position.set(fx, Y0 + h / 2, .03);
          const col = end ? p.o === 'Mn' ? LAB.mix(0xff5ab0, 0x9a10b0, Math.min(1, ex / 2.5)) : 0x6a22c0 : p.o === 'Mn' ? LAB.mix(0xbfe6b0, 0xffe48a, fr) : LAB.mix(0xbfe6b0, 0x3fae5a, fr); pot.put(.36 + .3 * V / 25, col, end ? Math.min(.95, .72 + .1 * ex) : .5 + .2 * fr);
          const w = (s.k - t0) / (fr > .9 ? 1.9 : 1.1), run = w < 1, top = .014 + pot.H * (.36 + .3 * V / 25); drops.material.color.setHex(q[2]); drops.material.emissive.setHex(q[2]); drops.put(run ? [0, 1, 2].map(i => { const z = (w * 4 + i / 3) % 1; return [fx, .33 - (.33 - top) * z * z, .03]; }) : []);
          cloud.material.color.setHex(q[2]); cloud.material.emissive.setHex(q[2]); cloud.put(run && !end ? Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + s.k * 2, r = (.02 + .06 * w) * Math.sqrt(i / 9); return [fx + r * Math.cos(a), top - .02 - .05 * w * (i % 3) / 2, .03 + r * Math.sin(a) + .05, Math.max(.05, 1 - w)]; }) : []);
          const I = [], F = [], U = [], cols = Math.ceil(V - 1e-6), m = q[1]; for (let i = 0; i < Math.min(N, cols); i++) { const part = Math.min(1, V - i), done = K.clamp((Math.min(V, n) - i), 0, 1), k = Math.round(done * m), full = done > .98, c = at(i, m); if (part > .02) { if (full) { if (p.o === 'Mn') U.push([c[0], c[1] + .02, c[2]]); else U.push([c[0] - .0, c[1] + .012, c[2], .8], [c[0], c[1] + .05, c[2], .8]); } else I.push([c[0], c[1] + .02, c[2], .45 + .55 * part]); } for (let j = 0; j < k; j++) F.push(at(i, m - 1 - j)); }
          ions.material.color.setHex(q[3]); ions.material.emissive.setHex(q[3]); used.material.color.setHex(p.o === 'Mn' ? 0xf7d3e0 : 0x2f9a4a); used.material.emissive.setHex(p.o === 'Mn' ? 0xf7d3e0 : 0x2f9a4a); ions.put(I); used.put(U); fe.put(F);
        },
        read() {
          const p = s.P; p.V = p.V || 0; const q = OX[p.o], n = need(p.s, p.o), d = p.V - n, end = d > -1e-6, ok = s.res === 'ok' || LAB.app.mode === 'auto' && end && d < .21, c = end ? p.o === 'Mn' ? d < .6 ? 'pink, it stays' : 'deep purple' : 'violet' : p.V < .05 ? 'pale green' : p.o === 'Mn' ? 'pale yellow' : 'green';
          const v = s.res === 'early' ? ['equation', 'Not yet', 'The colour still goes away. There is Fe²⁺ left in the flask.'] : s.res === 'late' ? ['equation', 'Too much!', 'The colour came earlier. Take a new flask, and use 0.1 mL steps near the end.'] : ok ? ['equation rest', `End point at ${LAB.num(p.V, 1)} mL`, `${LAB.num(p.V, 1)} mL × 0.020 mol/L × ${q[1]} ÷ 10 mL = ${LAB.num(conc(p.V, p.o), 3)} mol/L of Fe²⁺.`] : end ? ['equation', 'The colour stays', d > .21 ? 'You went past the end point. See the ions on the board that found no Fe²⁺.' : 'Is this the end point? Then press End point!'] : n - p.V < 1.05 ? ['equation', 'The colour goes away slowly', 'You are close. Go on in steps of 0.1 mL.'] : p.V < .05 ? ['equation', 'Open the tap', `One ${p.o === 'Mn' ? 'permanganate' : 'dichromate'} ion can take ${q[1]} electrons. Each Fe²⁺ gives one.`] : ['equation', 'The colour vanishes at once', `Each ${p.o === 'Mn' ? 'MnO₄⁻' : 'Cr₂O₇²⁻'} ion has changed ${q[1]} Fe²⁺ into Fe³⁺. There is still Fe²⁺ left.`];
          return { r: { v: LAB.num(p.V, 1) + ' mL', c, r: q[1] + ' electrons', f: ok ? LAB.num(conc(p.V, p.o), 3) + ' mol/L' : 'unknown' }, verdict: v, table: LAB.rec(s, ['Flask', 'Burette', 'Used', 'Fe²⁺'], 'Find one') };
        },
        labels: [{ cls: 'cyan', text: () => LAB.num(s.P.V, 1) + ' mL', at: v => v.set(fx + .05, Y0 + YH * (1 - (o.V || 0) / 25), .03), pr: 7, lift: 0 }, { cls: 'net', text: () => s.P.o === 'Mn' ? 'MnO₄⁻' : 'Cr₂O₇²⁻', at: v => v.set(bx0 - .005, y0 + .05 + OX[s.P.o][1] * dy, -.05), pr: 6, lift: 16 }, { cls: 'gold', text: () => s.P.V >= 1 ? OX[s.P.o][1] + ' Fe³⁺' : '', at: v => v.set(bx0 + .005, y0, -.05), pr: 5, lift: -14 }]
      };
    }
  });
})();

/* ===== tab: three endings ===== */
/* 1 mmol KMnO4 in each beaker. One SO3(2-) gives two electrons. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, D = [{ k: 'acid', n: 'acid', e: 5, to: 'Mn²⁺', c: 0xf7e6ee, op: .2, w: 'almost colourless', col: 0xf0b8cc, eq: 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O' }, { k: 'neutral', n: 'neutral', e: 3, to: 'MnO₂', c: 0x6b3510, op: .92, w: 'brown mud', col: 0x7a4016, eq: 'MnO₄⁻ + 2 H₂O + 3 e⁻ → MnO₂ + 4 OH⁻' }, { k: 'alkali', n: 'strong alkali', e: 1, to: 'MnO₄²⁻', c: 0x0c9a3c, op: .92, w: 'green', col: 0x12a044, eq: 'MnO₄⁻ + e⁻ → MnO₄²⁻' }], PU = 0x8f12b0, frac = (i, q) => Math.min(1, 2 * q / D[i].e), XS = [-.55, 0, .55];
  LAB.act({
    nav: 'Three endings', title: 'Same purple salt, three results', live: 2, startLabel: 'Run', hold: 3.2, place: 'hall', cam: { target: [0, .5, 0], dir: [.02, .09, 1], w: 1.78, wNarrow: 1.72, h: 1.1 },
    explain: 'Three beakers hold the same amount of KMnO₄: one in acid, one neutral, one in strong alkali. Where does manganese take the most electrons? Guess, then add sodium sulphite.',
    params: [{ key: 'g', type: 'choice', label: 'Takes most electrons in', def: '', options: P(['acid', 'acid'], ['neutral', 'neutral'], ['alkali', 'alkali']) }, { key: 'q', type: 'range', label: 'Sodium sulphite', min: 0, max: 3, step: .1, dec: 1, unit: 'mmol', def: 0 }, { key: 'w', type: 'pad', label: 'Notebook', options: P(['rec', 'Record the three']) }],
    reads: [{ k: 'a', label: 'In acid' }, { k: 'n', label: 'Neutral', c: 'amber' }, { k: 'b', label: 'In strong alkali', c: 'net' }, { k: 'e', label: 'Electrons on offer', c: 'cyan' }], table: true,
    steps: ['Make your guess. Then add sulphite slowly and watch the three balls fall.', 'Which beaker is finished first? Record it.', 'Go on to 3 mmol. Write down how many electrons each manganese took.', 'Compare the amounts of sulphite: 0.5, 1.5 and 2.5 mmol. Do they fit to 1, 3 and 5 electrons?'],
    remember: ['In acid: +7 to +2, five electrons. Almost colourless Mn²⁺.', 'Neutral or weakly alkaline: +7 to +4, three electrons. Brown MnO₂.', 'Strongly alkaline: +7 to +6, one electron. Green manganate MnO₄²⁻.', 'KMnO₄ is the strongest oxidising agent in acid: E° = +1.51 V.'],
    auto: [{ set: { q: 0 }, say: 'Three times the same purple: manganese at +7.' }, { set: { q: .5 }, say: '0.5 mmol: in strong alkali it is finished. One electron each, green.' }, { set: { q: 1.5 }, say: '1.5 mmol: brown manganese dioxide. Three electrons each.' }, { set: { q: 2.5 }, say: '2.5 mmol: in acid the colour is gone. Five electrons each!' }],
    note: 'Model: 1 mmol KMnO₄ in each beaker. One sulphite ion gives two electrons. Extra sulphite would slowly attack the green ion too.', start: { q: 0, g: '' },
    make(s, { root, b }) {
      const o = {}, yB = .1, yL = n => .2 + .118 * (n - 2), St = D.map((d, i) => { const x = XS[i], lx = x + .165; b.add(K.rbox(.5, yB, .36, .012), X.std(0xfbf8f2), [x, yB / 2, 0]); const pot = LAB.pot(root, LAB.SHAPE.beaker(.13, .3), [x - .08, yB, .04], { op: .1, tint: true }), mud = K.mesh(K.cyl(.118, .118, 1, 48), X.std(0x3a1c08, { roughness: 1 })), ball = K.mesh(new T.SphereGeometry(.045, 34, 24), X.std(PU, { roughness: .25, emissive: PU, emissiveIntensity: .2 })); root.add(mud, ball); root.add(K.mesh(K.rbox(.15, .76, .014, .01), X.std(0xffffff, { roughness: .8 }), [lx, .49, -.05]));
        b.add(K.rbox(.012, .62, .012, .003), M.steel(), [lx + .0, yL(4.5), -.03]); for (let n = 2; n <= 7; n++) { b.add(K.cyl(.02, .02, .012, 24).rotateX(Math.PI / 2), X.std(0x35506a), [lx, yL(n), -.03]); X.words(root, '+' + n, [lx - .05, yL(n), -.04], .062, '#17324a', 'center', .09); } const el = LAB.balls(root, 5, .0165, 0x2f8df0, .5), card = LAB.card(root, .44, .1, 620); card.position.set(x, .95, -.05); card.put('', d.n, '', [0xb02a3c, 0x4a5a68, 0x1f5fb0][i]); return { pot, mud, ball, el, lx, x, card }; }), fall = LAB.balls(root, 12, .008, 0xffffff, .5); let t0 = -9;
      return {
        tmax: 5, frac: i => frac(i, s.P.q), left: i => 7 - D[i].e * frac(i, s.P.q), clock: () => LAB.num(s.P.q, 1) + ' mmol', onParam(k) { if (k === 'q') t0 = s.k; }, action() { s.note([LAB.num(s.P.q, 1) + ' mmol', ...D.map((d, i) => frac(i, s.P.q) > .999 ? d.w === 'almost colourless' ? 'clear' : d.w.split(' ')[0] : LAB.num(frac(i, s.P.q) * 100) + ' % done')]); },
        sync() {
          const q = LAB.glide(o, 'q', s.P.q, .003); St.forEach((c, i) => { const d = D[i], f = Math.min(1, 2 * q / d.e), n = 7 - d.e * f, col = LAB.mix(PU, d.c, i === 0 ? f ** 4 : f), op = i === 0 ? .95 - (.95 - d.op) * f ** 5 : .95; c.pot.put(.7, col, op); if (op > .5) c.pot.lm.opacity = .94; c.ball.position.set(c.lx, yL(n), .0); const bc = LAB.mix(PU, d.col, f); c.ball.material.color.setHex(bc); c.ball.material.emissive.setHex(bc); const m = i === 1 ? .03 * f : 0; c.mud.visible = m > .002; c.mud.scale.y = Math.max(.002, m); c.mud.position.set(c.x - .08, yB + .006 + m / 2, .04); c.el.put(Array.from({ length: 5 }, (_, k) => [c.lx + .045, yL(6.5 - k), -.02]).filter((_, k) => d.e * f >= k + .999)); });
          const w = s.k - t0; fall.put(w < .7 ? St.flatMap((c, i) => [0, 1, 2, 3].map(k => [c.x - .08 + .05 * Math.cos(k * 2.4), .46 - .14 * ((w * 2.2 + k * .25) % 1), .04 + .04 * Math.sin(k * 2.4)])) : []);
        },
        read() {
          const p = s.P, q = p.q, F = D.map((_, i) => frac(i, q)), done = F.filter(f => f > .999).length, g = D.find(d => d.k === p.g), sh = (i) => F[i] > .999 ? D[i].to + ', ' + D[i].w.split(' ')[i === 0 ? 1 : 0] : q ? '+7 to +' + LAB.num(7 - D[i].e, 0) + ', ' + LAB.num(F[i] * 100) + ' %' : 'MnO₄⁻, purple';
          const v = done === 3 ? ['equation rest', p.g === 'acid' ? 'Right: in acid, five electrons' : 'In acid it takes the most: five', `${g && p.g !== 'acid' ? `Your guess, ${g.n}, took only ${g.e}. ` : ''}${D[0].eq}`] : done === 2 ? ['equation', 'Neutral is finished: brown MnO₂', D[1].eq + '. Only the acid beaker still takes electrons.'] : done === 1 ? ['equation', 'Strong alkali is finished: green', D[2].eq + '. The other two are still taking electrons.'] : q ? ['equation', 'The manganese balls are falling', `${LAB.num(2 * q, 1)} mmol of electrons for each beaker. Which one will stop first?`] : ['equation', 'Three times +7', g ? `Your guess: most electrons in ${g.n}. Now add sulphite.` : 'Same salt, same amount. Make your guess, then add sulphite.'];
          return { r: { a: sh(0), n: sh(1), b: sh(2), e: LAB.num(2 * q, 1) + ' mmol' }, verdict: v, table: LAB.rec(s, ['Sulphite', 'Acid', 'Neutral', 'Alkali'], 'Record one') };
        },
        labels: D.map((d, i) => ({ cls: ['', 'gold', 'net'][i], text: () => frac(i, s.P.q) > .999 ? d.to : 'MnO₄⁻', at: v => v.set(XS[i] - .08, .42, .05), pr: 6 - i, lift: 6 }))
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Strong oxidisers', place: 'stage', note: 'All reactions with permanganate and dichromate are written for acid, if nothing else is said.', explain: 'Five tasks about dichromate and permanganate.',
  params: [{ key: 'n', type: 'range', label: 'Oxidation number', min: 0, max: 7, step: 1, dec: 0, unit: '', def: 0 }, { key: 'f', type: 'range', label: 'Fe²⁺ ions', min: 1, max: 8, step: 1, dec: 0, unit: '', def: 1 }, { key: 'c', type: 'choice', label: 'Colour', options: LAB.pick('green', 'yellow', 'violet') }, { key: 'a', type: 'range', label: 'Amount of Fe²⁺', min: 0, max: 2, step: .1, dec: 1, unit: 'mmol', def: 0 }, { key: 'm', type: 'range', label: 'Permanganate ions', min: 0, max: 3, step: 1, dec: 0, unit: '', def: 0 }].map(p => p.key === 'm' ? Object.assign(p, { key: 'u' }) : p),
  missions: {
    1: { n: 'Count for chromium', q: 'In the dichromate ion Cr₂O₇²⁻ oxygen has −2. What is the oxidation number of chromium?', use: ['n'], check: P => P.n === 6 || (P.n === 7 ? 'The seven is the number of oxygen atoms.' : '2 × Cr + 7 × (−2) must give −2.'), eff: '2 × 6 − 14 = −2. Chromium has +6.' },
    2: { n: 'Dichromate meets iron', q: 'One dichromate ion reacts in acid with Fe²⁺. Both chromium atoms go to +3. How many Fe²⁺ ions does it need?', use: ['f'], check: P => P.f === 6 || (P.f === 3 ? 'That is enough for one chromium atom only.' : P.f === 5 ? 'Five is the number for permanganate.' : 'Two atoms from +6 to +3. Each Fe²⁺ gives one electron.'), eff: '2 × 3 = 6 electrons, so six Fe²⁺ ions.' },
    3: { n: 'Add alkali', q: 'You pour sodium hydroxide into an orange dichromate solution. What colour do you get?', use: ['c'], check: P => P.c === 'yellow' || (P.c === 'green' ? 'Green Cr³⁺ needs a reducing agent. OH⁻ is none.' : 'Think of the chromate ion.'), eff: 'Cr₂O₇²⁻ + 2 OH⁻ → 2 CrO₄²⁻ + H₂O: yellow.' },
    4: { n: 'Read the burette', q: 'You used 10.0 mL of 0.020 mol/L KMnO₄ up to the end point in acid. How much Fe²⁺ was in the flask?', use: ['a'], check: P => Math.abs(P.a - 1) < .01 || (Math.abs(P.a - .2) < .01 ? 'That is the amount of permanganate. Now use the ratio 1 to 5.' : 'mL × mol/L gives mmol. Then multiply by five.'), eff: '10.0 × 0.020 = 0.20 mmol permanganate, times 5 = 1.0 mmol Fe²⁺.' },
    5: { n: 'Green turns purple', q: 'In acid, three green MnO₄²⁻ ions react with each other. One becomes MnO₂. How many become purple MnO₄⁻?', use: ['u'], check: P => P.u === 2 || (P.u === 3 ? 'One of the three is already MnO₂.' : 'One ion takes two electrons. The others give one each.'), eff: '3 MnO₄²⁻ + 4 H⁺ → 2 MnO₄⁻ + MnO₂ + 2 H₂O.' }
  },
  steps: ['Read the mission.', 'Think of the electrons: who gives, who takes?', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Acid: MnO₄⁻ takes 5 electrons, Cr₂O₇²⁻ takes 6.', 'Chromate is yellow, dichromate is orange. Both have Cr at +6.', 'Green manganate is stable only in strong alkali.', 'mL × mol/L = mmol.'],
  auto: [{ set: { m: 2, f: 3 }, say: 'Three is enough for one chromium atom only.' }, { set: { m: 2, f: 6 }, say: 'Two chromium atoms, three electrons each: six. Correct.' }, { set: { m: 3, c: 'yellow' }, say: 'Alkali turns orange dichromate into yellow chromate.' }]
}, { 1: [['oxygen', '−2', 'seven atoms'], ['charge', '−2', 'of the ion'], ['chromium', '+6', '']], 2: [['before', '+6', 'two atoms'], ['after', '+3', 'Cr³⁺'], ['needs', '6 Fe²⁺', '']], 3: [['start', 'Cr₂O₇²⁻', 'orange'], ['added', 'OH⁻', ''], ['result', 'CrO₄²⁻', 'yellow']], 4: [['used', '10.0 mL', 'KMnO₄'], ['strength', '0.020', 'mol/L'], ['Fe²⁺', '1.0', 'mmol']], 5: [['start', '3', 'MnO₄²⁻, green'], ['one of them', 'MnO₂', 'brown'], ['the others', '2', 'MnO₄⁻']] }, { a: ' mmol' });
