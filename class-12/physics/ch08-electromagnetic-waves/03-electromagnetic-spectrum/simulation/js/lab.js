/* Electromagnetic spectrum (Class 12): seven members with one speed, their jobs, what they pass through and five missions. */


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

/* ===== the seven members and their things ===== */
/* lam: one example wavelength in metres; c = f * lam */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, X = LAB.c4, C = 3e8;
  const S = X.SP = [
    { k: 'radio', n: 'radio waves', s: 'radio', lam: 3, w: '3 m', like: 'a small car', c: 0xff6fa8, thing: 'radio mast' },
    { k: 'micro', n: 'microwaves', s: 'microwaves', lam: .03, w: '3 cm', like: 'a coin', c: 0xff9a2e, thing: 'satellite dish' },
    { k: 'ir', n: 'infrared', s: 'infrared', lam: 1e-5, w: '0.01 mm', like: 'a blood cell', c: 0xff4230, thing: 'hot tea' },
    { k: 'vis', n: 'visible light', s: 'visible light', lam: 5e-7, w: '500 nm', like: 'a tiny bacterium', c: 0xffffff, thing: 'rainbow' },
    { k: 'uv', n: 'ultraviolet', s: 'ultraviolet', lam: 2.5e-7, w: '250 nm', like: 'a virus', c: 0xb46bff, thing: 'germ lamp' },
    { k: 'x', n: 'X-rays', s: 'X-rays', lam: 1e-10, w: '0.1 nm', like: 'an atom', c: 0x46d8ff, thing: 'bone picture' },
    { k: 'g', n: 'gamma rays', s: 'gamma rays', lam: 1e-13, w: '0.0001 nm', like: '1/1000 atom', c: 0x6dff8a, thing: 'atomic nucleus' }];
  X.freq = l => C / l; X.sci = v => { const e = Math.floor(Math.log10(v) + 1e-9), m = v / 10 ** e; return `${LAB.num(m, Math.abs(m - Math.round(m)) < .01 ? 0 : 1)} × 10${LAB.sup(e)}`; };
  X.RB = [0xff3b30, 0xff9a2e, 0xffe03a, 0x4fe06a, 0x3f9dff, 0xa45bff];
  /* bright wave made of beads. put(x0, x1, y, z, cycles, height, phase, colour, until): colour 0xffffff is drawn as a rainbow */
  X.wave = (root, n = 560, r = .0085) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), n), o = new T.Object3D(), c = new T.Color(); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, c); m.count = 0; root.add(m); m.put = (x0, x1, y, z, cyc, amp, ph, col, end = 1) => { let k = 0; for (let i = 0; i < n; i++) { const u = i / (n - 1); if (u > end) break; const e = Math.min(1, u * 14, (1 - u) * 14); o.position.set(x0 + (x1 - x0) * u, y + amp * e * Math.sin(2 * Math.PI * (cyc * u) - ph), z); o.updateMatrix(); m.setMatrixAt(k, o.matrix); c.setHex(col === 0xffffff ? X.RB[Math.min(5, Math.floor(u * 6))] : col); m.setColorAt(k++, c); } m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }; return m; };
  X.CYC = [1.5, 2.6, 4.4, 7, 11, 16, 24];
  /* drawing of a hand: 'skin' or 'bones', with a broken bone if crack */
  X.hand = (g, W, H, mode, crack) => { const P = (x, y) => [x * W, y * H], F = [[.3, .56, .1, .36], [.41, .5, .36, .12], [.5, .48, .5, .06], [.59, .5, .64, .1], [.67, .56, .78, .22]], L = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w * H; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.stroke(); }; g.fillStyle = mode === 'bones' ? '#06182a' : '#0a1420'; g.fillRect(0, 0, W, H); const sk = mode === 'bones' ? '#1d5878' : '#d99a74'; F.forEach(f => L([f[0], f[1]], [f[2], f[3]], .115, sk)); g.fillStyle = sk; g.beginPath(); g.ellipse(W * .49, H * .68, W * .2, H * .2, 0, 0, 7); g.fill(); L([.49, .8], [.49, .97], .22, sk); if (mode !== 'bones') return; const B = '#f2fbff'; F.forEach((f, i) => { const d = [f[2] - f[0], f[3] - f[1]], at = u => [f[0] + d[0] * u, f[1] + d[1] * u], N = i ? [[0, .4], [.48, .72], [.8, 1]] : [[0, .46], [.56, 1]]; N.forEach(([a, b]) => L(at(a + .03), at(b - .03), .034, B)); const w = [.49 + (f[0] - .49) * .35, .8], q = [f[0] + (w[0] - f[0]) * .1, f[1] + (w[1] - f[1]) * .1]; if (crack && i === 3) { const m = [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2]; L(q, [m[0] + .012, m[1] - .03], .036, B); L([m[0] - .018, m[1] + .03], w, .036, B); g.strokeStyle = '#ff5a4a'; g.lineWidth = H * .016; g.beginPath(); g.arc(m[0] * W, m[1] * H, H * .085, 0, 7); g.stroke(); } else L(q, w, .036, B); }); L([.44, .87], [.44, .97], .05, B); L([.54, .87], [.54, .97], .05, B); };
  const mat = (c, e = 0) => X.std(c, { roughness: .45, emissive: c, emissiveIntensity: e });
  /* seven small things, each about .24 wide, standing on y = 0 */
  X.THING = [
    g => { const m = mat(0xe8eef4, .15), b = new K.Batch(), red = mat(0xff4a3a, .5); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; K.rod(b, m, [.07 * Math.cos(a), 0, .07 * Math.sin(a)], [.012 * Math.cos(a), .3, .012 * Math.sin(a)], .006); } for (let j = 1; j < 5; j++) b.add(new T.TorusGeometry(.07 * (1 - j / 5.4), .004, 6, 3).rotateX(Math.PI / 2), m, [0, .06 * j, 0], [0, .5, 0]); b.add(new T.SphereGeometry(.018, 16, 12), red, [0, .315, 0]); b.build(g); for (const r of [.06, .095]) for (const s of [-1, 1]) g.add(K.mesh(new T.TorusGeometry(r, .006, 8, 20, 1.5).rotateZ(s > 0 ? -.75 : Math.PI - .75), mat(S[0].c, .7), [0, .315, 0])); },
    g => { const m = mat(0xe8eef4, .12), d = K.mesh(K.lathe([[0, 0], [.05, .008], [.09, .03], [.115, .06], [.12, .06], [.094, .024], [.05, -.002], [0, -.01]], 40), m, [0, .2, 0]); d.rotation.set(.9, 0, -.35); g.add(d, K.mesh(K.cyl(.012, .016, .18, 16), mat(0x8fa3b5), [0, .1, -.02]), K.mesh(new T.SphereGeometry(.018, 18, 12), mat(S[1].c, .7), [.035, .255, .085])); },
    g => { g.add(K.mesh(K.lathe([[0, 0], [.05, 0], [.08, .05], [.088, .12], [.08, .12], [.072, .055], [0, .02]], 40), mat(0x4fb6e8, .15), [0, 0, 0]), K.mesh(K.cyl(.078, .078, .006, 40), mat(0xb5652a, .25), [0, .105, 0]), K.mesh(new T.TorusGeometry(.038, .01, 12, 30), mat(0x4fb6e8, .15), [.1, .065, 0])); for (const x of [-.035, 0, .035]) for (let i = 0; i < 6; i++) g.add(K.mesh(new T.SphereGeometry(.0105, 10, 8), mat(S[2].c, .7), [x + .012 * Math.sin(i * 1.4), .145 + i * .024, 0])); },
    g => { X.RB.forEach((c, i) => g.add(K.mesh(new T.TorusGeometry(.13 - i * .0135, .0072, 10, 40, Math.PI), mat(c, .7), [0, .05, 0]))); for (const s of [-1, 1]) for (const [x, y, r] of [[0, .035, .035], [.035, .025, .026], [-.035, .025, .026]]) g.add(K.mesh(new T.SphereGeometry(r, 18, 12), mat(0xeaf2f8, .2), [s * .097 + x, y, .01])); },
    g => { g.add(K.mesh(K.cyl(.02, .02, .2, 24), mat(S[4].c, 1.1), [0, .15, 0]), K.mesh(K.cyl(.045, .055, .03, 30), mat(0x8fa3b5), [0, .015, 0]), K.mesh(K.cyl(.028, .028, .03, 24), mat(0xdfe8f0), [0, .04, 0]), K.mesh(K.cyl(.028, .028, .03, 24), mat(0xdfe8f0), [0, .26, 0])); for (const s of [-1, 1]) g.add(K.mesh(K.cyl(.006, .006, .25, 10), mat(0xb8c6d2), [s * .045, .14, 0])); },
    g => { const s = K.screen(.2, .25, 320); s.position.set(0, .15, 0); s.set('b', (c, W, H) => X.hand(c, W, H, 'bones')); g.add(s, K.mesh(K.rbox(.22, .27, .016, .006), mat(0xb8c6d2), [0, .15, -.01])); },
    g => { const R = mat(0xff5a4a, .35), B = mat(0x4f9dff, .35); for (let i = 0; i < 16; i++) { const y = 1 - 2 * (i + .5) / 16, r = Math.sqrt(1 - y * y), a = i * 2.4; g.add(K.mesh(new T.SphereGeometry(.034, 16, 12), i % 2 ? R : B, [.055 * r * Math.cos(a), .15 + .055 * y, .055 * r * Math.sin(a)])); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3; g.add(K.mesh(K.cyl(.0045, .0045, .045, 8).rotateZ(a - Math.PI / 2), mat(S[6].c, .9), [.125 * Math.cos(a), .15 + .125 * Math.sin(a), 0])); } }
  ];
  /* wave machine with a round mouth on the right side */
  X.gun = (root, b, x, y) => { b.add(K.cyl(.012, .016, y - .08, 16), M.steel(), [x, (y - .08) / 2, 0]).add(K.cyl(.09, .1, .02, 36), X.std(0x8fa3b5), [x, .01, 0]); const ring = X.std(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }); root.add(K.mesh(K.rbox(.26, .2, .2, .03), X.std(0x3f6f9c, { roughness: .4 }), [x, y, 0]), K.mesh(new T.TorusGeometry(.07, .016, 12, 40).rotateY(Math.PI / 2), ring, [x + .135, y, 0])); return c => { ring.color.setHex(c); ring.emissive.setHex(c); }; };
})();

/* ===== tab: the long ladder ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, S = X.SP, XS = i => -.81 + .27 * i;
  LAB.act({
    nav: 'The long ladder', title: 'Seven members, one family', live: 2, startLabel: 'Run', hold: 3, place: 'hall', cam: { target: [0, .53, 0], dir: [.01, .08, 1], w: 1.96, wNarrow: 1.96, h: 1.24 },
    explain: 'Radio, light and X-rays are the same kind of wave! Only the length is different. Tap or lift any of the seven things. Or pull the wave on the board to stretch and squeeze it.',
    params: [{ key: 'i', type: 'range', label: 'Member', min: 1, max: 7, step: 1, def: 1, fmt: v => S[v - 1].s }, { key: 'g', type: 'choice', label: 'My guess: the fastest is', def: '', options: P(['radio', 'radio'], ['g', 'gamma'], ['all', 'all equal']) }],
    reads: [{ k: 'w', label: 'One wave is', c: 'amber' }, { k: 'l', label: 'As long as', c: 'net' }, { k: 'f', label: 'Waves per second', c: 'cyan' }, { k: 'c', label: 'Speed in empty space' }], table: true,
    steps: ['Lift each of the seven things. Which wave belongs to it, and how long is it?', 'Push the wave together from right to left. Which members do you meet? What gets bigger?', 'Look at the speed. Does it change?', 'Which member can your eyes see?'],
    remember: ['Radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma rays: all are electromagnetic waves.', 'From radio to gamma the waves get shorter, and more of them come per second.', 'In empty space all are equally fast: 300 000 km per second.', 'Speed = waves per second × length of one wave: c = f λ.'],
    auto: [{ set: { i: 1 }, say: 'Radio waves: one wave can be as long as a car.' }, { set: { i: 3 }, say: 'Infrared: heat from a cup of tea. As short as a blood cell.' }, { set: { i: 4 }, say: 'Visible light: the only member that our eyes can see.' }, { set: { i: 6 }, say: 'X-rays: one wave is only as long as an atom.' }],
    note: 'Not to scale: the real lengths differ much more. Each length is one example. 1 nm is a millionth of a millimetre. The wave colours are only signs.', start: { i: 1, g: '' },
    make(s, { root, b }) {
      const o = {}, seenI = new Set(), W = X.wave(root, 940, .0092), cur = () => S[s.P.i - 1]; X.nook(root, 0, .86, 1.9, .4); for (const x of [-.86, .86]) b.add(K.cyl(.01, .01, .86, 14), M.steel(), [x, .43, -.19]);
      const ped = S.map((q, i) => { const g = new T.Group(), m = X.std(0x24425e, { emissive: q.c, emissiveIntensity: 0, roughness: .5 }); X.THING[i](g); g.position.set(XS(i), .1, .1); root.add(g, K.mesh(K.cyl(.115, .12, .1, 44), m, [XS(i), .05, .1])); return { g, m }; }), pin = K.mesh(new T.ConeGeometry(.03, .06, 20).rotateX(Math.PI), X.std(0xffc62e, { emissive: 0xffa800, emissiveIntensity: .5 })); root.add(pin); const U = S.map(() => [0, 0]);
      S.forEach((q, i) => { const g = X.grab(s, { n: 'thing' + i, kin: 'thing', r: .12, hint: i ? '' : '✋ lift me', at: () => [XS(i) + U[i][0], .26 + U[i][1], .1], down: () => { g.go = 1; X.to(s, 'i', i + 1); }, move: p => { U[i][0] = K.clamp(p[0] - XS(i), -.5, .5); U[i][1] = K.clamp(p[1] - .26, 0, .55); }, up: () => { g.go = 0; }, tap: () => X.to(s, 'i', i + 1) }); ped[i].h = g; });
      X.grab(s, { n: 'wave', box: [.9, .17], hint: '✋ pull the wave', at: () => [0, .86, -.1], down: () => { o.c0 = o.cy || X.CYC[s.P.i - 1]; o.pull = 1; }, move: p => { o.cy = K.clamp(o.c0 * Math.exp(-1.7 * p[0]), 1.5, 24); let k = 0; X.CYC.forEach((c, j) => { if (Math.abs(Math.log(c / o.cy)) < Math.abs(Math.log(X.CYC[k] / o.cy))) k = j; }); X.to(s, 'i', k + 1); }, up: () => { o.pull = 0; } });
      return {
        home() { U.forEach(u => { u[0] = u[1] = 0; }); }, cycles: () => o.cy, tmax: 5, lam: () => cur().lam, f: () => X.freq(cur().lam), clock: () => cur().n, visited: () => seenI.size, onParam(k) { if (k === 'i') { seenI.add(s.P.i); s.note([cur().n, cur().w, cur().like]); } }, clear() { s.rows.length = 0; seenI.clear(); s.P.g = ''; s.P.i = 1; },
        sync() { const i = s.P.i - 1, x = LAB.glide(o, 'x', XS(i), .002), cy = o.pull ? o.cy : LAB.glide(o, 'cy', X.CYC[i], .02), A = .15 - .04 * i / 6; W.put(-.88, .88, .86, -.1, cy, A, s.k * 2.2, cur().c); ped.forEach((p, j) => { const u = LAB.glide(o, 'u' + j, j === i ? 1 : 0, .004); p.g.scale.setScalar(.92 + .28 * u); p.m.emissiveIntensity = .95 * u; p.g.rotation.y = u * .35 * Math.sin(s.k); if (!p.h.go) for (const a of [0, 1]) U[j][a] = Math.abs(U[j][a]) < .002 ? 0 : U[j][a] * .82; p.g.position.set(XS(j) + U[j][0], .1 + U[j][1], .1 + .12 * Math.min(1, U[j][1] * 4)); }); pin.position.set(x, .545 + .012 * Math.sin(s.k * 3), .1); },
        read() {
          const q = cur(), g = s.P.g, auto = LAB.app.mode === 'auto', i = s.P.i, v = g && !auto ? g === 'all' ? ['equation rest', 'Right: all are equally fast', 'In empty space every member moves with 300 000 km per second. A short wave is not faster, there are only more of them.'] : ['equation', 'Look at the speed again', 'Go through the whole family. The speed stays the same: 300 000 km per second.'] : i === 4 ? ['equation rest', 'Visible light: the part we can see', 'It is only a small step on the long ladder. Red has the longest waves, violet the shortest.'] : [i === 1 || i === 7 ? 'equation rest' : 'equation', { 1: 'Radio waves: the longest', 2: 'Microwaves', 3: 'Infrared: we feel it as heat', 5: 'Ultraviolet: beyond violet', 6: 'X-rays: as short as an atom', 7: 'Gamma rays: the shortest' }[i], { 1: 'A radio mast sends them out. One wave can be many metres long.', 2: 'Satellite dishes and mobile phones use them. One wave is a few centimetres long.', 3: 'Every warm thing sends it out, also your hand. Our eyes cannot see it.', 5: 'It can burn the skin and kill germs. The sun sends it too.', 6: 'They pass through soft parts of the body. Bones leave a shadow.', 7: 'They come from the nuclei of atoms and carry very much energy.' }[i]];
          return { r: { w: q.w, l: q.like, f: X.sci(X.freq(q.lam)), c: '300 000 km/s' }, verdict: v, table: LAB.rec(s, ['Member', 'One wave', 'As long as'], 'Move on') };
        },
        labels: [{ text: () => cur().n, at: v => v.set(0, 1.07, -.1), pr: 10, lift: 2 }, { cls: 'gold', text: () => cur().thing, at: v => v.set(Math.max(-.74, Math.min(.74, XS(s.P.i - 1))), .06, .24), pr: 9, lift: 0 }, { cls: 'cyan', text: () => s.P.i > 2 ? 'long waves' : '', at: v => v.set(XS(0) + .1, .5, .1), pr: 5, lift: 0 }, { cls: 'cyan', text: () => s.P.i < 6 ? 'short waves' : '', at: v => v.set(XS(6) - .1, .5, .1), pr: 5, lift: 0 }]
      };
    }
  });
})();

/* ===== tab: right wave, right job ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, S = X.SP, ox = .47, mat = (c, e = 0) => X.std(c, { roughness: .45, emissive: c, emissiveIntensity: e });
  const J = X.JOBS = [
    { n: 'warm up the soup', a: 2, ok: 'Microwaves make the water in the food shake. So the soup gets hot.', h: 'The machine for this job has the wave in its name.' },
    { n: 'change the TV channel', a: 3, ok: 'The remote control sends short flashes of infrared. You cannot see them.', h: 'The remote uses waves just beyond red light. We cannot see them.' },
    { n: 'look at a broken bone', a: 6, ok: 'X-rays pass through the soft parts. The bones stop more of them and leave a shadow.', h: 'The wave must pass through skin, but not so well through bone.' },
    { n: 'kill germs in water', a: 5, ok: 'Ultraviolet damages the germs, so the water gets clean. Many water filters have such a lamp.', h: 'Think of sunburn: this wave is just beyond violet.' },
    { n: 'carry the radio programme', a: 1, ok: 'The long radio waves travel far and bring music into every house.', h: 'Take the longest waves of the family.' },
    { n: 'treat a tumour', a: 7, ok: 'Gamma rays carry very much energy. Aimed well, they destroy the sick cells.', h: 'You need the wave with the most energy: the shortest one.' },
    { n: 'read a book', a: 4, ok: 'Our eyes see only this small part of the family: visible light.', h: 'Which wave can your eyes see?' }];
  /* the seven places of work, about .6 wide, standing on y = 0; each returns fx(u) with u = 0..1 */
  const MK = [
    g => { const w = mat(0xb9c6d2), lit = X.std(0x1a2632, { emissive: 0xffb52e, emissiveIntensity: .05 }); for (const [a, b, c, p] of [[.66, .03, .36, [0, .1, 0]], [.66, .03, .36, [0, .5, 0]], [.03, .4, .36, [-.315, .3, 0]], [.16, .4, .36, [.25, .3, 0]]]) g.add(K.mesh(K.rbox(a, b, c, .01), w, p)); g.add(K.mesh(K.box(.6, .38, .02), lit, [-.03, .3, -.16])); for (let i = 0; i < 3; i++) g.add(K.mesh(K.cyl(.022, .022, .02, 24).rotateX(Math.PI / 2), mat(0x24425e), [.25, .4 - i * .09, .185])); g.add(K.mesh(K.lathe([[0, 0], [.05, 0], [.1, .04], [.125, .095], [.115, .095], [.09, .045], [0, .015]], 44), mat(0x4fb6e8, .15), [-.06, .12, .04]), K.mesh(K.cyl(.112, .112, .006, 44), mat(0xff8a2e, .25), [-.06, .2, .04])); const st = Array.from({ length: 12 }, () => { const m = K.mesh(new T.SphereGeometry(.012, 12, 8), mat(0xffffff, .5)); g.add(m); return m; }); return (u, t) => { lit.emissiveIntensity = .05 + .9 * u; st.forEach((m, i) => { const q = (t * .5 + i * .31) % 1; m.visible = u > .4; m.position.set(-.13 + .07 * (i % 3) + .012 * Math.sin(t * 2 + i), .23 + .22 * q, .05); m.scale.setScalar(1 - .6 * q); }); }; },
    g => { const s = K.screen(.64, .4, 560); s.position.set(0, .36, 0); g.add(s, K.mesh(K.rbox(.68, .44, .03, .012), mat(0x1c2a38), [0, .36, -.02]), K.mesh(K.rbox(.3, .02, .16, .006), mat(0x8fa3b5), [0, .11, 0]), K.mesh(K.cyl(.018, .018, .06, 16), mat(0x8fa3b5), [0, .14, 0])); return u => s.set(u > .5 ? '2' : '1', (c, W, H) => { c.fillStyle = u > .5 ? '#0f8a4c' : '#26405a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 ${H * .66}px system-ui,sans-serif`; c.fillText(u > .5 ? '2' : '1', W / 2, H * .74); }); },
    g => { const s = K.screen(.46, .56, 520); s.position.set(0, .4, 0); g.add(s, K.mesh(K.rbox(.5, .6, .02, .01), mat(0xb8c6d2), [0, .4, -.014])); return u => s.set(u > .5 ? 'b' : 's', (c, W, H) => X.hand(c, W, H, u > .5 ? 'bones' : 'skin', true)); },
    g => { const p = LAB.pot(g, LAB.SHAPE.beaker(.2, .46), [0, .1, 0], { op: .16 }); p.put(.85, 0x6ec8ff, .5); const L = LAB.balls(g, 16, .026, 0xa8ff3a, .5); return (u, t) => { L.put(Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = .13 * Math.sqrt((i + .5) / 16); return [r * Math.cos(a) + .012 * Math.sin(t * 1.6 + i), .15 + .33 * ((i * 7 % 16) / 16) + .01 * Math.sin(t * 2 + i), .05 + r * Math.sin(a), Math.max(.02, 1 - u)]; }).filter(q => q[3] > .03)); }; },
    g => { g.add(K.mesh(K.rbox(.6, .34, .18, .03), mat(0xd9534a, .1), [0, .28, 0]), K.mesh(K.cyl(.115, .115, .02, 44).rotateX(Math.PI / 2), mat(0x24303c), [-.14, .28, .09]), K.mesh(new T.TorusGeometry(.115, .012, 12, 44), mat(0xf2b01e, .3), [-.14, .28, .1]), K.mesh(new T.TorusGeometry(.06, .008, 10, 40), mat(0xf2b01e, .3), [-.14, .28, .1]), K.mesh(K.cyl(.04, .04, .03, 30).rotateX(Math.PI / 2), mat(0xf2f6fa, .2), [.15, .22, .1])); const a = K.mesh(K.cyl(.006, .006, .34, 12), mat(0xe8eef4, .3), [.26, .58, 0]); a.rotation.z = -.35; g.add(a, K.mesh(K.rbox(.2, .07, .01, .004), mat(0xffe9b0, .4), [.14, .36, .092])); const N = [0, 1, 2].map(i => { const m = new T.Group(), c = mat([0xffd75a, 0x7dffa0, 0x7fd0ff][i], .8); m.add(K.mesh(new T.SphereGeometry(.024, 18, 12), c), K.mesh(K.cyl(.005, .005, .09, 10), c, [.021, .045, 0]), K.mesh(K.rbox(.04, .014, .01, .003), c, [.038, .085, 0])); g.add(m); return m; }); return (u, t) => N.forEach((m, i) => { const q = (t * .35 + i / 3) % 1; m.visible = u > .4; m.position.set(-.26 + .2 * i + .03 * Math.sin(t * 2 + i), .5 + .22 * q, .1); m.scale.setScalar(1.3 - .5 * q); }); },
    g => { const A = LAB.balls(g, 40, .042, 0xff9aa8, .18), B = LAB.balls(g, 14, .044, 0x8a3fe0, .5), pt = (i, n, r) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.4; return [r * q * Math.cos(a), .38 + r * y, r * q * Math.sin(a)]; }; g.add(K.mesh(K.cyl(.02, .02, .12, 16), mat(0x8fa3b5), [0, .1, 0])); return (u, t) => { A.put(Array.from({ length: 40 }, (_, i) => { const p = pt(i, 40, .2); return p[2] > .06 && Math.hypot(p[0], p[1] - .38) < .12 ? null : p; }).filter(Boolean)); B.put(Array.from({ length: 14 }, (_, i) => { const p = pt(i, 14, .08); return [p[0], p[1], p[2] + .15, Math.max(.02, 1 - u) * (1 + .06 * Math.sin(t * 3 + i))]; }).filter(q => q[3] > .05)); }; },
    g => { const pg = X.std(0x17222e, { roughness: .8, emissive: 0xfff3d8, emissiveIntensity: 0 }), ln = X.std(0x24303c), L = []; for (const s of [-1, 1]) { const m = K.mesh(K.rbox(.33, .018, .44, .005), pg, [s * .16, .3, 0]); m.rotation.set(.75, 0, s * .16, 'XYZ'); g.add(m); for (let i = 0; i < 6; i++) { const q = K.mesh(K.box(.24, .004, .016), ln, [0, .012, -.15 + i * .058]); m.add(q); } } g.add(K.mesh(K.rbox(.7, .03, .3, .008), mat(0x8d5b30), [0, .12, 0]), K.mesh(K.rbox(.1, .16, .04, .006), mat(0x8d5b30), [0, .2, -.1])); const c0 = new T.Color(0x17222e), c1 = new T.Color(0xfff6e6); return u => { pg.color.copy(c0).lerp(c1, u); pg.emissiveIntensity = .45 * u; }; }];
  LAB.act({
    nav: 'Pick the wave', title: 'Which wave can do it?', live: 2, startLabel: 'Run', hold: 3.2, place: 'study', cam: { target: [0, .5, 0], dir: [.02, .08, 1], w: 1.86, wNarrow: 1.84, h: 1.12 },
    explain: 'Seven jobs from daily life are waiting. Each one needs another wave. Grab a coloured ball, one for each wave, and put it into the machine. It fires at once. Does it work?',
    params: [{ key: 'i', type: 'range', label: 'My wave', min: 1, max: 7, step: 1, def: 4, fmt: v => S[v - 1].s }, { key: 'w', type: 'pad', label: 'Job', options: P(['go', 'Try it'], ['next', 'Next job']) }],
    reads: [{ k: 'j', label: 'Job', c: 'amber' }, { k: 'w', label: 'Your wave', c: 'cyan' }, { k: 'd', label: 'Does it work?', c: 'net' }, { k: 'n', label: 'Jobs done' }], table: true,
    steps: ['Look at the job on the right. Which wave could do it?', 'Carry a ball into the machine, or tap it. Tap the machine to fire again.', 'If nothing happens, read the hint and try another wave.', 'Tap the job for the next one, until all seven lamps are on.'],
    remember: ['Radio: radio and TV programmes. Microwaves: oven, mobile phone, radar.', 'Infrared: remote control, heat. Visible light: our eyes.', 'Ultraviolet: kills germs. X-rays: pictures of bones.', 'Gamma rays: treatment of cancer. Too much UV, X-rays or gamma rays harms the body.'],
    auto: [{ set: { j: 0, i: 2, go: 1 }, say: 'Microwaves heat the soup.' }, { set: { j: 1, i: 3, go: 1 }, say: 'Infrared from the remote control changes the channel.' }, { set: { j: 2, i: 6, go: 1 }, say: 'X-rays show the broken bone.' }, { set: { j: 3, i: 5, go: 1 }, say: 'Ultraviolet kills the germs in the water.' }],
    note: 'Model: each job needs the right machine and the right amount. Doctors use X-rays and gamma rays only when they are needed.', start: { i: 4, j: 0 },
    make(s, { root, b }) {
      const o = {}, won = new Set(), W = X.wave(root, 420, .0095), gun = X.gun(root, b, -.72, .5); X.nook(root, ox, .5, .84, .82, -.3); b.add(K.cyl(.01, .01, .2, 12), M.steel(), [ox, .1, -.32]).add(K.rbox(.8, .06, .44, .012), X.std(0x24425e), [ox, .05, 0]);
      const jb = J.map((_, i) => { const g = new T.Group(); root.add(g); g.position.set(ox, .02, .02); const fx = MK[i](g); return { g, fx }; }), lamp = J.map((_, i) => { const m = X.std(0x1c3550, { emissive: 0x7dff9a, emissiveIntensity: 0 }); root.add(K.mesh(new T.SphereGeometry(.026, 24, 16), m, [-.78 + .12 * i, .06, .2])); return m; }); b.add(K.rbox(.98, .035, .24, .01), X.std(0x24425e), [-.4, .017, .15]); for (const x of [-.87, .07]) b.add(K.cyl(.008, .008, .17, 12), M.steel(), [x, .1, .1]);
      const W0 = ['radio', 'micro', 'infra', 'light', 'UV', 'X-ray', 'γ'], rack = X.rack(s, root, b, S.map((q, i) => ({ k: q.k, n: q.n, c: q.c, t: W0[i], first: 1 })), { x: -.82, dx: .14, y: .24, z: .12, gun: [-.68, .5], hint: '✋ put me in the machine' }, i => { X.to(s, 'i', i + 1); s.action('w', 'go'); });
      X.grab(s, { n: 'gun', r: .15, hint: '', at: () => [-.72, .5, .1], tap: () => s.action('w', 'go') }); X.grab(s, { n: 'job', box: [.34, .36], hint: () => ok() ? '✋ tap: next job' : '', at: () => [ox, .42, 0], tap: () => s.action('w', 'next') });
      const jj = () => (s.P.j || 0) % 7, on = () => LAB.app.mode === 'auto' ? !!s.P.go : !!s.fired, ok = () => on() && s.P.i === J[jj()].a;
      return {
        tmax: 5, job: jj, right: () => J[jj()].a, works: ok, won: () => won.size, clock: () => 'job ' + (jj() + 1) + ' of 7', onParam() { s.fired = 0; }, manual() { Object.assign(s.P, { i: 4, j: 0, go: 0 }); s.fired = 0; o.f = 0; s.reset(); LAB.app.playing = true; }, clear() { s.rows.length = 0; won.clear(); s.fired = 0; s.P.j = 0; },
        action(k, v) { if (v === 'next') { s.P.j = (jj() + 1) % 7; s.fired = 0; return; } s.fired = 1; s.t0 = s.k; if (ok()) won.add(jj()); s.note([J[jj()].n, S[s.P.i - 1].s, ok() ? 'works' : 'no']); },
        sync() {
          const j = jj(), q = S[s.P.i - 1], auto = LAB.app.mode === 'auto', w = auto ? s.t : s.k - (s.t0 || 0), end = on() ? K.clamp(w / .9, 0, 1) : 0; gun(q.c); rack.put(); const cy = .55 * X.CYC[s.P.i - 1]; if (end > .01) W.put(-.57, .2, .5, .12, cy, .085, s.k * 5, q.c, end); else W.count = 0; if (o.j !== j) { o.j = j; o.f = 0; } const u = ok() ? LAB.ease(w, .9, 2) : 0; jb.forEach((p, i) => { p.g.visible = i === j; if (i === j) p.fx(u, s.k); }); lamp.forEach((m, i) => { const l = won.has(i) || auto && i < j || ok() && i === j; m.emissiveIntensity = l ? 1.2 : i === j ? .18 : 0; m.color.setHex(l ? 0x3fe07a : 0x1c3550); });
        },
        read() {
          const j = J[jj()], q = S[s.P.i - 1], all = won.size === 7 && LAB.app.mode !== 'auto', v = !on() ? ['equation', `Job: ${j.n}`, 'Which member of the family can do it? Put its ball into the machine.'] : ok() ? ['equation rest', all ? 'All seven jobs are done!' : `It works with ${q.n}`, j.ok] : ['equation', `${q.n[0].toUpperCase() + q.n.slice(1)}: nothing happens`, j.h];
          return { r: { j: j.n, w: q.s, d: on() ? ok() ? 'yes' : 'no' : '?', n: (LAB.app.mode === 'auto' ? jj() + 1 : won.size) + ' of 7' }, verdict: v, table: LAB.rec(s, ['Job', 'Wave', 'Result'], 'Try one') };
        },
        labels: [{ text: () => J[jj()].n, at: v => v.set(ox, .97, -.1), pr: 10, lift: 2 }, { cls: 'cyan', text: () => S[s.P.i - 1].s, at: v => v.set(-.66, .69, 0), pr: 9, lift: 2 }, { cls: 'net', text: () => ok() ? 'it works!' : '', at: v => v.set(-.2, .64, .12), pr: 8, lift: 0 }, rack.label]
      };
    }
  });
})();

/* ===== tab: who gets through ===== */
/* Simple facts: glass lets radio, light and X-rays pass and stops most UV; a hand lets radio and X-rays pass (bones leave a shadow); lead stops all four. */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, X = LAB.c4, T = THREE, S = X.SP, WV = { radio: 0, vis: 3, uv: 4, x: 5 }, PASS = X.PASS = { glass: { radio: 1, vis: 1, uv: 0, x: 1 }, hand: { radio: 1, vis: 0, uv: 0, x: 1 }, lead: { radio: 0, vis: 0, uv: 0, x: 0 } }, WHY = { glassradio: 'That is why a radio also plays inside the house.', glassvis: 'That is why windows are made of glass.', glassuv: 'Window glass stops most of the ultraviolet light that burns the skin.', glassx: 'A thin glass pane stops only a small part of the X-rays.', handradio: 'Your hand does not disturb the radio programme.', handvis: 'The light cannot pass. Your hand makes a shadow.', handuv: 'The skin takes it up. That is why it can get a sunburn.', handx: 'The soft parts let them pass. The bones stop more of them: you see their shadow.', leadradio: 'A metal plate throws radio waves back.', leadvis: 'Nobody can look through a metal plate.', leaduv: 'Lead stops ultraviolet light too.', leadx: 'That is why people who take X-ray pictures stand behind lead.' };
  LAB.act({
    nav: 'Who gets through?', title: 'Glass, hand or lead', live: 2, startLabel: 'Run', hold: 3.4, place: 'lab', cam: { target: [0, .55, 0], dir: [.12, .1, 1], w: 1.98, wNarrow: 2.02, h: 1.2 },
    explain: 'Three walls hang on a rail: glass, a hand and lead. Pull any of them down into the way of the wave, also two or three at once. Tap the machine to switch it on. What reaches the screen?',
    params: [{ key: 'v', type: 'choice', label: 'Wave', def: 'vis', options: P(['radio', 'radio'], ['vis', 'light'], ['uv', 'UV'], ['x', 'X-rays']) }, { key: 'm', type: 'choice', label: 'Wall', def: 'glass', options: P(['glass', 'glass'], ['hand', 'hand'], ['lead', 'lead']) }, { key: 'g', type: 'choice', label: 'My guess', def: '', options: P(['yes', 'gets through'], ['no', 'is stopped']) }],
    reads: [{ k: 'w', label: 'Wave', c: 'cyan' }, { k: 'm', label: 'Wall', c: 'amber' }, { k: 'r', label: 'Result', c: 'net' }, { k: 'n', label: 'Pairs tested' }], table: true,
    steps: ['Guess: does light pass through glass? Then tap the machine and watch the screen.', 'Put another coloured ball into the machine. What does glass do with ultraviolet?', 'Push the glass up, pull the hand down and send X-rays. What do you see on the screen?', 'Find the wall that stops all four waves. Try two walls at once, too.'],
    remember: ['Glass lets visible light pass, but it stops most of the ultraviolet light.', 'X-rays pass through soft parts of the body. Bones and metal stop more of them.', 'Lead protects people from X-rays.', 'Radio waves pass through thin walls, but not through metal plates.'],
    auto: [{ set: { v: 'vis', m: 'glass', g: 'yes' }, say: 'Visible light passes through glass.' }, { set: { v: 'uv', m: 'glass', g: 'no' }, say: 'Window glass stops most of the ultraviolet light.' }, { set: { v: 'x', m: 'hand', g: 'yes' }, say: 'X-rays pass through the hand. The bones leave a shadow.' }, { set: { v: 'x', m: 'lead', g: 'no' }, say: 'Lead stops the X-rays. It protects people.' }],
    note: 'Simple model: in reality a small part often passes, and a small part is always stopped. Never put your hand into X-rays for fun.', start: { v: 'vis', m: 'glass', g: '' },
    make(s, { root, b }) {
      const BY = .4, H = .42, UPY = .46, X0 = -.61, X1 = .42, WX = { glass: -.33, hand: -.05, lead: .2 }, KS = ['glass', 'hand', 'lead'], o = { u: { glass: 0, hand: 1, lead: 1 }, f: X0, k: 0 }, tested = new Set(), W1 = X.wave(root, 620, .0095), gun = X.gun(root, b, -.76, BY), q = () => S[WV[s.P.v]], auto = () => LAB.app.mode === 'auto'; s.in = { glass: 1, hand: 0, lead: 0 };
      const inn = k => auto() ? k === s.P.m : !!s.in[k], list = () => KS.filter(inn), stopBy = () => list().find(k => !PASS[k][s.P.v]), pass = () => !stopBy(), on = () => auto() ? s.P.g !== '' : !!s.run, aim = () => { const k = stopBy(); return k ? WX[k] - (k === 'hand' ? .07 : k === 'lead' ? .04 : .015) : X1; }, there = () => on() && o.f >= aim() - .002, fire = () => { s.run = 1; o.f = X0; };
      const wall = {}; for (const k of KS) { const g = wall[k] = new T.Group(); root.add(g); g.add(K.mesh(K.cyl(.006, .006, .7, 10), M.steel(), [0, H / 2 + .35, 0]), K.mesh(K.rbox(.07, .02, .07, .006), X.std(0xf2b01e, { emissive: 0xf2b01e, emissiveIntensity: .2 }), [0, H / 2 + .01, 0])); } b.add(K.rbox(.78, .03, .05, .008), X.std(0x53687c), [-.06, 1.13, 0]); for (const x of [-.45, .33]) b.add(K.cyl(.01, .01, 1.13, 14), X.std(0x53687c), [x, .565, -.24]).add(K.rbox(.03, .03, .26, .006), X.std(0x53687c), [x, 1.13, -.12]);
      { const m = new T.MeshPhysicalMaterial({ color: 0xa8e0ff, transparent: true, opacity: .34, roughness: .05, clearcoat: 1, depthWrite: false, emissive: 0x3a90c0, emissiveIntensity: .25 }), p = K.mesh(K.rbox(.03, H, .4, .006), m, null, null, false), fr = X.std(0xd8e6f0, { emissive: 0xd8e6f0, emissiveIntensity: .1 }); p.renderOrder = 7; wall.glass.add(p); for (const z of [-1, 1]) wall.glass.add(K.mesh(K.rbox(.045, H, .018, .005), fr, [0, 0, z * .2]), K.mesh(K.rbox(.045, .018, .4, .005), fr, [0, z * H / 2, 0])); }
      { const sk = X.std(0xe8a884, { roughness: .6, emissive: 0xe8a884, emissiveIntensity: .1 }), g = new T.Group(), cap = (x0, y0, x1, y1, r) => { const L = Math.hypot(x1 - x0, y1 - y0), m = K.mesh(K.lathe([[0, -r], [r * .7, -r * .7], [r, 0], [r * .92, L], [r * .65, L + r * .65], [0, L + r * .92]], 20), sk, [x0, y0, 0]); m.rotation.z = -Math.atan2(x1 - x0, y1 - y0); g.add(m); }; g.add(K.mesh(K.rbox(.25, .27, .075, .036), sk, [0, .42, 0])); cap(0, .05, 0, .3, .07); cap(-.11, .38, -.2, .53, .034); cap(-.088, .55, -.1, .72, .029); cap(-.03, .56, -.032, .78, .03); cap(.03, .56, .034, .76, .029); cap(.09, .54, .1, .69, .025); g.rotation.y = .85; g.scale.setScalar(.56); g.position.y = -.24; wall.hand.add(g); }
      wall.lead.add(K.mesh(K.rbox(.08, H, .4, .012), new T.MeshStandardMaterial({ color: 0x8b97a5, metalness: .55, roughness: .45, emissive: 0x3a4552, emissiveIntensity: .5 })));
      const scr = K.screen(.5, .6, 560); scr.position.set(.7, BY + .06, -.02); scr.rotation.y = -.42; root.add(scr); scr.add(K.mesh(K.rbox(.54, .64, .02, .01), X.std(0xf2b01e), [0, 0, -.014])); b.add(K.cyl(.012, .016, .16, 14), M.steel(), [.7, .07, -.03]).add(K.cyl(.09, .1, .02, 36), X.std(0x8fa3b5), [.7, .01, -.03]);
      const V4 = Object.keys(WV), NM = { radio: 'radio', vis: 'light', uv: 'UV', x: 'X-ray' }, sync1 = () => { const L = list(); if (L.length === 1) s.P.m = L[0]; else s.P.m = ''; s.P.g = ''; }, yy = k => BY + UPY * o.u[k];
      X.grab(s, { n: 'gun', r: .15, hint: '✋ tap: on, off', at: () => [-.76, BY, .1], tap: () => { s.P.g = ''; if (s.run) { s.run = 0; o.f = X0; } else fire(); } });
      for (const k of KS) { const g = X.grab(s, { n: k, kin: 'wall', box: [k === 'hand' ? .1 : .08, .2], hint: k === 'hand' ? '✋ pull me down' : '', at: () => [WX[k], yy(k), 0], down: () => { g.go = 1; }, move: p => { o.u[k] = K.clamp((p[1] - BY) / UPY, 0, 1); const v = o.u[k] < .5 ? 1 : 0; if (v !== s.in[k]) { s.in[k] = v; sync1(); } }, up: () => { g.go = 0; }, tap: () => { s.in[k] = s.in[k] ? 0 : 1; sync1(); } }); wall[k].h = g; }
      const rack = X.rack(s, root, b, V4.map(v => ({ k: 'w' + v, n: S[WV[v]].n, c: S[WV[v]].c, t: NM[v], first: 2 })), { x: -.84, dx: .12, y: .17, z: .17, gun: [-.7, BY], hint: '✋ put me in the machine' }, i => { s.P.v = V4[i]; s.P.g = ''; fire(); });
      const log = () => { const L = list(); return [q().s, L.length ? L.join(' + ') : 'nothing', pass() ? 'gets through' : 'stopped']; };
      return {
        tmax: 5, pass, list, there, front: () => o.f, right: () => on() && s.P.g !== '' && (s.P.g === 'yes') === pass(), tests: () => tested.size, clock: () => on() ? 'machine on' : 'machine off', home() { s.in = { glass: 1, hand: 0, lead: 0 }; s.run = 0; o.f = X0; s.told = ''; if (s.P) s.P.m = 'glass'; }, onParam(k) { if (k === 'g') { if (s.P.g !== '') { fire(); const L = list(); if (L.length === 1) tested.add(s.P.v + L[0]); s.note(log()); s.told = log().join(); } } else { s.P.g = ''; s.run = 0; o.f = X0; if (k === 'm') s.in = { glass: +(s.P.m === 'glass'), hand: +(s.P.m === 'hand'), lead: +(s.P.m === 'lead') }; } }, clear() { s.rows.length = 0; tested.clear(); s.P.g = ''; },
        sync() {
          const p = s.P, c = q().c, dt = Math.max(0, Math.min(.1, s.k - o.k)); o.k = s.k; if (auto() && o.sc !== LAB.app.sc + '|' + p.v + p.m) { o.sc = LAB.app.sc + '|' + p.v + p.m; o.f = X0; } gun(on() ? c : 0x40566c); rack.put(); for (const k of KS) { if (!wall[k].h.go) { const a = inn(k) ? 0 : 1; o.u[k] = Math.abs(a - o.u[k]) < .002 ? a : o.u[k] + (a - o.u[k]) * .2; } wall[k].position.set(WX[k], yy(k), 0); }
          const e = aim(); if (on()) o.f = Math.min(e, o.f + dt * .9); else o.f = X0; const w = X1 - X0, end = (o.f - X0) / w; if (end > .005) W1.put(X0, X1, BY, .1, X.CYC[WV[p.v]] * .75, .085, s.k * 5, c, end); else W1.count = 0;
          const full = there(), by = stopBy(); if (full && !auto()) { const L = list(), key = log().join(); if (L.length === 1) tested.add(p.v + L[0]); if (s.told !== key) { s.told = key; s.note(log()); } }
          const mode = !full ? 'off' : by ? by === 'hand' && p.v === 'vis' ? 'shadow' : 'dark' : p.v === 'x' && inn('hand') ? 'bones' : 'lit' + p.v; scr.set(mode, (g, W, H) => { if (mode === 'bones') return X.hand(g, W, H, 'bones'); if (mode === 'shadow') { g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, W, H); const F = [[.3, .56, .1, .36], [.41, .5, .36, .12], [.5, .48, .5, .06], [.59, .5, .64, .1], [.67, .56, .78, .22]]; g.strokeStyle = g.fillStyle = '#15202c'; g.lineCap = 'round'; g.lineWidth = H * .115; F.forEach(f => { g.beginPath(); g.moveTo(f[0] * W, f[1] * H); g.lineTo(f[2] * W, f[3] * H); g.stroke(); }); g.beginPath(); g.ellipse(W * .49, H * .68, W * .2, H * .2, 0, 0, 7); g.fill(); g.lineWidth = H * .22; g.beginPath(); g.moveTo(W * .49, H * .8); g.lineTo(W * .49, H * .97); g.stroke(); return; } g.fillStyle = mode === 'off' ? '#0c1c2c' : mode === 'dark' ? '#070d14' : p.v === 'vis' ? '#ffe9a8' : LAB.css(c); g.fillRect(0, 0, W, H); });
        },
        read() {
          const p = s.P, L = list(), by = stopBy(), k = L[0] + p.v, N = q().n[0].toUpperCase() + q().n.slice(1), good = s.right() || auto(), pl = p.v === 'vis' || p.v === 'uv', A = { glass: 'the glass', hand: 'the hand', lead: 'the lead' }, is = pl ? pass() ? 'it gets through' : 'it is stopped' : pass() ? 'they get through' : 'they are stopped';
          const why = L.length === 1 ? WHY[k] : !L.length ? 'Nothing stands in the way. Pull a wall down and see what happens.' : by ? `${A[by][0].toUpperCase() + A[by].slice(1)} stops ${pl ? 'it' : 'them'}. One wall is enough, the others do not matter.` : `${pl ? 'It passes' : 'They pass'} through ${L.map(x => A[x]).join(' and ')}.`;
          const v = !on() ? ['equation', L.length === 1 ? `${N} ${pl ? 'meets' : 'meet'} ${p.m === 'hand' ? 'a hand' : p.m}` : `${N} and ${['no wall', '', 'two walls', 'three walls'][L.length]}`, `${pl ? 'Does it' : 'Do they'} reach the screen? Make your guess, or tap the machine to switch it on.`] : p.g !== '' ? [good ? 'equation rest' : 'equation', `${good ? 'Right: ' : 'No: '}${is}`, why] : ['equation', `${N}: ${is}`, why];
          return { r: { w: q().s, m: L.length ? L.join(' + ') : 'no wall', r: on() ? pass() ? 'gets through' : 'stopped' : '?', n: (LAB.app.mode === 'auto' ? '–' : tested.size + ' of 12') }, verdict: v, table: LAB.rec(s, ['Wave', 'Wall', 'Result'], 'Test one') };
        },
        labels: [{ cls: 'cyan', text: () => q().s, at: v => v.set(-.74, BY + .15, 0), pr: 9, lift: 2 }, ...KS.map(k => ({ cls: 'gold', text: () => k, at: v => v.set(WX[k], yy(k) - H / 2 - .06, .1), pr: 9, lift: -10 })), { text: 'screen', at: v => v.set(.7, .8, 0), pr: 8, lift: 2 }, rack.label]
      };
    }
  });
})();

/* ===== tab: challenge ===== */
LAB.quiz({
  title: 'Know the family', place: 'stage', note: 'All seven members are equally fast in empty space: 300 000 km per second, or 300 million metres per second.', explain: 'Five short tasks about the seven members of the family.',
  params: [{ key: 'l', type: 'choice', label: 'The longest waves', options: LAB.pick('X-rays', 'infrared', 'radio') }, { key: 'u', type: 'range', label: 'Time', min: 0, max: 5, step: 1, dec: 0, unit: 's', def: 0 }, { key: 'w', type: 'range', label: 'Length of one wave', min: 0, max: 10, step: 1, dec: 0, unit: 'm', def: 0 }, { key: 'a', type: 'choice', label: 'The apron contains', options: LAB.pick('cotton', 'lead', 'glass') }, { key: 'o', type: 'choice', label: 'Ozone holds back', options: LAB.pick(['radio waves', 'radio'], ['ultraviolet', 'UV'], ['visible light', 'light']) }],
  missions: {
    1: { n: 'Longest of all', q: 'Which of these three has the longest waves?', use: ['l'], check: P => P.l === 'radio' || (P.l === 'X-rays' ? 'X-rays are as short as an atom.' : 'Infrared waves are much shorter than a millimetre.'), eff: 'Radio waves can be many metres long.' },
    2: { n: 'A fair race', q: 'A radio signal needs 1 second for 300 000 km in empty space. How long does a gamma ray need for the same way?', use: ['u'], check: P => P.u === 1 || (P.u === 0 ? 'Even the fastest wave needs some time.' : 'Is one member of the family faster than another?'), eff: 'Also 1 second. All members are equally fast.' },
    3: { n: 'Your radio station', q: 'A station sends 100 million waves per second. The speed is 300 million metres per second. How long is one wave?', use: ['w'], check: P => P.w === 3 || 'In one second 100 million waves fill 300 million metres. Divide!', eff: '300 million ÷ 100 million = 3 m.' },
    4: { n: 'Protect the patient', q: 'At the dentist you wear a heavy apron during the X-ray picture. What is inside?', use: ['a'], check: P => P.a === 'lead' || (P.a === 'cotton' ? 'X-rays pass through cotton easily.' : 'Thin glass stops only a small part of the X-rays.'), eff: 'Lead stops X-rays very well.' },
    5: { n: 'The shield of the Earth', q: 'High above us lies the ozone layer. Which part of the sunlight does it hold back for us?', use: ['o'], check: P => P.o === 'ultraviolet' || (P.o === 'visible light' ? 'Then it would be dark on the Earth.' : 'Radio waves do not burn our skin.'), eff: 'Ozone takes up most of the dangerous ultraviolet light.' }
  },
  steps: ['Read the mission.', 'Think of the ladder from radio to gamma.', 'Set your answer.', 'Press Check. If it is wrong, read the hint.'], remember: ['Long to short: radio, micro, infrared, visible, UV, X-rays, gamma.', 'All have the same speed in empty space.', 'c = f λ', 'Ozone protects us from ultraviolet light, lead from X-rays.'],
  auto: [{ set: { m: 2, u: 5 }, say: 'Is a gamma ray slower? No!' }, { set: { m: 2, u: 1 }, say: 'All members are equally fast: 1 second. Correct.' }, { set: { m: 3, w: 3 }, say: '300 million divided by 100 million: 3 metres.' }]
}, { 1: [['family', 'seven', 'members'], ['wanted', 'longest', 'waves'], ['it is', 'radio', 'many metres']], 2: [['way', '300 000', 'km'], ['radio needs', '1 second', ''], ['gamma', 'the same', '1 second']], 3: [['per second', '100 million', 'waves'], ['speed', '300 million', 'm in a second'], ['one wave', '3 m', '']], 4: [['picture with', 'X-rays', ''], ['apron', 'heavy', ''], ['inside', 'lead', '']], 5: [['shield', 'ozone', 'high in the air'], ['light from', 'the sun', ''], ['held back', 'UV', 'ultraviolet']] }, { u: ' s', w: ' m' });
