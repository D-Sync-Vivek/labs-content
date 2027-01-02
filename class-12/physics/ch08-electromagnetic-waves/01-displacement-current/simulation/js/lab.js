/* Displacement current (Class 12): the compass at the gap, the growing field, the magnetic field inside and outside the plates and five missions. */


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
    const wall = K.canvasTex(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1f4a63'); q.addColorStop(1, '#3f728c'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = w * (.2 + .3 * i), r = c.createRadialGradient(x, 0, 10, x, 0, h * .95); r.addColorStop(0, 'rgba(255,246,220,.42)'); r.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); } }), floor = K.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) { const v = Math.round(20 * rnd(i * 7 + j, 2)); c.fillStyle = `rgb(${176 + v},${134 + v},${92 + v})`; c.fillRect(i * w / 6 + (j % 2) * w / 12 + 1, j * h / 8 + 1, w / 6 - 2, h / 8 - 2); } });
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

/* ===== formula in colours and round board ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4;
  X.COB = 0xe0609a; X.HELD = '#ff9fc6'; X.FREE = '#7dffa0';
  /* formula in colours: put([[text, colour], ...]) */
  X.tint = (root, w, h, p) => { const s = K.screen(w, h, 900), bk = K.mesh(K.rbox(w + .016, h + .016, .014, .005), M.shell(0xe3eaf0), [0, 0, -.009]); s.add(bk); s.position.set(...p); root.add(s); s.put = L => s.set(JSON.stringify(L), (g, W, H) => { g.fillStyle = '#10283e'; g.fillRect(0, 0, W, H); let z = H * .66; const F = () => { g.font = `800 ${z}px system-ui,sans-serif`; return L.reduce((t, q) => t + g.measureText(q[0]).width, 0); }; let m = F(); if (m > W * .92) { z *= W * .92 / m; m = F(); } let x = (W - m) / 2; g.textAlign = 'left'; for (const [t, c] of L) { g.fillStyle = c; g.fillText(t, x, H / 2 + z * .35); x += g.measureText(t).width; } }); return s; };
  /* white round board with a gold rim behind a model */
  X.disc = (root, b, x, y, r, z = -.3, foot = 0) => { root.add(K.mesh(new T.CircleGeometry(r, 72), X.std(0x0e2a44, { roughness: .9, emissive: 0x1a4a78, emissiveIntensity: .35 }), [x, y, z], null, false)); b.add(new T.TorusGeometry(r, .011, 10, 90), X.std(0xf2b01e), [x, y, z]).add(K.cyl(.01, .01, y - r - foot, 14), M.steel(), [x, foot + (y - r - foot) / 2, z]); };
})();

/* ===== evening in every place ===== */
/* The room, street or table is built first and painted dark blue. What an experiment adds later keeps its bright colours. */
(function () {
  const K = LAB.kit, T = THREE, w0 = LAB.where;
  LAB.where = (...a) => {
    const B = w0(...a), g = new T.Group(), seen = new Map(), dim = m => { if (!seen.has(m)) { const c = m.clone(); if (c.color) { c.color.r *= .065; c.color.g *= .105; c.color.b *= .19; } if (c.emissive) c.emissive.multiplyScalar(.2); if (c.envMapIntensity !== undefined) c.envMapIntensity *= .35; c.onBeforeCompile = m.onBeforeCompile; seen.set(m, c); } return seen.get(m); };
    B.b.build(B.g); B.scene.traverse(q => { if (q.isMesh) q.material = Array.isArray(q.material) ? q.material.map(dim) : dim(q.material); }); B.scene.background = new T.Color(0x071320); if (B.scene.fog) B.scene.fog.color.setHex(0x0a1a2c); LAB.bright = false; B.root.add(g); B.g = g; B.b = new K.Batch(); return B;
  };
})();

/* ===== parts for electromagnetic waves ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4;
  X.EC = 0xffc62e; X.BC = 0x39a8ff; /* colours of the whole chapter: electric field gold, magnetic field blue */
  X.sub = n => n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '';
  /* dark blue board */
  X.nook = (root, x, y, w, h, z = -.16) => root.add(K.mesh(K.rbox(w, h, .016, .012), X.std(0x12324f, { roughness: .9, emissive: 0x1a4a78, emissiveIntensity: .35 }), [x, y, z]));
  /* bright arrow that is cheap to move: put([x, y, z], [dx, dy, dz]) with its full length */
  X.arrow = (root, c, r = .012) => { const g = new T.Group(), m = X.std(c, { emissive: c, emissiveIntensity: .45, roughness: .4 }), a = K.mesh(K.cyl(r, r, 1, 16), m, null, null, false), h = K.mesh(new T.ConeGeometry(r * 2.7, r * 6, 22), m, null, null, false), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); g.add(a, h); root.add(g); g.put = (p, v) => { d.set(...v); const L = d.length(); g.visible = L > .004; if (!g.visible) return; const t = Math.min(r * 6, L * .5); g.position.set(...p); g.quaternion.setFromUnitVectors(up, d.normalize()); a.scale.y = Math.max(.001, L - t); a.position.y = (L - t) / 2; h.position.y = L - t / 2; h.scale.setScalar(t / (r * 6)); }; return g; };
  /* compass: round box that faces the viewer; put(angle in radians), 0 = needle up */
  X.compass = (root, p, r = .1) => { const g = new T.Group(), n = new T.Group(), half = (c, s) => { const q = K.mesh(new T.ConeGeometry(r * .17, r * .8, 4), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .35, roughness: .4 })); q.scale.z = .35; q.position.y = s * r * .4; if (s < 0) q.rotation.z = Math.PI; return q; }; g.add(K.mesh(new T.CylinderGeometry(r, r, .02, 48).rotateX(Math.PI / 2), X.std(0x0e2a44, { emissive: 0x1a4a78, emissiveIntensity: .5 })), K.mesh(new T.TorusGeometry(r, r * .09, 12, 60), X.std(0xf2b01e))); n.add(half(0xff4a3a, 1), half(0xf2f6fa, -1), K.mesh(new T.SphereGeometry(r * .09, 16, 12), X.std(0xf2b01e))); n.position.z = .022; g.add(n); g.position.set(...p); root.add(g); g.put = a => { n.rotation.z = -a; }; return g; };
  /* coloured balls on a shelf, one for each wave: carry one into the machine at gun = [x, y], or tap it. load(i) */
  X.rack = (s, root, b, L, { x, dx, y, z, gun, hint }, load) => {
    const n = L.length, mid = x + dx * (n - 1) / 2; b.add(K.rbox(dx * n + .02, .014, .09, .004), X.std(0x53687c), [mid, y - .043, z]); L.forEach((q, i) => {
      const m = K.mesh(new T.SphereGeometry(.036, 26, 18), X.std(q.c, { emissive: q.c, emissiveIntensity: .5, roughness: .35 })), home = [x + dx * i, y, z], p = home.slice(); root.add(m); X.words(root, q.t, [home[0], y - .078, z + .05], .042, '#ffffff', 'center', dx * .98);
      const g = X.grab(s, { n: q.k, kin: 'rack', r: .045, hint: i === (q.first || 0) ? hint : '', name: q.n, at: () => p, down: () => { g.go = 1; }, move: a => { p[0] = a[0]; p[1] = Math.max(y - .1, a[1]); p[2] = z; }, up: mv => { g.go = 0; if (mv && Math.hypot(p[0] - gun[0], p[1] - gun[1]) < .24) { p.splice(0, 3, ...home); g.pop = s.k; load(i); } }, tap: () => { g.fly = s.k; load(i); } });
      (s.racks = s.racks || []).push(() => { const u = g.fly === undefined ? 1 : (s.k - g.fly) / .35; if (u >= 0 && u < 1) for (let j = 0; j < 3; j++) p[j] = home[j] + ([gun[0], gun[1], z][j] - home[j]) * u; else if (!g.go) for (let j = 0; j < 3; j++) p[j] += (home[j] - p[j]) * (u < 1.3 ? 1 : .2); m.position.set(...p); });
    });
    return { put: () => s.racks.forEach(f => f()), label: { cls: 'cyan', text: () => { const g = s.held && s.held.name ? s.held : s.hot && s.hot.name ? s.hot : null; return g ? g.name : ''; }, at: v => { const g = s.held && s.held.name ? s.held : s.hot; if (g) v.set(...g.at()); else v.set(0, 0, 0); v.y += .05; }, pr: 11, lift: 6 } };
  };
  /* glowing line through many points: put([[x, y, z], ...]) */
  X.line = (root, c, n = 120, r = .008) => { const m = LAB.balls(root, n, r, c, .8); return m; };
})();

/* ===== touch the objects: grab, drag, tap ===== */
/* X.grab(s, { at() place, r size, move(p) while it is carried, tap(), down(), up(), hint, box: [half width, half height] }).
   Mouse and finger work the same way. Next to the objects the view turns as before. */
(function () {
  const K = LAB.kit, T = THREE, X = LAB.c4, E = LAB.engine, v = new T.Vector3(), w = new T.Vector3(), d = new T.Vector3(), ray = new T.Raycaster(), pl = new T.Plane(), stage = document.getElementById('stage'), lim = K.clamp; let now = null;
  X.grab = (s, g) => { s.grabs = s.grabs || []; if (!g.box) { g.ring = K.mesh(new T.TorusGeometry(1, .05, 8, 56), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false }), null, null, false); g.ring.renderOrder = 20; s.root.add(g.ring); } s.grabs.push(g); return g; };
  /* set a control from the picture: its slider or button follows */
  X.to = (s, k, val) => { if (s.P[k] === val) return; s.P[k] = val; if (s.onParam) s.onParam(k); };
  const cv = () => E.renderer.domElement, px = (x, y, z) => { const r = cv().getBoundingClientRect(); v.set(x, y, z).project(E.camera); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; };
  const hit = e => {
    const s = LAB.app.sim; if (!s || !s.grabs || e.target !== cv()) return null; const min = e.pointerType === 'touch' ? 30 : 20; let best = null, bs = 9; w.setFromMatrixColumn(E.camera.matrixWorld, 0);
    for (const g of s.grabs) { if (g.off && g.off()) continue; const p = g.at(), a = px(...p), b = px(p[0] + w.x, p[1] + w.y, p[2] + w.z), m = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = Math.abs(e.clientX - a[0]), dy = Math.abs(e.clientY - a[1]), q = g.box ? Math.max(dx / Math.max(min, m * g.box[0]), dy / Math.max(min, m * g.box[1])) : Math.hypot(dx, dy) / Math.max(min, m * g.r + 4); if (q <= 1 && q + (g.box ? 2 : 0) < bs) { best = g; bs = q + (g.box ? 2 : 0); } }
    return best;
  };
  const on = (e, p) => { const r = cv().getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, E.camera); E.camera.getWorldDirection(d); if (Math.abs(d.z) > .35) d.set(0, 0, 1); pl.setFromNormalAndCoplanarPoint(d, w.set(...p)); return ray.ray.intersectPlane(pl, v) ? [v.x, v.y, v.z] : null; };
  const hand = () => { if (LAB.app.mode === 'auto') document.getElementById('mManual').click(); LAB.app.playing = true; }, stop = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); };
  const done = (s, g) => { g.used = 1; if (g.kin) s.grabs.forEach(k => { if (k.kin === g.kin) k.used = 1; }); }, word = g => typeof g.hint === 'function' ? g.hint() : g.hint;
  const end = (e, ok) => { if (!now || e.pointerId !== now.id) return; const { g, s, moved } = now, sim = LAB.app.sim; now = null; s.held = null; cv().style.cursor = ''; if (sim === s) { if (!moved && ok && g.tap) { hand(); g.tap(); done(s, g); } else if (g.move) { if (g.up) g.up(moved); if (moved) done(s, g); } s.say(); LAB.app.syncUI(); } else s.say(); };
  stage.addEventListener('pointerdown', e => {
    if (now) { if (now.g.move) stop(e); return; } if (e.button) return; const g = hit(e); if (!g) return; const s = LAB.app.sim; now = { g, s, id: e.pointerId, x: e.clientX, y: e.clientY }; if (!g.move) return;
    stop(e); hand(); s.held = g; s.hush = 1; const p = g.at(), q = on(e, p) || p; now.p = p.slice(); now.o = p.map((c, i) => c - q[i]); if (!g.box && Math.hypot(...now.o) > g.r * 2 + .05) now.o = [0, 0, 0]; if (g.down) g.down(q); cv().style.cursor = 'grabbing';
  }, true);
  window.addEventListener('pointermove', e => {
    if (!now) { if (e.pointerType === 'mouse' && !e.buttons && LAB.app.sim) { const g = hit(e), s = LAB.app.sim; s.hot = g; const c = g ? g.move ? 'grab' : 'pointer' : ''; if (e.target === cv() && cv().style.cursor !== c) cv().style.cursor = c; } return; }
    if (e.pointerId !== now.id) return; if (!now.moved && Math.hypot(e.clientX - now.x, e.clientY - now.y) > 6) now.moved = true; if (!now.g.move) return; stop(e); if (!now.moved || now.s !== LAB.app.sim) return; const q = on(e, now.p); if (q) { LAB.app.playing = true; now.g.move(q.map((c, i) => c + now.o[i])); }
  }, true);
  window.addEventListener('pointerup', e => end(e, true), true); window.addEventListener('pointercancel', e => end(e, false), true);
  for (const n of ['touchstart', 'touchmove']) stage.addEventListener(n, e => { if (now && now.g.move) stop(e); }, { capture: true, passive: false });
  const q = new T.Quaternion();
  X.rings = s => { if (!s.grabs) return; q.copy(E.camera.quaternion || q); for (const g of s.grabs) { const m = g.ring; if (!m) continue; const hot = s.held === g || s.hot === g, o = g.off && g.off() ? 0 : hot ? .95 : g.used ? 0 : .28 + .22 * Math.sin(s.k * 4); m.visible = o > .01; if (!m.visible) continue; const p = g.at(); m.position.set(p[0], p[1], p[2]); m.quaternion.copy(q); m.scale.setScalar(g.r * (hot ? 1.12 : 1.06 + .05 * Math.sin(s.k * 4))); m.material.opacity = o; } };
  /* one small word at a time shows what can be touched next */
  X.hint = s => { const f = () => (s.grabs || []).find(g => g.hint && !g.used && word(g) && !(g.off && g.off())); return { cls: 'gold', text: () => { const g = !s.held && f(); return g ? word(g) : ''; }, at: c => { const g = f(); if (!g) return c.set(0, 0, 0); const p = g.at(); return c.set(p[0], p[1] + (g.box ? g.box[1] * .5 : g.r * 1.1), p[2]); }, pr: 12, lift: 8 }; };
})();

/* ===== the picture stays alive, and every control gives it its full time ===== */
/* In Manual an experiment goes on until it is paused. home() of a tab puts all things back to their first places. */
(function () {
  const act = LAB.act, X = LAB.c4;
  LAB.act = cfg => { if (cfg.live !== 2) return act(cfg); const make = cfg.make; return act(Object.assign({}, cfg, { make(s, B) {
    const nt = s.note, st = s.step; s.note = r => { if (s.hush) s.last = r; else nt(r); }; s.say = () => { s.hush = 0; if (s.last) nt(s.last); s.last = null; }; s.step = dt => { st(dt); if (s.done && LAB.app.mode === 'manual') { s.done = false; s.t = s.ON; } };
    const o = make(s, B), p = o.onParam, a = o.action, m = o.manual || s.manual, c = o.clear || s.clear, sy = o.sync, home = o.home || (() => { }), again = () => { s.t = s.ON; s.done = false; };
    o.onParam = k => { if (p) p(k); if (s.t) again(); }; if (a) o.action = (k, v) => { const r = a(k, v); again(); LAB.app.playing = true; return r; }; o.manual = () => { home(); m(); }; o.clear = () => { home(); c(); LAB.app.playing = true; };
    o.sync = () => { const md = LAB.app.mode; if (md === 'auto' && s.md !== 'auto' && s.md) home(); s.md = md; sy(); X.rings(s); }; if (s.grabs) o.labels = [...o.labels, X.hint(s)]; return o;
  } })); };
})();

/* ===== helpers of this lab ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4;
  X.POS = 0xff4a3a; X.NEG = 0x39a8ff; X.CUR = 0xffe14a;
  /* round plate that faces along x; face = +1 or -1 */
  X.plate = root => { const m = K.mesh(K.cyl(1, 1, .03, 60).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xc9d6e2, metalness: .5, roughness: .35, envMapIntensity: .8 })); root.add(m); m.size = r => m.scale.set(1, r, r); return m; };
  /* points spread evenly over a disc of radius r */
  X.spread = (n, r) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996, q = r * Math.sqrt((i + .5) / n); return [q * Math.cos(a), q * Math.sin(a)]; });
  /* place on a path of straight pieces, u from 0 to 1 */
  X.onPath = (P, u) => { const D = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1], p[2] - P[i][2])), L = D.reduce((a, b) => a + b, 0); let d = Math.max(0, Math.min(1, u)) * L; for (let i = 0; i < D.length; i++) { if (d <= D[i] || i === D.length - 1) { const k = D[i] ? d / D[i] : 0; return P[i].map((v, j) => v + (P[i + 1][j] - v) * k); } d -= D[i]; } };
})();

/* ===== tab: jump the gap ===== */
/* Charging and discharging with i = i0 exp(-t / tau). Both compasses stand at the same distance, just outside the plates. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, TAU = 1.3, turn = i => Math.atan(2 * i);
  LAB.act({
    nav: 'Jump the gap', title: 'A current where no charge flows?', live: 2, startLabel: 'Run', hold: 2.6, place: 'hall', cam: { target: [0, .5, 0], dir: [.06, .1, 1], w: 1.98, wNarrow: 1.98, h: 1.2 },
    explain: 'Charges run to two plates, but no charge crosses the gap. Tap the battery and watch both needles! Then carry the compasses anywhere, and pull the plates apart.',
    params: [{ key: 'g', type: 'choice', label: 'Guess: gap needle', def: '', options: P(['yes', 'turns'], ['no', 'stays']) }, { key: 'w', type: 'pad', label: 'Plates', options: P(['in', 'Charge'], ['out', 'Discharge'], ['rep', 'Repeat']) }],
    reads: [{ k: 'w', label: 'Current in the wire', c: 'amber' }, { k: 'c', label: 'Charges that cross the gap' }, { k: 'a', label: 'Needle 1', c: 'cyan' }, { k: 'b', label: 'Needle 2', c: 'net' }], table: true,
    steps: ['Guess: will the needle at the gap turn? Then tap the battery. Do any yellow balls cross the gap?', 'Tap the battery again. Which way do the needles turn now?', 'Press Repeat. Carry a compass along the wire, over the gap and far away. Where does it turn?', 'Pull the plates apart. Does the needle at the gap still turn?'],
    remember: ['No charge crosses the gap of a capacitor.', 'While the plates are charging, a compass at the gap turns as if a current flowed there.', 'In the gap the electric field is changing. This acts like a current: the displacement current.', 'When the plates are full, nothing changes any more. Then both needles go back.'],
    auto: [{ set: { on: 1, was: 0 }, say: 'Charges run to the plates. Both needles turn, also the one at the gap!' }, { set: { on: 1, was: 1 }, say: 'The plates are full. No current, no change: both needles rest.' }, { set: { on: 0, was: 1 }, say: 'Now the plates empty. Both needles turn the other way.' }],
    note: 'Model in slow motion: real plates fill in a tiny part of a second, and the effect is very weak. A needle feels mostly the piece of wire next to it.', start: { on: 0, was: 0, g: '' },
    make(s, { root, b }) {
      const y = .68, GX = .29, R = .3, cz = .36, A = X.plate(root), B = X.plate(root), o = { gx: GX }, C = [[-.5, y], [.02, y]]; A.size(R); B.size(R);
      const wl = () => [[-.2, .1, 0], [-.84, .1, 0], [-.84, y, 0], [-o.gx, y, 0]], wr = () => [[o.gx, y, 0], [.84, y, 0], [.84, .1, 0], [.2, .1, 0]], cu = X.std(0xb9703e, { emissive: 0xb9703e, emissiveIntensity: .18, roughness: .4 }); for (const q of [-1, 1]) { K.rod(b, cu, [q * .2, .1, 0], [q * .84, .1, 0], .016); K.rod(b, cu, [q * .84, .1, 0], [q * .84, y, 0], .016); for (const h of [.1, y]) b.add(new T.SphereGeometry(.016, 16, 12), cu, [q * .84, h, 0]); } const wire = [-1, 1].map(q => { const m = K.mesh(K.cyl(.016, .016, 1, 18).rotateZ(Math.PI / 2), cu); m.q = q; root.add(m); return m; });
      b.add(K.rbox(.2, .17, .16, .012), X.std(0xd8402c, { emissive: 0xd8402c, emissiveIntensity: .15 }), [-.1, .1, 0]).add(K.rbox(.2, .17, .16, .012), X.std(0x2f6fd0, { emissive: 0x2f6fd0, emissiveIntensity: .15 }), [.1, .1, 0]);
      const run = LAB.balls(root, 26, .027, X.CUR, .7), plus = LAB.balls(root, 20, .021, X.POS, .6), minus = LAB.balls(root, 20, .021, X.NEG, .6), S = X.spread(20, R * .9), ar = X.spread(9, R * .8).map(p => { const a = X.arrow(root, X.EC, .009); a.p = p; return a; }), cp = C.map(c => X.compass(root, [...c, cz], .135));
      const P0 = () => ({ on: s.P.on || 0, was: s.P.was || 0 }), time = () => LAB.app.mode === 'auto' ? s.t : s.t0 === undefined ? 99 : s.k - s.t0, cur = () => { const { on, was } = P0(), t = time(); return on === was ? 0 : (on - was) * Math.exp(-t / TAU) * Math.min(1, t / .25); }, Q = () => { const { on, was } = P0(); return on + (was - on) * Math.exp(-time() / TAU); };
      /* field of the circuit: each straight piece (the gap is a part of the top piece) like a long wire, near pieces count most. Unit: 1 = pull of the Earth */
      const SEG = [[[-.84, y], [.84, y]], [[.84, y], [.84, .1]], [[.84, .1], [-.84, .1]], [[-.84, .1], [-.84, y]]], field = c => { let bx = 0, by = 0, W = 0; for (const [p, q] of SEG) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], u = K.clamp((c[0] - p[0]) * d[0] + (c[1] - p[1]) * d[1], 0, L), hx = c[0] - p[0] - d[0] * u, hy = c[1] - p[1] - d[1] * u, r2 = hx * hx + hy * hy + cz * cz, w = r2 ** -6; bx += w * d[1] * cz / r2; by -= w * d[0] * cz / r2; W += w; } const k = 2 * cz / W; return [bx * k, by * k]; };
      const dir = j => { const f = field(C[j]), i = cur(); return Math.atan2(1 + f[0] * i, f[1] * i); }, dev = j => dir(j) - Math.PI / 2, say = j => { const d = dev(j); return Math.abs(d) < .09 ? 'rests' : Math.abs(d) < .45 ? d > 0 ? 'a little down' : 'a little up' : Math.abs(d) > 2.4 ? 'turns round' : d > 0 ? 'turns down' : 'turns up'; }, place = j => { const [x, h] = C[j]; return Math.abs(h - y) < .14 && Math.abs(x) < o.gx - .02 ? 'at the gap' : Math.abs(h - y) < .14 || Math.abs(Math.abs(x) - .84) < .14 || h < .22 ? 'at the wire' : 'away from it'; };
      X.grab(s, { n: 'battery', r: .2, hint: '✋ tap me', at: () => [0, .1, .08], tap: () => s.action('w', s.P.on && s.t0 !== undefined || Q() > .5 ? 'out' : 'in') });
      C.forEach((c, j) => X.grab(s, { n: 'compass' + (j + 1), r: .15, hint: j ? '✋ carry me' : '', at: () => [c[0], c[1], cz], move: p => { c[0] = K.clamp(p[0], -.84, .84); c[1] = K.clamp(p[1], .16, .98); } }));
      [-1, 1].forEach(q => X.grab(s, { n: 'plate' + (q < 0 ? 1 : 2), kin: 'plate', box: [.06, .3], hint: q < 0 ? '✋ pull the plate' : '', at: () => [q * o.gx, y, 0], move: p => { o.gx = K.clamp(q * p[0], .09, .5); } }));
      const set = on => { s.P.was = 1 - on; s.P.on = on; s.t0 = s.k; };
      return {
        tmax: 7.5, cur, charge: Q, angles: () => [dev(0), dev(1)], gap: () => o.gx, places: () => [place(0), place(1)], says: () => [say(0), say(1)], clock: () => Math.abs(cur()) > .03 ? cur() > 0 ? 'charging' : 'discharging' : Q() > .5 ? 'plates full' : 'plates empty', home() { o.gx = GX; C[0].splice(0, 2, -.5, y); C[1].splice(0, 2, .02, y); s.rep = 0; }, manual() { Object.assign(s.P, { on: 0, was: 0, g: '' }); s.t0 = undefined; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; Object.assign(s.P, { on: 0, was: 0 }); s.t0 = undefined; },
        action(k, v) { s.rep = v === 'rep' ? 1 : 0; const on = v === 'rep' ? Q() > .5 ? 0 : 1 : v === 'in' ? 1 : 0; if (Math.abs(Q() - on) < .08) { s.P.was = s.P.on = on; s.t0 = undefined; return; } set(on); s.note([on ? 'charging' : 'discharging', place(1), 'none', on ? 'down' : 'up']); },
        sync() {
          if (s.rep && LAB.app.mode !== 'auto' && s.k - s.t0 > 3) set(1 - s.P.on);
          const i = cur(), q = Q(), gx = o.gx; A.position.set(-gx, y, 0); B.position.set(gx, y, 0); wire.forEach(m => { m.scale.x = .84 - gx; m.position.set(m.q * (.84 + gx) / 2, y, 0); }); cp.forEach((c, j) => { c.position.set(C[j][0], C[j][1], cz); c.put(dir(j)); }); const f = q * 2.6, L = [], l1 = wl(), l2 = wr(); for (let n = 0; n < 13; n++) { const u = (((n / 13 + f) % 1) + 1) % 1; L.push(X.onPath(l1, u), X.onPath(l2, u)); } run.put(L);
          const N = Math.round(q * 20); plus.put(S.slice(0, N).map(p => [-gx + .03, y + p[0], p[1]])); minus.put(S.slice(0, N).map(p => [gx - .03, y + p[0], p[1]])); ar.forEach(a => { const l = Math.min(.46, 2 * gx - .07) * q; a.put([-l / 2, y + a.p[0], a.p[1] - .04], [l, 0, 0]); });
        },
        read() {
          const i = cur(), go = Math.abs(i) > .03, full = Q() > .5, auto = LAB.app.mode === 'auto', g = s.P.g, w1 = say(0), w2 = say(1), n = (w1 !== 'rests') + (w2 !== 'rests'), gap = [0, 1].some(j => place(j) === 'at the gap' && [w1, w2][j] !== 'rests'), been = s.t0 !== undefined || auto;
          const v = go ? n === 0 ? Math.abs(i) < .2 ? ['equation', 'The current gets weak', 'The plates are nearly done. So the needles go back.'] : ['equation', 'These needles do not turn', 'Here the field of the current is too weak, or it runs along the needle. Carry a compass to the top wire or to the gap.'] : !gap ? ['equation', 'The needle feels the current', 'Around every current there is a magnetic field. Now carry a compass in front of the gap!'] : i > 0 ? ['equation rest', g === 'yes' && !auto ? 'Right guess: it turns too!' : n === 2 ? 'Both needles turn!' : 'The needle at the gap turns!', 'No charge crosses the gap. But the electric field there grows, and this acts like a current.'] : ['equation rest', 'Now they turn the other way', 'The field between the plates shrinks. This acts like a current in the other direction.'] : full ? ['equation', 'Full: both needles rest', 'The field is strong, but it does not change any more. So there is no current, not even in the gap.'] : ['equation', been ? 'Empty: both needles rest' : 'Two needles, one gap', g === '' && !auto ? 'Nothing crosses the gap. Will the needle there turn when charges run to the plates? Guess, then tap the battery.' : 'Tap the battery and watch both needles.'];
          return { r: { w: go ? i > 0 ? 'flows' : 'flows back' : 'none', c: 'none', a: w1, b: w2 }, verdict: v, table: LAB.rec(s, ['Plates', 'Needle 2 is', 'Cross the gap', 'Direction'], 'Charge once') };
        },
        labels: [{ cls: 'gold', text: () => '1: ' + place(0), at: v => v.set(C[0][0], C[0][1] - .16, cz), pr: 8, lift: -10 }, { cls: 'cyan', text: () => '2: ' + place(1), at: v => v.set(C[1][0], C[1][1] - .16, cz), pr: 9, lift: -10 }, { text: 'battery', at: v => v.set(0, .1, .1), pr: 6, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: growing field ===== */
/* i_d = eps0 A dE/dt. Model units: growth of the field = i / A, area 1, 2 or 3, so growth x area = i. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, r0 = .235, grow = p => p.i / p.a;
  LAB.act({
    nav: 'Growing field', title: 'The current made of a field', live: 2, startLabel: 'Run', hold: 2.6, place: 'hall', cam: { target: [.02, .54, 0], dir: [.16, .1, 1], w: 1.96, wNarrow: 2.1, h: 1.2 },
    explain: 'While current flows, the electric field in the gap grows: the gold arrows. Pull the yellow column up to set the current. Pull the rim of the plates to make them larger. What does the gap do?',
    params: [{ key: 'i', type: 'range', label: 'Current in the wire', min: 0, max: 5, step: 1, dec: 0, unit: 'A', def: 2 }, { key: 'a', type: 'range', label: 'Area of the plates', min: 1, max: 3, step: 1, dec: 0, unit: '', def: 1 }, { key: 'g', type: 'choice', label: 'Guess: large plates give', def: '', options: P(['less', 'less'], ['same', 'the same'], ['more', 'more']) }],
    reads: [{ k: 'w', label: 'Current in the wire', c: 'cyan' }, { k: 'f', label: 'Field grows by', c: 'amber' }, { k: 'a', label: 'Area of the plates' }, { k: 'd', label: 'Displacement current', c: 'net' }], table: true,
    steps: ['Pull the yellow column up and down. How fast do the gold arrows grow?', 'Compare the two columns. Can you make them different?', 'Guess: will larger plates change the displacement current?', 'Pull the rim of the plates outwards. Look at the growth and at the area.'],
    remember: ['A changing electric field acts like a current: the displacement current.', 'It is as large as the current in the wire. So the current has no hole at the gap.', 'Fast growth or a large area: both make the displacement current larger.', 'No change of the field, no displacement current.'],
    auto: [{ set: { i: 2, a: 1 }, say: '2 A in the wire: the field grows, and the gap counts 2 A too.' }, { set: { i: 4, a: 1 }, say: '4 A: the field grows twice as fast.' }, { set: { i: 4, a: 2 }, say: 'Large plates: slower growth, but twice the area. Again 4 A.' }, { set: { i: 0, a: 1 }, say: 'No current: the field does not change, so nothing in the gap.' }],
    note: 'Growth and area are in model units. The rule is growth × area = current. In real units: i = ε₀ · A · (change of E per second).', start: { i: 2, a: 1, g: '' },
    make(s, { root, b }) {
      const o = {}, cx = -.44, y = .6, gx = .25, A = X.plate(root), B = X.plate(root), cu = X.std(0xb9703e, { emissive: 0xb9703e, emissiveIntensity: .18, roughness: .4 }); K.rod(b, cu, [-.95, y, 0], [cx - gx, y, 0], .016); K.rod(b, cu, [cx + gx, y, 0], [.16, y, 0], .016); K.rod(b, cu, [.16, y, 0], [.16, .02, 0], .016); K.rod(b, cu, [-.95, y, 0], [-.95, .02, 0], .016);
      const SP = X.spread(24, r0 * Math.sqrt(3) * .9), ar = SP.map((p, i) => { const a = X.arrow(root, X.EC, .012); a.p = p; a.n = i; return a; }), run = LAB.balls(root, 12, .027, X.CUR, .7), xs = [.42, .76], H = .13, y0 = .14; X.nook(root, .6, .53, .74, .94, -.2); b.add(K.rbox(.78, .05, .26, .01), X.std(0x8d5b30), [.6, y0 - .03, 0]);
      const bar = (x, c) => { const m = K.mesh(K.rbox(.22, 1, .18, .012), X.std(c, { emissive: c, emissiveIntensity: .25, roughness: .4 })); root.add(m); return v => { const h = Math.max(.008, v * H); m.scale.y = h; m.position.set(x, y0 + h / 2, 0); }; }, b1 = bar(xs[0], X.CUR), b2 = bar(xs[1], 0xff9a2e), lv = K.mesh(K.rbox(.72, .01, .01, .003), new T.MeshBasicMaterial({ color: 0xffffff }), [.6, 0, .11], null, false); root.add(lv);
      xs.forEach((x, j) => X.grab(s, { n: 'column' + (j + 1), kin: 'column', r: .09, hint: j ? '' : '✋ pull up', at: () => [x, y0 + (o.i === undefined ? s.P.i : o.i) * H, .09], move: p => X.to(s, 'i', K.clamp(Math.round((p[1] - y0) / H), 0, 5)) }));
      [-1, 1].forEach(q => X.grab(s, { n: 'rim' + (q < 0 ? 1 : 2), kin: 'rim', r: .05, hint: q < 0 ? '✋ pull the rim' : '', at: () => [cx + q * gx, y + (o.r || r0), 0], move: p => X.to(s, 'a', K.clamp(Math.round((Math.max(0, p[1] - y) / r0) ** 2), 1, 3)) }));
      return {
        tmax: 5, growth: () => grow(s.P), id: () => grow(s.P) * s.P.a, clock: () => s.P.i + ' A', onParam(k) { if (k !== 'g') s.note([s.P.i + ' A', LAB.num(grow(s.P), 1) + ' per s', s.P.a + '', s.P.i + ' A']); }, clear() { s.rows.length = 0; s.P.g = ''; }, manual() { Object.assign(s.P, { i: 2, a: 1, g: '' }); s.reset(); LAB.app.playing = true; },
        sync() {
          const p = s.P, r = LAB.glide(o, 'r', r0 * Math.sqrt(p.a), .001); A.size(r); B.size(r); A.position.set(cx - gx, y, 0); B.position.set(cx + gx, y, 0); const e = Math.min(1, grow(p) * s.t / 25), l = .05 + .39 * e; ar.forEach(a => { const on = Math.hypot(...a.p) < r * .93; a.put([cx - l / 2, y + a.p[0], a.p[1]], on ? [l, 0, 0] : [0, 0, 0]); }); const v = LAB.glide(o, 'i', p.i, .004); b1(v); b2(v); lv.position.y = y0 + v * H; lv.visible = v > .1;
          const f = s.k * p.i * .07; run.put(p.i ? Array.from({ length: 12 }, (_, n) => { const u = (n / 12 + f) % 1; return u < .5 ? X.onPath([[-.95, .02, 0], [-.95, y, 0], [cx - gx, y, 0]], u * 2) : X.onPath([[cx + gx, y, 0], [.16, y, 0], [.16, .02, 0]], u * 2 - 1); }) : []);
        },
        read() {
          const p = s.P, g = grow(p), A0 = p.a, auto = LAB.app.mode === 'auto';
          const v = p.i === 0 ? ['equation', 'No current, no change', 'The field keeps its strength. So the displacement current is zero, too.'] : p.a > 1 ? ['equation rest', p.g === '' || auto ? 'Larger plates: still the same' : p.g === 'same' ? 'Right guess: still the same' : 'It stays the same', `The field grows more slowly, but over ${p.a === 2 ? 'twice' : 'three times'} the area: ${LAB.num(p.i / p.a, 2)} × ${p.a} = ${p.i} A.`] : ['equation', 'Both columns are equal', `The field grows by ${LAB.num(g, 1)} each second. This acts like a current of ${p.i} A in the gap. ${p.g === '' && !auto ? 'What will larger plates do? Guess!' : 'Now pull the rim of the plates.'}`];
          return { r: { w: p.i + ' A', f: LAB.num(g, 1) + ' per second', a: A0 + ['', ' (double)', ' (triple)'][A0 - 1], d: p.i + ' A' }, verdict: v, table: LAB.rec(s, ['Wire', 'Field grows', 'Area', 'Gap'], 'Set a current') };
        },
        labels: [{ cls: 'gold', text: 'electric field', at: v => v.set(cx, y - r0 * Math.sqrt(s.P.a) - .05, .1), pr: 7, lift: 0 }, { text: 'wire', at: v => v.set(xs[0], y0 - .03, .15), pr: 8, lift: 0 }, { cls: 'gold', text: 'gap', at: v => v.set(xs[1], y0 - .03, .15), pr: 8, lift: 0 }, { text: () => s.P.i + ' A = ' + s.P.i + ' A', at: v => v.set(.6, y0 + s.P.i * H, .1), pr: 9, lift: 16 }]
      };
    }
  });
})();

/* ===== tab: where is it strongest ===== */
/* Plates of radius R = 10 cm, i = 5 A. Inside B = mu0 i r / (2 pi R^2), outside B = mu0 i / (2 pi r). At the edge 10 microtesla. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, MU = 4e-7 * Math.PI, I = 5, R = .1, B = cm => { const r = cm / 100; return 1e6 * (r <= R ? MU * I * r / (2 * Math.PI * R * R) : MU * I / (2 * Math.PI * r)); }, ST = 2.5, N = 13, x0 = -.3, SC = .0295, X0 = cm => x0 + cm * SC;
  LAB.act({
    nav: 'Strongest place', title: 'Carry the compass outwards', live: 2, startLabel: 'Run', hold: 2.8, place: 'study', cam: { target: [0, .6, 0], dir: [.01, .06, 1], w: 1.5, wNarrow: 1.4, h: 1.16 },
    explain: 'You see the plates from the front. Grab the compass and carry it anywhere: it leaves green arrows that show the magnetic field. Each column shows its strength. Where is it strongest?',
    params: [{ key: 'g', type: 'choice', label: 'Guess: strongest', def: '', options: P(['mid', 'in the middle'], ['edge', 'at the edge'], ['far', 'far outside']) }, { key: 'r', type: 'range', label: 'Distance', min: 0, max: 30, step: .5, dec: 1, unit: 'cm', def: 0 }],
    reads: [{ k: 'r', label: 'Distance', c: 'cyan' }, { k: 'p', label: 'The compass is' }, { k: 'b', label: 'Magnetic field', c: 'net' }, { k: 'm', label: 'Places measured', c: 'amber' }], table: true,
    steps: ['Guess where the field is strongest. Does the needle turn in the exact middle?', 'Carry the compass outwards, past the edge at 10 cm. Watch the columns and the arrows.', 'Carry it once around the middle. What shape do the green arrows make?', 'Tap the compass to wipe the arrows away. Then draw your own picture of the field.'],
    remember: ['In the exact middle the magnetic field is zero.', 'Inside the gap it grows evenly up to the edge: twice the distance, twice the field.', 'It is strongest at the edge of the plates.', 'Outside it falls, just like around a wire: twice the distance, half the field.'],
    auto: [{ set: { r: 0, n: 1 }, say: 'In the middle the needle rests: no magnetic field.' }, { set: { r: 10, n: 5 }, say: 'Up to the edge the columns grow evenly.' }, { set: { r: 30, n: 13 }, say: 'Outside they fall again. So the edge is the strongest place.' }],
    note: 'Plates with a radius of 10 cm, charged with 5 A. Without current the needle points to the right. 1 µT is a millionth of a tesla.', start: { r: 0, g: '' },
    make(s, { root, b }) {
      const o = { p: [x0, .86], A: [] }, got = new Set(), y = .86, RR = 10 * SC, y0 = .1, H = .05, idx = () => Math.round(s.P.r / ST), auto = () => LAB.app.mode === 'auto', has = i => auto() ? i < (s.P.n || 1) : got.has(i);
      root.add(K.mesh(new T.CircleGeometry(RR, 72), X.std(0x3d5a74, { roughness: .6, emissive: 0x3d5a74, emissiveIntensity: .25 }), [x0, y, -.12], null, false)); b.add(new T.TorusGeometry(RR, .012, 12, 90), X.std(0xc9d6e2, { emissive: 0xc9d6e2, emissiveIntensity: .2 }), [x0, y, -.11]).add(K.cyl(.012, .012, y - RR, 14), M.steel(), [x0, (y - RR) / 2, -.13]); X.spread(14, RR * .86).forEach(p => b.add(new T.ConeGeometry(.02, .05, 18).rotateX(Math.PI / 2), X.std(X.EC, { emissive: X.EC, emissiveIntensity: .5 }), [x0 + p[0], y + p[1], -.07]));
      b.add(K.rbox(30 * SC + .14, .03, .2, .008), X.std(0x8d5b30), [X0(15), y0 - .015, .05]).add(K.rbox(30 * SC + .05, .012, .012, .004), X.std(0x6f8aa0), [X0(15), y, -.03]); const cols = Array.from({ length: N }, (_, i) => { const c = i * ST === 10 ? 0xff9a2e : i * ST < 10 ? 0x39a8ff : 0x2fd0a0, m = K.mesh(K.rbox(.066, 1, .13, .008), X.std(c, { emissive: c, emissiveIntensity: .25, roughness: .4 })); root.add(m); return m; }), comp = X.compass(root, [x0, y, .17], .1), print = Array.from({ length: 48 }, () => X.arrow(root, 0x7dffa0, .007)), edge = K.mesh(K.rbox(.006, y - y0 - .02, .006, .002), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 }), [X0(10), (y + y0) / 2, -.06], null, false); root.add(edge);
      /* the field runs in circles around the middle; the compass leaves an arrow every few centimetres */
      const at = p => { const dx = p[0] - x0, dy = p[1] - y, d = Math.hypot(dx, dy), v = B(Math.min(40, d / SC)); return d < 1e-4 ? [0, 0] : [-dy / d * v, dx / d * v]; }, mark = () => { const p = o.p, f = at(p); if (Math.hypot(...f) < 1 || o.A.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < .078)) return; o.A.push([p[0], p[1], ...f]); if (o.A.length > 48) o.A.shift(); };
      X.grab(s, { n: 'compass', r: .115, hint: '✋ carry me', at: () => [o.p[0], o.p[1], .17], move: p => { const a = o.p, n = [K.clamp(p[0], -.68, .585), K.clamp(p[1], .28, 1.1)], k = Math.max(1, Math.ceil(Math.hypot(n[0] - a[0], n[1] - a[1]) / .04)); for (let i = 1; i <= k; i++) { o.p = [a[0] + (n[0] - a[0]) * i / k, a[1] + (n[1] - a[1]) * i / k]; mark(); } X.to(s, 'r', Math.min(30, Math.round(Math.hypot(n[0] - x0, n[1] - y) / SC * 2) / 2)); }, tap: () => { o.A = []; } });
      return {
        tmax: 5, B: () => B(s.P.r), measured: () => got.size, marks: () => o.A, home() { o.p = [x0, y]; o.A = []; }, clock: () => LAB.num(s.P.r, 1) + ' cm', onParam(k) { if (k === 'r') { if (!s.held) o.p = [X0(s.P.r), y]; const a = s.at || 0, z = idx(); for (let i = Math.min(a, z); i <= Math.max(a, z); i++) got.add(i); s.at = z; s.note([LAB.num(s.P.r, 1) + ' cm', s.P.r < 10 ? 'inside' : s.P.r > 10 ? 'outside' : 'at the edge', LAB.num(B(s.P.r), 1) + ' µT']); } }, manual() { Object.assign(s.P, { r: 0, g: '' }); got.clear(); got.add(0); s.at = 0; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; got.clear(); got.add(idx()); s.at = idx(); s.P.g = ''; },
        sync() { if (auto()) o.p = [X0(s.P.r), y]; const e = s.held ? 1 : .2, c = comp.position; c.x += (o.p[0] - c.x) * e; c.y += (o.p[1] - c.y) * e; if (Math.hypot(o.p[0] - c.x, o.p[1] - c.y) < .0006) c.set(o.p[0], o.p[1], .17); const f = at([c.x, c.y]); comp.put(Math.atan2(5 + f[0], f[1])); print.forEach((m, i) => { const q = o.A[i]; if (!q) return m.put([0, 0, 0], [0, 0, 0]); const g = Math.hypot(q[2], q[3]), l = (.03 + .007 * g) / g; m.put([q[0] - q[2] * l / 2, q[1] - q[3] * l / 2, .09], [q[2] * l, q[3] * l, 0]); }); cols.forEach((m, i) => { const h = Math.max(.006, H * LAB.glide(o, 'h' + i, has(i) ? B(i * ST) : 0, .01)); m.scale.y = h; m.position.set(X0(i * ST), y0 + h / 2, .05); m.material.emissiveIntensity = i === idx() ? .7 : .2; }); },
        read() {
          const p = s.P, v = B(p.r), e = Math.abs(p.r - 10) < .8, n = auto() ? s.P.n || 1 : got.size, past = auto() ? n > 5 : [...got].some(i => i > 4), g = p.g, seenEdge = auto() ? n >= 5 : got.has(4);
          const w = p.r < 1 ? ['equation', 'In the middle: nothing', g === '' && !auto() ? 'The needle rests. Guess where the field is strongest, then carry the compass outwards.' : 'The needle rests. Carry the compass outwards.'] : e ? ['equation rest', past && g !== '' && !auto() ? g === 'edge' ? 'Right guess: strongest at the edge' : 'Here it is strongest: the edge' : 'The edge of the plates', `${LAB.num(v, 1)} µT. Up to here the field grew. ${past ? 'Everywhere else it is weaker.' : 'What happens outside?'}`] : p.r < 10 ? ['equation', 'Inside: the field grows', 'The compass now goes around a larger part of the growing electric field. So it feels more.'] : ['equation rest', 'Outside: the field falls', `${seenEdge ? 'The edge was the strongest place. ' : ''}All of the displacement current is inside now, and the compass only moves away from it.`];
          return { r: { r: LAB.num(p.r, 1) + ' cm', p: p.r < 1 ? 'in the middle' : e ? 'at the edge' : p.r < 10 ? 'inside' : 'outside', b: LAB.num(v, 1) + ' µT', m: Math.min(N, n) + ' of 13' }, verdict: w, table: LAB.rec(s, ['Distance', 'Place', 'Field'], 'Move once') };
        },
        labels: [{ cls: 'gold', text: 'gap, from the front', at: v => v.set(x0 + .04, y + RR + .03, -.1), pr: 7, lift: 0 }, { text: 'middle', at: v => v.set(X0(0), y0 - .03, .17), pr: 8, lift: 0 }, { cls: 'gold', text: 'edge', at: v => v.set(X0(10), y0 - .03, .17), pr: 8, lift: 0 }, { cls: 'net', text: 'far outside', at: v => v.set(X0(26), y0 - .03, .17), pr: 7, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'The hidden current', place: 'stage', note: 'Think of the field in the gap: does it change?', explain: 'Five short tasks about the current in the gap.',
  params: [{ key: 'i', type: 'range', label: 'In the gap', min: 0, max: 6, step: 1, dec: 0, unit: 'A', def: 0 }, { key: 'z', type: 'range', label: 'In the gap', min: 0, max: 6, step: 1, dec: 0, unit: 'A', def: 6 }, { key: 'c', type: 'choice', label: 'It is made by', options: LAB.pick('moving charges', 'the changing field', 'the battery') }, { key: 'p', type: 'choice', label: 'Strongest', options: LAB.pick(['the middle', 'middle'], ['the edge', 'edge'], ['far outside', 'far outside']) }, { key: 'b', type: 'range', label: 'Magnetic field', min: 0, max: 16, step: 1, dec: 0, unit: 'µT', def: 0 }],
  missions: {
    1: { n: 'Wire and gap', q: 'A current of 4 A charges two plates. How large is the displacement current between them?', use: ['i'], check: P => P.i === 4 || 'The current has no hole at the gap. Compare it with the wire.', eff: 'In the gap it is as large as in the wire: 4 A.' },
    2: { n: 'The plates are full', q: 'The capacitor is full. The field between the plates is strong, but it stays the same. How large is the displacement current now?', use: ['z'], check: P => P.z === 0 || 'A strong field is not enough. It must change.', eff: 'No change, no displacement current: 0 A.' },
    3: { n: 'Who does it?', q: 'No charge crosses the gap, and yet a compass turns there while the plates charge. What makes the displacement current?', use: ['c'], check: P => P.c === 'the changing field' || (P.c === 'moving charges' ? 'No charge moves across the gap.' : 'The battery stands far away. What changes in the gap itself?'), eff: 'The electric field in the gap changes. This acts like a current.' },
    4: { n: 'Carry the compass', q: 'You carry a compass from the middle of the gap to far outside the plates. Where does it turn most?', use: ['p'], check: P => P.p === 'the edge' || (P.p === 'the middle' ? 'In the middle the needle rests.' : 'Outside the field gets weaker and weaker.'), eff: 'At the edge of the plates the magnetic field is strongest.' },
    5: { n: 'Half way', q: 'At the edge of the plates the magnetic field is 8 µT. How large is it half way between the middle and the edge?', use: ['b'], check: P => P.b === 4 || (P.b === 2 ? 'Inside, the field grows evenly with the distance. Half the distance gives half the field.' : P.b === 16 ? 'It is weaker inside, not stronger.' : 'Inside: half the distance, half the field.'), eff: 'Half the distance, half the field: 4 µT.' }
  },
  steps: ['Read the mission.', 'Ask: does the electric field change?', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Gap and wire: the same current.', 'A changing electric field acts like a current.', 'No change, no displacement current.', 'The magnetic field is strongest at the edge.'],
  auto: [{ set: { m: 1, i: 2 }, say: 'Less than in the wire? No, the current has no hole.' }, { set: { m: 1, i: 4 }, say: '4 A in the wire, 4 A in the gap. Correct.' }, { set: { m: 3, c: 'the changing field' }, say: 'The electric field in the gap changes. That is the secret.' }]
}, { 1: [['wire', 'current', 'flows'], ['plates', 'charging', ''], ['gap', '4 A', 'the same']], 2: [['field', 'strong', ''], ['change', 'none', 'it stays'], ['gap', '0 A', '']], 3: [['charges', 'none', 'cross the gap'], ['compass', 'turns', ''], ['reason', 'field', 'it changes']], 4: [['start', 'middle', ''], ['end', 'far outside', ''], ['strongest', 'edge', '']], 5: [['at the edge', '8 µT', ''], ['distance', 'one half', ''], ['field', '4 µT', '']] }, { i: ' A', z: ' A', b: ' µT' });
