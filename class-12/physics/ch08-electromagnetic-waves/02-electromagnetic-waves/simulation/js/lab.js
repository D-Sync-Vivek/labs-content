/* Electromagnetic waves, sources and nature (Class 12): a shaking charge, E and B at right angles, no air needed and five missions. */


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
/* ===== tab: shake a charge ===== */
/* The field line of a charge is a rope. Only an accelerated charge sends a kink along it; the kink runs with one fixed speed. */
/* Shaken by hand: o.H keeps the last places of the charge, and the line at x shows the place of (x - x0) / V seconds ago. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, x0 = -.74, XL = .74, V = .55, AMP = .17, F = v => .28 + .14 * v, y0 = .6, DT = 1 / 60, MAX = 420;
  LAB.act({
    nav: 'Shake a charge', title: 'How is a wave born?', live: 2, startLabel: 'Run', hold: 3.2, place: 'hall', cam: { target: [0, .56, 0], dir: [.02, .06, 1], w: 1.92, wNarrow: 1.9, h: 1.14 },
    explain: 'The red charge holds a field line like a long rope. Grab the charge and shake it up and down! When your wave arrives, the lamp lights up. You can also carry the lamp closer.',
    params: [{ key: 'g', type: 'choice', label: 'My guess: a wave comes from', def: '', options: P(['rest', 'rest'], ['steady', 'steady'], ['shake', 'shaking']) }, { key: 'm', type: 'choice', label: 'Let the charge move by itself', def: 'rest', options: P(['rest', 'rests'], ['steady', 'moves steadily'], ['shake', 'shakes']) }, { key: 'v', type: 'range', label: 'Shakes per second', min: 1, max: 5, step: 1, dec: 0, unit: '', def: 2, show: s => s.P.m === 'shake' }],
    reads: [{ k: 'm', label: 'The charge', c: 'amber' }, { k: 'w', label: 'On the line' }, { k: 'l', label: 'The lamp', c: 'net' }, { k: 'd', label: 'Each wave is', c: 'cyan' }], table: true,
    steps: ['Grab the red charge and shake it. Watch your own wave run to the lamp.', 'Move it very slowly and evenly. Does the lamp still light up?', 'Tap the charge for one single kick. Carry the lamp closer and try again.', 'Let the charge shake by itself. Shake faster: what happens to the waves?'],
    remember: ['A charge at rest makes no wave. A steadily moving charge makes no wave either.', 'A charge that shakes, so is accelerated, sends out an electromagnetic wave.', 'The wave has the same frequency as the shaking charge.', 'In a radio mast electrons shake up and down millions of times per second.'],
    auto: [{ set: { m: 'rest' }, say: 'The charge rests. The line is still, and the lamp stays dark.' }, { set: { m: 'steady' }, say: 'It moves steadily. The whole line moves along: no wave.' }, { set: { m: 'shake', v: 2 }, say: 'It shakes! A wave runs along the line and reaches the lamp.' }, { set: { m: 'shake', v: 5 }, say: 'Faster shaking: more waves, and each one is shorter.' }],
    note: 'Model: the field line is drawn as a rope, and everything happens very slowly. A real wave would be at the lamp at once.', start: { m: 'rest', g: '', v: 2 },
    make(s, { root, b }) {
      const o = { t0: 0, x1: XL, H: [], n: 0, y: 0, to: 0, kick: -9, A: [], turns: [], lit: 0 }, N = 420, line = LAB.balls(root, N, .0125, X.EC, .75), q = K.mesh(new T.SphereGeometry(.085, 40, 28), X.std(0xff4a3a, { roughness: .3, emissive: 0xff2a1a, emissiveIntensity: .25 })), plus = [K.mesh(K.rbox(.07, .018, .01, .003), new T.MeshBasicMaterial({ color: 0xffffff })), K.mesh(K.rbox(.018, .07, .01, .003), new T.MeshBasicMaterial({ color: 0xffffff }))]; root.add(q, ...plus);
      const L = new T.Group(), lb = new K.Batch(), bm = new T.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffc93a, emissiveIntensity: 0, roughness: .2 }), halo = K.mesh(new T.PlaneGeometry(.7, .7), new T.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: K.canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }) }), [.06, y0, .05], null, false); halo.renderOrder = 7; root.add(L); lb.add(K.cyl(.014, .014, y0 - .1, 16), M.steel(), [.06, (y0 - .1) / 2, 0]).add(K.cyl(.04, .04, .06, 24), M.steel(), [.06, y0 - .1, 0]).add(K.cyl(.1, .11, .02, 40), X.std(0x3a5068), [.06, .01, 0]); lb.build(L); L.add(K.mesh(new T.SphereGeometry(.085, 36, 26), bm, [.06, y0, 0]), halo);
      b.add(K.rbox(.02, .64, .02, .004), X.std(0x3a5068), [x0 - .12, y0, -.03]).add(K.cyl(.1, .11, .02, 40), X.std(0x3a5068), [x0 - .12, .01, -.03]).add(K.cyl(.012, .012, y0 - .32, 14), X.std(0x3a5068), [x0 - .12, (y0 - .32) / 2, -.03]);
      const tt = () => s.k - o.t0, arrive = () => (o.x1 - x0) / V, own = () => s.P.m === 'hand', past = a => { const i = o.H.length - 1 - a / DT; if (i <= 0) return o.H.length ? o.H[0] : 0; const j = Math.floor(i), f = i - j; return o.H[j] + ((o.H[j + 1] === undefined ? o.H[j] : o.H[j + 1]) - o.H[j]) * f; };
      const disp = (x, t) => { const p = s.P; if (p.m === 'hand') return past((x - x0) / V); if (p.m === 'rest') return 0; if (p.m === 'steady') return -.2 + .4 * Math.min(1, t / 6.5); const u = t - (x - x0) / V; return u > 0 ? AMP * Math.min(1, u * 3) * Math.sin(2 * Math.PI * F(p.v) * u) : 0; };
      /* the hand takes over: the line keeps the shape that it has now */
      const take = () => { if (own()) return; const t = tt(), H = []; for (let i = MAX; i >= 0; i--) H.push(disp(x0 + V * i * DT, t)); o.H = H; o.y = o.to = H[H.length - 1]; o.n = Math.floor(s.k / DT); s.P.m = 'hand'; o.turns = []; o.A = []; o.was = 0; o.lit = 0; o.told = 0; };
      const run = () => { const n = Math.floor(s.k / DT); if (n - o.n > 60) o.n = n - 60; while (o.n < n) { o.n++; const u = (o.n * DT - o.kick) / .55, aim = u > 0 && u < 1 ? .2 * Math.sin(Math.PI * u) : o.to; o.y += (aim - o.y) * .3; o.H.push(o.y); if (o.H.length > MAX + 1) o.H.shift(); const a = past(arrive() + 4 * DT), c = past(arrive()), e = past(arrive() + 2 * DT), acc = Math.abs(a - 2 * e + c) / (4 * DT * DT); o.lit += ((acc > .5 ? 1 : 0) - o.lit) * (acc > .5 ? .25 : .035); const m = o.H.length, v = o.H[m - 1] - o.H[m - 3], z = Math.abs(v) < .003 ? 0 : Math.sign(v); if (z && z !== o.was) { o.was = z; o.turns.push(o.n * DT); } } o.turns = o.turns.filter(t => s.k - t < 2.5); if (o.lit > .5 && !o.told) { o.told = 1; s.note(['your hand', 'yes', 'lights up']); } };
      const rate = () => o.turns.length / 2 / 2.5;
      X.grab(s, { n: 'charge', r: .1, hint: '✋ shake me', at: () => [x0, q.position.y, 0], down: take, move: p => { take(); o.to = K.clamp(p[1] - y0, -.3, .3); }, tap: () => { take(); o.to = 0; o.kick = s.k; } });
      X.grab(s, { n: 'lamp', r: .1, hint: '✋ carry me', at: () => [o.x1 + .06, y0, 0], move: p => { o.x1 = K.clamp(p[0] - .06, -.35, XL); } });
      return {
        tmax: 8, lit: t => own() ? o.lit > .3 : s.P.m === 'shake' && t > arrive(), disp, hand: () => ({ y: o.y, lit: o.lit, x1: o.x1, rate: rate() }), len: () => V / F(s.P.v), clock: () => ({ rest: 'at rest', steady: 'steady', shake: 'shaking', hand: 'in your hand' })[s.P.m], home() { o.x1 = XL; if (s.P && own()) s.P.m = 'rest'; }, onParam(k) { if (k !== 'g') { o.t0 = s.k; if (k === 'm' || s.P.m === 'shake') s.note([({ rest: 'rests', steady: 'moves steadily', shake: 'shakes, ' + s.P.v })[s.P.m], s.P.m === 'shake' ? 'yes' : 'no', s.P.m === 'shake' ? 'lights up' : 'dark']); } }, fresh() { o.t0 = s.k; },
        sync() { if (own()) run(); if (o.m !== s.P.m + s.P.v + LAB.app.sc) { o.m = s.P.m + s.P.v + LAB.app.sc; if (LAB.app.mode === 'auto') o.t0 = s.k; } const t = tt(), y = own() ? o.y : disp(x0, t), x1 = o.x1; L.position.x = x1; q.position.set(x0, y0 + y, 0); plus.forEach(m => m.position.set(x0, y0 + y, .088)); { /* beads in equal steps along the line, so a steep kink stays closed */ const F = [], D = [0]; for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400; F.push([x, y0 + disp(x, t), 0]); if (i) D.push(D[i - 1] + Math.hypot(x - F[i - 1][0], F[i][1] - F[i - 1][1])); } const n = Math.min(N, Math.ceil(D[400] / .0095)), out = []; for (let k = 0, i = 1; k < n; k++) { const d = D[400] * k / (n - 1); while (i < 400 && D[i] < d) i++; const u = (d - D[i - 1]) / (D[i] - D[i - 1] || 1), a = F[i - 1], c = F[i]; out.push([a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, 0]); } line.put(out); } const on = own() ? Math.min(1, o.lit * 1.2) : s.P.m === 'shake' && t > arrive() ? .55 + .45 * Math.abs(disp(x1, t)) / AMP : 0, g = LAB.glide(o, 'g', on, .004); bm.emissiveIntensity = 1.6 * g; halo.material.opacity = .9 * g; },
        read() {
          const p = s.P, t = tt(), me = own(), f = rate(), lit = s.lit(t), auto = LAB.app.mode === 'auto', g = p.g, go = me && f > .15;
          const v = me ? lit ? ['equation rest', 'Your wave lights up the lamp!', 'You changed the motion of the charge, and each change ran along the line. That is an electromagnetic wave.'] : go ? ['equation', 'Your wave is on its way', 'Each shake runs along the line to the lamp. It needs some time for the way.'] : ['equation', 'The charge is in your hand', 'Shake it up and down, or tap it for one kick. Move it slowly and evenly: does the lamp light up then?'] : p.m === 'shake' ? lit ? ['equation rest', g === '' || auto ? 'The wave has reached the lamp' : g === 'shake' ? 'Right guess: it must shake' : 'Only shaking makes a wave', 'The charge changes its motion all the time. Each change runs along the line as a wave.'] : ['equation', 'A wave runs along the line', 'The charge shakes, and the kinks run to the lamp. Wait until the first one arrives.'] : p.m === 'steady' ? ['equation', 'Steady motion: no wave', 'The whole line moves along with the charge. There is no kink, so nothing arrives at the lamp.'] : ['equation', 'At rest: no wave', auto ? 'The line is still, and the lamp is dark.' : 'The line is still, and the lamp is dark. Now grab the red charge and shake it!'];
          return { r: { m: ({ rest: 'rests', steady: 'moves steadily', shake: 'shakes', hand: go ? 'you shake it' : 'in your hand' })[p.m], w: p.m === 'shake' || go || me && lit ? 'a wave' : 'no wave', l: lit ? 'shines' : 'dark', d: p.m === 'shake' ? ['very long', 'long', 'medium', 'short', 'very short'][p.v - 1] : go ? f < .6 ? 'long' : f < 1.3 ? 'medium' : 'short' : '–' }, verdict: v, table: LAB.rec(s, ['The charge', 'Wave?', 'Lamp'], 'Try one') };
        },
        labels: [{ text: 'charge', at: v => v.set(x0, q.position.y - .2, 0), pr: 8, lift: 0 }, { cls: 'gold', text: 'electric field line', at: v => v.set((x0 + o.x1) / 2, y0 + .3, 0), pr: 7, lift: 0 }, { cls: 'net', text: 'lamp', at: v => v.set(o.x1 + .06, y0 - .2, .05), pr: 8, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: two arrows ===== */
/* E up and down (gold), B to the front and back (blue), same beat; E x B points along the way. lambda = c / f. 1 m is .36 here. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, N = 61, x0 = -.86, L = 1.72, y0 = .6, SC = .36, lam = f => 300 / f, VS = .42, yr = y0 + .34;
  LAB.act({
    nav: 'Two arrows', title: 'What swings in the wave?', live: 2, startLabel: 'Run', hold: 3.4, place: 'study', cam: { target: [0, .56, 0], dir: [.32, .3, 1], w: 1.96, wNarrow: 1.98, h: 1.12 },
    explain: 'Two fields swing together: electric, gold, and magnetic, blue. Pull the end of the green ruler to stretch the wave. Carry the white ring along it to measure both fields.',
    params: [{ key: 'f', type: 'range', label: 'Million waves/s', min: 100, max: 600, step: 10, dec: 0, unit: '', def: 200 }, { key: 'v', type: 'choice', label: 'Show', def: 'both', options: P(['both', 'both'], ['E', 'electric'], ['B', 'magnetic']) }, { key: 'g', type: 'choice', label: 'My guess: each wave gets', def: '', options: P(['long', 'longer'], ['short', 'shorter']) }],
    reads: [{ k: 'f', label: 'Waves per second', c: 'amber' }, { k: 'l', label: 'Length of one wave', c: 'cyan' }, { k: 'c', label: 'Speed', c: 'net' }, { k: 'a', label: 'In the white ring' }], table: true,
    steps: ['Tap the wave to hold it still. Turn the view: in which directions do the two fields swing?', 'Carry the white ring along the wave. Where are both fields large, where are both zero?', 'Pull the green ruler: make the wave longer, then shorter. What happens to the waves per second?', 'Multiply waves per second by the length. What do you always get?'],
    remember: ['Electric and magnetic field stand at right angles to each other and to the direction of the wave.', 'Both are largest at the same place and at the same time. They swing in step.', 'Speed = frequency × wavelength, c = f · λ.', 'In empty space every electromagnetic wave has the speed c = 300 000 km/s.'],
    auto: [{ set: { f: 200, v: 'E' }, say: 'The electric field swings up and down.' }, { set: { f: 200, v: 'B' }, say: 'The magnetic field swings to the front and to the back.' }, { set: { f: 200, v: 'both' }, say: 'Both swing in step, at right angles.' }, { set: { f: 500, v: 'both' }, say: 'More waves per second: each one is shorter. The speed stays the same.' }],
    note: 'These are radio waves with real lengths. The movement is shown very slowly. The arrows show the strength of the fields.', start: { f: 200, v: 'both', g: '' },
    make(s, { root, b }) {
      const o = { tw: 0, px: .5, c: 0 }, E = Array.from({ length: N }, () => X.arrow(root, X.EC, .0062)), B = Array.from({ length: N }, () => X.arrow(root, X.BC, .0062)), axis = K.mesh(K.cyl(.005, .005, L + .1, 12).rotateZ(Math.PI / 2), X.std(0xbfd0de), [0, y0, 0]), way = X.arrow(root, 0xffffff, .012), gm = new T.MeshBasicMaterial({ color: 0x7dffa0 }), bar = [0, 1].map(() => { const m = K.mesh(K.rbox(.008, .09, .008, .002), gm); root.add(m); return m; }), knob = K.mesh(new T.SphereGeometry(.03, 24, 16), gm), mid = K.mesh(K.box(1, .01, .01), gm); root.add(axis, mid, knob); way.put([L / 2 - .02, y0, 0], [.22, 0, 0]); b.add(K.cyl(.012, .012, y0, 14), X.std(0x3a5068), [x0, y0 / 2, 0]).add(K.cyl(.09, .1, .02, 40), X.std(0x3a5068), [x0, .01, 0]);
      /* the white ring with its two big arrows */
      const ring = new T.Group(), wm = X.std(0xffffff, { emissive: 0xffffff, emissiveIntensity: .35 }); ring.add(K.mesh(new T.TorusGeometry(.36, .009, 10, 80).rotateY(Math.PI / 2), wm), K.mesh(K.cyl(.011, .011, y0 - .36, 14), wm, [0, -(y0 + .36) / 2, 0]), K.mesh(K.rbox(.12, .05, .14, .014), wm, [0, -y0 + .03, 0])); root.add(ring); const e1 = X.arrow(root, 0xfff08a, .015), b1 = X.arrow(root, 0x9fe0ff, .015);
      const at = x => Math.sin(2 * Math.PI * (x - x0 - VS * o.tw) / o.l), crest = (l, k) => x0 + VS * o.tw + l * (.25 + k);
      X.grab(s, { n: 'ruler', r: .06, hint: '✋ pull me', at: () => [o.c + (o.l || .54), yr, 0], down: () => { o.pin = o.c; }, move: p => { const l = K.clamp(p[0] - o.pin, .5 * SC, 3 * SC); X.to(s, 'f', K.clamp(Math.round(300 / (l / SC) / 10) * 10, 100, 600)); o.l = lam(s.P.f) * SC; }, up: () => { o.pin = undefined; } });
      X.grab(s, { n: 'ring', r: .1, hint: '✋ carry me', at: () => [o.px, .06, 0], move: p => { o.px = K.clamp(p[0], x0 + .04, .8); } });
      X.grab(s, { n: 'ring2', box: [.05, .36], at: () => [o.px, y0, 0], move: p => { o.px = K.clamp(p[0], x0 + .04, .8); s.grabs[1].used = 1; } });
      X.grab(s, { n: 'wave', box: [.86, .26], at: () => [0, y0, 0], tap: () => { s.still = !s.still; } });
      const word = a => Math.abs(a) < .15 ? 'both zero' : Math.abs(a) > .85 ? 'both largest' : 'both medium';
      return {
        tmax: 6, lam: () => lam(s.P.f), value: () => at(o.px), ring: () => o.px, clock: () => s.still ? 'held still' : s.P.f + ' million per second', home() { o.px = .5; s.still = false; o.pin = undefined; }, onParam(k) { if (k === 'f') { s.mv = 1; s.note([s.P.f + ' million', LAB.num(lam(s.P.f), 2) + ' m', '300 million m/s']); } }, manual() { Object.assign(s.P, { f: 200, v: 'both', g: '' }); s.mv = 0; s.reset(); LAB.app.playing = true; },
        sync() {
          const old = o.l, l = LAB.glide(o, 'l', lam(s.P.f) * SC, .0008), e = LAB.glide(o, 'e', s.P.v === 'B' ? 0 : 1, .003), m = LAB.glide(o, 'b', s.P.v === 'E' ? 0 : 1, .003), dt = s.k - (o.k === undefined ? s.k : o.k); o.k = s.k; if (!s.still && o.pin === undefined && dt > 0) o.tw += dt; if (o.pin !== undefined || s.still && old !== l) o.tw = ((o.pin === undefined ? o.c : o.pin) - x0 - l / 4) / VS; /* the crest at the ruler stays where it is */
          for (let i = 0; i < N; i++) { const x = x0 + L * i / (N - 1), a = at(x); E[i].put([x, y0, 0], [0, .27 * a * e, 0]); B[i].put([x, y0, 0], [0, 0, .32 * a * m]); }
          const a = at(o.px); ring.position.set(o.px, y0, 0); e1.put([o.px, y0, 0], [0, .31 * a * e, 0]); b1.put([o.px, y0, 0], [0, 0, .34 * a * m]);
          let c = o.pin; if (c === undefined) { c = crest(l, 0); c = x0 + ((c - x0) % l + l) % l; if (c < x0 + .1) c += l; while (c + l > x0 + L && c - l > x0) c -= l; o.c = c; } const c2 = c + l; bar[0].position.set(c, yr, 0); bar[1].position.set(c2, yr, 0); knob.position.set(c2, yr, 0); mid.scale.x = l; mid.position.set((c + c2) / 2, yr, 0); s.cx = (c + c2) / 2;
        },
        read() {
          const p = s.P, l = lam(p.f), auto = LAB.app.mode === 'auto', mv = s.mv || auto;
          const v = p.v === 'E' ? ['equation', 'The electric field: up and down', 'The gold arrows stand at right angles to the direction of the wave.'] : p.v === 'B' ? ['equation', 'The magnetic field: front and back', 'The blue arrows also stand at right angles to the direction of the wave.'] : mv && p.g && !auto ? p.g === 'short' ? ['equation rest', 'Right: more waves, shorter waves', `${p.f} million × ${LAB.num(l, 2)} m = 300 million metres per second. This speed never changes in empty space.`] : ['equation', 'Look at the green ruler', 'More waves per second must share the same way. So each one gets shorter.'] : ['equation', 'Both fields swing in step', !mv ? 'Carry the white ring along the wave: gold and blue are large at the same places. Then pull the green ruler.' : `One wave is ${LAB.num(l, 2)} m long. Frequency × length is always 300 million metres per second.`];
          return { r: { f: p.f + ' million', l: LAB.num(l, 2) + ' m', c: '300 000 km/s', a: o.l ? word(at(o.px)) : '–' }, verdict: v, table: LAB.rec(s, ['Waves per second', 'Length', 'Speed'], 'Pull once') };
        },
        labels: [{ cls: 'gold', text: () => s.P.v === 'B' ? '' : 'electric field', at: v => v.set(x0 + .2, y0 + .3, 0), pr: 6, lift: 0 }, { cls: 'cyan', text: () => s.P.v === 'E' ? '' : 'magnetic field', at: v => v.set(x0 + .3, y0 - .02, .36), pr: 7, lift: -8 }, { cls: 'net', text: () => 'one wave: ' + LAB.num(lam(s.P.f), 2) + ' m', at: v => v.set(s.cx || 0, yr + .05, 0), pr: 9, lift: 4 }, { text: 'direction', at: v => v.set(L / 2 + .08, y0, 0), pr: 6, lift: 16 }, { text: () => s.still ? 'held still' : '', at: v => v.set(0, y0 - .33, 0), pr: 5, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: no air needed ===== */
/* Bell, lamp and radio under a glass jar. The loudness falls with the air (model: in proportion); light and radio do not change. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, jx = -.42, CX = [.46, .68, .9], Y0 = .12, H = .62, PX = .2, PZ = .3, UP = .2;
  LAB.act({
    nav: 'No air needed', title: 'What gets through empty space?', live: 2, startLabel: 'Run', hold: 3.2, place: 'lab', cam: { target: [.06, .54, 0], dir: [.02, .09, 1], w: 1.96, wNarrow: 1.96, h: 1.14 },
    explain: 'A bell, a lamp and a radio stand under a glass jar. Pump the air out: push the red handle down, again and again! The columns show what still arrives outside.',
    params: [{ key: 'a', type: 'range', label: 'Air in the jar', min: 0, max: 100, step: 5, dec: 0, unit: '%', def: 100 }, { key: 'g', type: 'choice', label: 'My guess: without air we lose', def: '', options: P(['bell', 'the bell'], ['lamp', 'the lamp'], ['radio', 'the radio']) }],
    reads: [{ k: 's', label: 'Sound of the bell', c: 'amber' }, { k: 'l', label: 'Light of the lamp', c: 'net' }, { k: 'r', label: 'Radio signal', c: 'cyan' }, { k: 'a', label: 'Air in the jar' }], table: true,
    steps: ['Make a guess: which one will be lost without air?', 'Push the red handle down again and again. Which column falls?', 'Tap the bell, the lamp and the radio to switch them off and on.', 'Lift the glass jar. What comes back at once, and why?'],
    remember: ['Sound needs a material, for example air. It cannot cross empty space.', 'Light and radio are electromagnetic waves. They need no material at all.', 'Changing electric and magnetic fields make each other. This carries the wave.', 'So sunlight reaches us through 150 million km of empty space, in about 500 s.'],
    auto: [{ set: { a: 100 }, say: 'With air: we hear the bell, see the lamp and receive the radio.' }, { set: { a: 40 }, say: 'Less air: the bell gets quiet. Lamp and radio do not change.' }, { set: { a: 0 }, say: 'No air: the bell is silent. Light and radio still come through!' }],
    note: 'Model: the loudness falls in step with the air. In a real jar a little sound still comes through the stand.', start: { a: 100, g: '' },
    make(s, { root, b }) {
      const o = { lift: 0, h: UP, air: 100 }, on = { bell: 1, lamp: 1, radio: 1 }, at = { bell: jx - .2, lamp: jx + .04, radio: jx + .25 }, glass = new T.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: .085, roughness: .03, clearcoat: 1, side: T.DoubleSide, depthWrite: false, emissive: 0x3a80b0, emissiveIntensity: .2 }), jar = new T.Group(), jm = K.mesh(K.lathe([[.42, 0], [.42, .46], [.4, .6], [.33, .72], [.2, .76], [0, .765]], 70), glass, [0, 0, 0], null, false); jm.renderOrder = 8; jar.add(jm, K.mesh(new T.SphereGeometry(.042, 28, 20), X.std(0xff4a3a, { emissive: 0xff2a1a, emissiveIntensity: .3 }), [0, .8, 0])); jar.position.set(jx, .12, 0); root.add(jar); b.add(K.cyl(.47, .49, .06, 70), X.std(0x53687c, { roughness: .5 }), [jx, .09, 0]).add(K.cyl(.5, .52, .06, 70), X.std(0x33465a), [jx, .03, 0]); const air = LAB.balls(root, 70, .0095, 0x9fd8ff, .6);
      const halo = (g, c, w, y) => { const m = K.mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending, map: K.canvasTex(128, 128, (g, q) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, q, q); }) }), [0, y, .06], null, false); m.renderOrder = 7; g.add(m); return m; }, group = (k, f) => { const g = new T.Group(), q = new K.Batch(); f(g, q); q.build(g); g.position.set(at[k], .12, 0); root.add(g); return g; };
      /* bell with hammer, lamp, radio: each one can be carried and switched */
      const bell = new T.Group(), gold = new T.MeshStandardMaterial({ color: 0xffc23a, metalness: .6, roughness: .28, emissive: 0xffa000, emissiveIntensity: .18 }), bm = new T.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffc93a, emissiveIntensity: 1.5, roughness: .2 }); let glow;
      const G = { bell: group('bell', (g, q) => { bell.add(K.mesh(K.lathe([[0, .17], [.03, .17], [.06, .14], [.075, .07], [.1, .01], [.112, 0], [.1, 0], [.085, .015]], 48), gold), K.mesh(new T.SphereGeometry(.02, 20, 14), X.std(0xd8402c), [0, -.004, 0])); bell.position.set(0, .22, .05); g.add(bell); q.add(K.cyl(.008, .008, .42, 12), M.steel(), [-.11, .21, .05]).add(K.cyl(.008, .008, .13, 12).rotateZ(Math.PI / 2), M.steel(), [-.055, .42, .05]).add(K.cyl(.05, .055, .015, 30), M.steel(), [-.11, .007, .05]); }), lamp: group('lamp', (g, q) => { g.add(K.mesh(new T.SphereGeometry(.065, 34, 24), bm, [0, .38, 0])); glow = halo(g, 0xffd45a, .5, .38); q.add(K.cyl(.03, .034, .07, 24), M.steel(), [0, .3, 0]).add(K.cyl(.012, .012, .28, 14), M.steel(), [0, .14, 0]).add(K.cyl(.06, .065, .015, 30), M.steel(), [0, .007, 0]); }), radio: group('radio', (g, q) => { q.add(K.rbox(.17, .13, .07, .014), X.std(0x2f7fe0, { emissive: 0x1a50a0, emissiveIntensity: .4 }), [0, .07, .05]).add(K.cyl(.035, .035, .01, 28).rotateX(Math.PI / 2), X.std(0x0c1c2c), [-.035, .07, .088]).add(K.cyl(.016, .016, .012, 20).rotateX(Math.PI / 2), X.std(0xffffff), [.05, .095, .088]); K.rod(q, M.steel(), [.05, .13, .05], [.09, .35, .05], .005); }) };
      const rings = [0xffffff, 0x39e0ff].flatMap((c, k) => [0, 1, 2].map(i => { const m = K.mesh(new T.TorusGeometry(1, .012, 8, 70), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false }), [0, 0, .09], null, false); m.renderOrder = 7; root.add(m); return { m, k, i }; }));
      const cols = [0xffffff, 0xffc62e, 0x39a8ff].map((c, i) => { const m = K.mesh(K.rbox(.15, 1, .13, .014), X.std(c, { roughness: .4, emissive: c, emissiveIntensity: .2 })); root.add(m, K.mesh(K.rbox(.17, H, .012, .006), X.std(0x12324f, { emissive: 0x1a4a78, emissiveIntensity: .4 }), [CX[i], Y0 + H / 2, -.08])); return m; }); b.add(K.rbox(.7, .05, .24, .01), X.std(0x53687c), [.68, .09, 0]).add(K.rbox(.74, .065, .28, .01), X.std(0x33465a), [.68, .033, 0]);
      /* hand pump with a tube to the plate under the jar */
      const rod = new T.Group(), red = X.std(0xff4a3a, { emissive: 0xff2a1a, emissiveIntensity: .3 }); rod.add(K.mesh(K.cyl(.009, .009, .3, 14), M.steel(), [0, -.15, 0]), K.mesh(K.cyl(.021, .021, .19, 20).rotateZ(Math.PI / 2), red)); rod.position.set(PX, .34 + UP, PZ); root.add(rod); b.add(K.cyl(.045, .045, .28, 36), X.std(0xbfd0de, { roughness: .35 }), [PX, .16, PZ]).add(K.cyl(.05, .05, .02, 36), X.std(0xf2b01e), [PX, .305, PZ]).add(K.cyl(.08, .09, .03, 40), X.std(0x53687c), [PX, .015, PZ]); K.rod(b, X.std(0x2a3a4a), [PX, .05, PZ], [jx + .4, .05, .2], .014);
      const box = (x, y) => [K.clamp(x, jx - .28, jx + .29), y], load = () => { if (o.lift < .03) return; o.air = 100; if (s.P.a !== 100) X.to(s, 'a', 100); };
      X.grab(s, { n: 'pump', r: .1, hint: '✋ pump', off: () => false, at: () => [PX, .34 + o.h, PZ], down: () => { if (Math.abs(o.air - s.P.a) > 2.6) o.air = s.P.a; o.hold = 1; }, move: p => { const h = K.clamp(p[1] - .34, 0, UP), d = o.h - h; o.h = h; if (d > 0 && o.lift < .03) { o.air = Math.max(0, o.air - d / UP * 20); X.to(s, 'a', Math.round(o.air / 5) * 5); } }, up: () => { o.hold = 0; }, tap: () => { if (o.lift < .03) { o.air = Math.max(0, s.P.a - 20); o.push = s.k; X.to(s, 'a', Math.round(o.air / 5) * 5); } } });
      X.grab(s, { n: 'jar', r: .06, hint: '✋ lift the jar', at: () => [jx, .92 + o.lift, 0], down: () => { o.hj = 1; }, move: p => { o.lift = K.clamp(p[1] - .92, 0, .15); load(); }, up: () => { o.hj = 0; }, tap: () => { o.lift = .15; load(); } });
      for (const [k, y, r, h] of [['bell', .42, .11, 'tap: off, on'], ['lamp', .5, .09], ['radio', .2, .1]]) X.grab(s, { n: k, r, hint: h, at: () => [at[k], y, .05], move: p => { at[k] = box(p[0])[0]; }, tap: () => { on[k] = on[k] ? 0 : 1; } });
      const val = () => [on.bell * s.P.a, on.lamp * 100, on.radio * 100];
      return {
        tmax: 5, sound: () => val()[0], values: val, clock: () => s.P.a + ' % air', home() { Object.assign(on, { bell: 1, lamp: 1, radio: 1 }); Object.assign(at, { bell: jx - .2, lamp: jx + .04, radio: jx + .25 }); o.lift = 0; o.h = UP; }, onParam(k) { if (k === 'a') { const v = val(); s.note([s.P.a + ' %', v[0] ? v[0] + ' %' : 'silent', v[1] ? '100 %' : 'off', v[2] ? '100 %' : 'off']); } },
        sync() {
          if (!o.hold) { const u = (s.k - (o.push === undefined ? -9 : o.push)) / .5; o.h = u > 0 && u < 1 ? UP * (1 - Math.sin(Math.PI * u)) : o.h + (UP - o.h) * .2; } if (!o.hj && o.lift) o.lift = o.lift < .004 ? 0 : o.lift * .9; if (o.lift < .03 && Math.abs(o.air - s.P.a) > 2.6) o.air = s.P.a;
          const a = LAB.glide(o, 'a', s.P.a / 100, .002), t = s.k, n = s.P.a; rod.position.y = .34 + o.h; jar.position.y = .12 + o.lift; air.put(Array.from({ length: Math.round(70 * a) }, (_, i) => { const r = .36 * Math.sqrt(LAB.rnd(i, 1)), w = i * 2.4 + t * (.2 + .2 * LAB.rnd(i, 4)); return [jx + r * Math.cos(w), .17 + .58 * LAB.rnd(i, 3) + .02 * Math.sin(t * 2 + i), r * Math.sin(w) * .8]; }));
          for (const k in G) G[k].position.x = at[k] + (k === 'bell' ? 0 : 0); bell.rotation.z = on.bell ? .2 * Math.sin(t * 11) : 0; const L = LAB.glide(o, 'L', on.lamp, .01); bm.emissiveIntensity = .05 + 1.45 * L; glow.material.opacity = .8 * L;
          [LAB.glide(o, 'B', on.bell, .004) * a, L, LAB.glide(o, 'R', on.radio, .004)].forEach((v, i) => { const h = Math.max(.006, H * v); cols[i].scale.y = h; cols[i].position.set(CX[i], Y0 + h / 2, 0); }); rings.forEach(({ m, k, i }) => { const u = (t * (k ? .55 : .7) + i / 3) % 1; m.position.set(k ? at.radio + .09 : at.bell, k ? .47 : .4, .09); m.scale.setScalar(.08 + .34 * u); m.material.opacity = (1 - u) * (k ? .75 * on.radio : .8 * a * on.bell); });
        },
        read() {
          const p = s.P, a = p.a, auto = LAB.app.mode === 'auto', g = p.g, V = val(), off = ['bell', 'lamp', 'radio'].filter(k => !on[k]), up = o.lift > .03;
          const v = up ? ['equation', 'The air is back at once', 'Air rushes in under the jar, and the bell rings loud again. Lamp and radio never needed the air.'] : off.length ? ['equation', `You switched off: ${off.join(', ')}`, 'Its column is empty now. Tap it again to switch it on.'] : a === 0 ? ['equation rest', g === '' || auto ? 'Only the bell is silent' : g === 'bell' ? 'Right guess: we lose the bell' : 'We lose only the bell', 'Sound needs air. Light and radio are electromagnetic waves, and they run through empty space.'] : a < 100 ? ['equation', 'The bell gets quieter', `Only ${a} % of the air is left. Look at the two other columns: nothing has changed there. Go on pumping!`] : ['equation', 'With air, all three arrive', g === '' && !auto ? 'Which one will be lost without air? Make a guess, then push the red handle down again and again.' : 'Now pump the air out and watch the three columns.'];
          return { r: { s: on.bell ? a ? a + ' %' : 'silent' : 'off', l: V[1] ? '100 %' : 'off', r: V[2] ? '100 %' : 'off', a: a + ' %' }, verdict: v, table: LAB.rec(s, ['Air', 'Bell', 'Lamp', 'Radio'], 'Pump once') };
        },
        labels: [{ text: 'bell', at: v => v.set(CX[0], .08, .16), pr: 8, lift: 0 }, { cls: 'gold', text: 'lamp', at: v => v.set(CX[1], .08, .16), pr: 8, lift: 0 }, { cls: 'cyan', text: 'radio', at: v => v.set(CX[2], .08, .16), pr: 8, lift: 0 }, { cls: 'net', text: 'what arrives outside', at: v => v.set(.68, .86, 0), pr: 7, lift: 0 }, { text: () => s.P.a ? 'air: ' + s.P.a + ' %' : 'no air', at: v => v.set(jx, .07, .5), pr: 7, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Waves without a rope', place: 'stage', note: 'In empty space all electromagnetic waves run with 300 million metres per second.', explain: 'Five short tasks about electromagnetic waves.',
  params: [{ key: 'l', type: 'range', label: 'Length of one wave', min: 0, max: 10, step: 1, dec: 0, unit: 'm', def: 0 }, { key: 'd', type: 'choice', label: 'The magnetic field swings', options: LAB.pick(['up and down', 'up, down'], ['along the way', 'along the way'], ['front and back', 'front, back']) }, { key: 't', type: 'range', label: 'Time', min: 0, max: 800, step: 100, dec: 0, unit: 's', def: 0 }, { key: 'q', type: 'choice', label: 'The wave comes from', options: LAB.pick(['a charge at rest', 'rest'], ['a steady charge', 'steady'], ['a shaking charge', 'shaking']) }, { key: 'h', type: 'range', label: 'New length', min: 0, max: 10, step: 1, dec: 0, unit: 'm', def: 0 }],
  missions: {
    1: { n: 'Radio wave', q: 'A radio station sends 100 million waves per second. They run 300 million metres in one second. How long is one wave?', use: ['l'], check: P => P.l === 3 || 'Share the way: 300 million metres for 100 million waves.', eff: '300 ÷ 100 = 3. Each wave is 3 m long.' },
    2: { n: 'The second field', q: 'A wave runs to the right. Its electric field swings up and down. How does the magnetic field swing?', use: ['d'], check: P => P.d === 'front and back' || (P.d === 'up and down' ? 'This direction belongs to the electric field.' : 'The fields never swing along the direction of the wave.'), eff: 'It stands at right angles to both: front and back.' },
    3: { n: 'Light from the Sun', q: 'The Sun is 150 million km away. Light runs 300 000 km in one second. How many seconds does it need to us?', use: ['t'], check: P => P.t === 500 || 'Divide 150 000 000 km by 300 000 km per second.', eff: '150 000 000 ÷ 300 000 = 500 s, a little more than 8 minutes.' },
    4: { n: 'Who sends?', q: 'Which charge sends out an electromagnetic wave?', use: ['q'], check: P => P.q === 'a shaking charge' || 'No change of the motion, no wave.', eff: 'Only an accelerated charge radiates. A shaking charge is accelerated all the time.' },
    5: { n: 'Twice as many', q: 'A wave is 8 m long. Now the sender makes twice as many waves per second. How long is one wave now?', use: ['h'], check: P => P.h === 4 || (P.h === 10 ? 'More waves per second are shorter, not longer.' : 'The speed stays the same. Twice as many waves share the same way.'), eff: 'Twice the frequency, half the length: 4 m.' }
  },
  steps: ['Read the mission.', 'Think: speed = waves per second × length.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['c = f · λ', 'E, B and the direction of the wave stand at right angles.', 'Only accelerated charges radiate.', 'No air or other material is needed.'],
  auto: [{ set: { m: 1, l: 1 }, say: 'Share 300 million metres between 100 million waves.' }, { set: { m: 1, l: 3 }, say: 'Each wave is 3 m long. Correct.' }, { set: { m: 2, d: 'front and back' }, say: 'The magnetic field stands at right angles to the electric field.' }]
}, { 1: [['in one second', '300 million m', ''], ['waves', '100 million', 'per second'], ['one wave', '3 m', '']], 2: [['the wave runs', 'to the right', ''], ['electric', 'up, down', ''], ['magnetic', 'front, back', '']], 3: [['way', '150 million', 'km'], ['speed', '300 000', 'km per second'], ['time', '500 s', '']], 4: [['sender', 'a charge', ''], ['far away', 'a lamp', 'lights up'], ['it is', 'shaking', 'accelerated']], 5: [['before', '8 m', ''], ['waves', '× 2', 'per second'], ['now', '4 m', '']] }, { l: ' m', t: ' s', h: ' m' });
