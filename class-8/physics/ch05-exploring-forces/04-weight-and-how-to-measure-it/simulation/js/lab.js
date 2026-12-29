/* Weight and how to measure it: a spring balance, a home-made scale, mass against weight, one bag on four worlds, and five missions. */

/* ===== models/weighing ===== */
/* Spring balance, dial balance, beam balance, things to weigh, and the other worlds. W.item[name](b) builds a thing with its foot at y = 0. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, S = LAB.sdf, F = LAB.fmt, N = LAB.noise, one = [1, 1, 1], W = LAB.weigh = {};
  W.G = { earth: 9.8, moon: 1.62, mars: 3.7, jupiter: 24.8 }; W.NAME = { earth: 'Earth', moon: 'Moon', mars: 'Mars', jupiter: 'Jupiter' };
  /* 0 → 1 with a few swings: springs and beams overshoot and settle */
  W.settle = (t, w = 11, k = 2.6) => t <= 0 ? 0 : t > 2.6 ? 1 : 1 - Math.exp(-k * t) * Math.cos(w * t) * (1 - K.smooth((t - 1.8) / .8));
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o));
  /* brighter than pure metal, because most places here have a dark ceiling to reflect */
  const brass = W.brass = () => K.once('brass4', () => std(0xe9bc52, { metalness: .62, roughness: .33, envMapIntensity: 1.1 })), tin = () => K.once('tin4', () => std(0xdfe5ea, { metalness: .6, roughness: .26, envMapIntensity: 1.1 }));
  const print = (key, w, h, draw, o) => K.once('pr-' + key, () => new T.MeshStandardMaterial(Object.assign({ map: K.canvasTex(w, h, draw), roughness: .6, envMapIntensity: .5 }, o)));

  /* ---------- coil spring that follows its two ends ---------- */
  W.coil = (n, R, r, mat) => {
    const A = n * 18, B = 8, g = new T.BufferGeometry(), P = new Float32Array((A + 1) * B * 3), Q = new Float32Array(P.length), ix = [];
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * B + j, b = i * B + (j + 1) % B; ix.push(a, b, a + B, b, b + B, a + B); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setIndex(ix); const m = K.mesh(g, mat || M.steel()); m.frustumCulled = false; let last = '';
    m.put = (y0, y1) => {
      const k = y0.toFixed(5) + y1.toFixed(5); if (k === last) return; last = k; const w = 2 * Math.PI * n;
      for (let i = 0; i <= A; i++) { const u = i / A, a = w * u, e = Math.min(1, u * 14, (1 - u) * 14), c = Math.cos(a), s = Math.sin(a), rr = R * (.15 + .85 * e), y = y0 + (y1 - y0) * u, l = Math.hypot(R * w, y1 - y0), tx = -s * R * w / l, ty = (y1 - y0) / l, tz = c * R * w / l, nx = ty * s, ny = tz * c - tx * s, nz = -ty * c;
        for (let j = 0; j < B; j++) { const f = j / B * 2 * Math.PI, p = Math.cos(f), q = Math.sin(f), o = 3 * (i * B + j); Q[o] = c * p + nx * q; Q[o + 1] = ny * q; Q[o + 2] = s * p + nz * q; P[o] = rr * c + r * Q[o]; P[o + 1] = y + r * Q[o + 1]; P[o + 2] = rr * s + r * Q[o + 2]; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    }; return m;
  };

  /* ---------- spring balance ---------- */
  /* The top ring hangs at y = 0. o.max newton move the pointer by 0.25 m. o.num: step of the numbers, o.tick: step of the lines. o.kg: second face in kilogram, marked on the Earth. */
  W.SPAN = .25; W.DROP = .456; // from the ring to the place where a load hangs, empty hook
  const face = (max, num, tick, unit, col, note) => K.once(['face', max, num, unit].join(), () => new T.MeshStandardMaterial({ roughness: .55, envMapIntensity: .4, map: K.canvasTex(600, 1340, (g, w, h) => {
    const px = h / .335, Y = v => (.0455 + v / max * .25) * px; g.fillStyle = '#fbf8ec'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.textAlign = 'center'; g.font = '800 112px system-ui,sans-serif'; g.fillText(unit, w * .2, 112); g.fillText(unit, w * .8, 112);
    for (let i = 0; i * tick <= max + 1e-6; i++) { const v = i * tick, big = Math.abs(v / num - Math.round(v / num)) < 1e-6, y = Y(v); g.fillStyle = '#1b2733'; const l = big ? 84 : 46, e = big ? 9 : 5; g.fillRect(0, y - e / 2, l, e); g.fillRect(w - l, y - e / 2, l, e); if (big) { g.font = '800 96px system-ui,sans-serif'; const s = String(+v.toFixed(1)); g.fillText(s, 158, y + 34); g.fillText(s, w - 158, y + 34); } }
    if (note) { g.fillStyle = col; g.font = '700 40px system-ui,sans-serif'; g.fillText(note, w / 2, h - 26); }
  }) }));
  W.spring = (root, x, y, z, o = {}) => {
    const max = o.max || 10, g = new T.Group(), b = new K.Batch(), Y0 = -.1, body = M.paint(o.col || 0x1f5fb8); g.position.set(x, y, z); root.add(g);
    b.add(new T.TorusGeometry(.014, .003, 12, 32), M.steel(), [0, -.014, 0]).add(K.cyl(.007, .009, .022, 20), M.steel(), [0, -.038, 0]).add(K.rbox(.17, .372, .016, .008), body, [0, -.228, -.012]);
    for (const s of [-1, 1]) b.add(K.rbox(.009, .372, .044, .004, 1), body, [s * .0815, -.228, .006]).add(K.rbox(.17, .012, .044, .005, 1), body, [0, -.228 + s * .18, .006]).add(K.zcyl(.004, .004, .004, 14), M.steel(), [s * .0815, -.055, .029]).add(K.zcyl(.004, .004, .004, 14), M.steel(), [s * .0815, -.401, .029]);
    b.add(K.cyl(.0055, .0055, .014, 16), brass(), [0, -.418, .008]).build(g);
    const fN = K.mesh(new T.PlaneGeometry(.154, .335), face(max, o.num || 1, o.tick || .2, 'N', '#0b3b7a'), [0, -.2225, -.0035], null, false); g.add(fN); let fK = null; if (o.kg) { fK = K.mesh(new T.PlaneGeometry(.154, .335), face(max / 9.8, .5, .1, 'kg', '#b3152f', 'made on Earth'), [0, -.2225, -.0035], null, false); g.add(fK); }
    const glass = K.mesh(new T.PlaneGeometry(.156, .35), M.glass(0xd8eef6, .08), [0, -.228, .025], null, false); glass.receiveShadow = false; g.add(glass);
    const coil = W.coil(13, .0135, .0021); coil.position.z = .008; g.add(coil); const m = new T.Group(), mb = new K.Batch(); g.add(m);
    mb.add(K.cyl(.0145, .0145, .007, 30), M.steel(), [0, 0, .008]).add(K.rbox(.146, .0044, .003, .0014, 1), K.once('needle', () => std(0xe01030, { emissive: 0xc00820, emissiveIntensity: .5 })), [0, 0, .0015]).add(K.cyl(.0028, .0028, .33, 14), M.steel(), [0, -.166, .008]).add(new T.TorusGeometry(.011, .0026, 10, 30, 4.7), M.steel(), [0, -.342, .008], [0, 0, 2.35]).build(m);
    const load = new T.Group(); load.position.set(0, -.356, .008); m.add(load);
    return { g, load, max, face(kg) { fN.visible = !kg; if (fK) fK.visible = !!kg; }, y: f => y + Y0 - f / max * W.SPAN, hook: f => y - W.DROP - f / max * W.SPAN, set(f) { const d = K.clamp(f / max, -.03, 1.045) * W.SPAN; m.position.y = Y0 - d; coil.put(-.05, Y0 - d + .003); } };
  };
  /* Steel stand whose arm holds a balance at height y above x */
  W.stand = (b, x, y, arm = .16, z = 0) => { b.add(K.rbox(.32, .022, .24, .009), M.black(), [x + arm * .5, .011, z - .035]).add(K.cyl(.0095, .0095, y + .05, 24), M.steel(), [x + arm, (y + .05) / 2 + .02, z - .06]).add(K.cyl(.0125, .0125, .02, 24), M.black(), [x + arm, y + .08, z - .06]).add(K.rbox(.036, .036, .036, .008), M.paint(0x1f74d6), [x + arm, y + .02, z - .06]).add(K.tube([[x + arm, y + .02, z - .06], [x + arm * .5, y + .02, z - .036], [x + .02, y + .02, z - .004], [x, y + .013, z], [x - .004, y - .002, z], [x + .008, y - .007, z]], .0052, 50, 12, false, .4), M.steel()).add(K.zcyl(.011, .011, .05, 6), brass(), [x + arm, y + .02, z - .03]); };

  /* ---------- dial balance ---------- */
  /* Round hanging balance: the pointer goes once round for o.max newton. Centre of the dial at y = 0. */
  W.dial = (root, x, y, z, max = 160) => {
    const g = new T.Group(), b = new K.Batch(), R = .2; g.position.set(x, y, z); root.add(g); const tx = K.canvasTex(1024, 1024, (c, w) => {
      const q = w / 2; c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, w, w); c.translate(q, q); c.fillStyle = '#1b2733'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let v = 0; v < max; v += 2) { const a = v / max * 2 * Math.PI, big = v % 20 === 0, mid = v % 10 === 0; c.save(); c.rotate(a); c.fillRect(-(big ? 5 : 2.5), -q * .96, big ? 10 : 5, q * (big ? .15 : mid ? .11 : .07)); c.restore(); if (big) { c.font = '800 92px system-ui,sans-serif'; c.fillText(String(v), Math.sin(a) * q * .67, -Math.cos(a) * q * .67); } }
      c.fillStyle = '#0b3b7a'; c.font = '800 88px system-ui,sans-serif'; c.fillText('N', 0, q * .32); c.setTransform(1, 0, 0, 1, 0, 0);
    });
    b.add(K.cyl(R + .016, R + .016, .07, 72).rotateX(HP), M.paint(0xb3202f), [0, 0, -.01]).add(new T.TorusGeometry(R + .008, .011, 14, 90), M.chrome(), [0, 0, .028]).add(new T.TorusGeometry(.02, .005, 12, 36), M.steel(), [0, R + .055, 0]).add(K.cyl(.012, .015, .03, 24), M.steel(), [0, R + .025, 0]).add(K.cyl(.014, .012, .04, 24), M.steel(), [0, -R - .03, 0]).build(g);
    g.add(K.mesh(new T.CircleGeometry(R, 72), new T.MeshStandardMaterial({ map: tx, roughness: .5, envMapIntensity: .4 }), [0, 0, .0262], null, false)); const gl = K.mesh(new T.CircleGeometry(R, 72), M.glass(0xd8eef6, .07), [0, 0, .041], null, false); gl.receiveShadow = false; g.add(gl);
    const nd = new T.Group(), nb = new K.Batch(); nb.add(K.extrude([[-.0065, -.04], [.0065, -.04], [.0035, .13], [0, .165], [-.0035, .13]], .003, .0006), K.once('needle', () => std(0xe01030)), [0, 0, .031]).add(K.zcyl(.014, .014, .008, 30), M.steel(), [0, 0, .033]).build(nd); g.add(nd);
    const rod = new T.Group(), rb = new K.Batch(); rb.add(K.cyl(.0045, .0045, .1, 16), M.steel(), [0, -.05, 0]).add(new T.TorusGeometry(.017, .0045, 10, 32, 4.7), M.steel(), [0, -.116, 0], [0, 0, 2.35]).build(rod); g.add(rod); const load = new T.Group(); load.position.y = -.138; rod.add(load);
    return { g, load, set(f) { nd.rotation.z = -f / max * 2 * Math.PI; rod.position.y = -R - .02 - f / max * .04; }, y: f => y - R - .02 - f / max * .04 - .138 };
  };

  /* ---------- beam balance ---------- */
  /* Two pans on a brass beam. set(a): positive = the right pan goes down. */
  W.beam = (root, x, z = 0) => {
    const g = new T.Group(), b = new K.Batch(), P = .5, L = .25, D = .4, r = .125, br = brass(); g.position.set(x, 0, z); root.add(g);
    b.add(K.rbox(.34, .028, .17, .012), M.wood(), [0, .014, -.01]).add(K.lathe([[0, 0], [.045, 0], [.045, .008], [.02, .02], [.012, .05], [.012, .2], [.016, .21], [.011, .22], [.009, .47], [.014, .48], [.014, .5], [0, .5]], 40), br, [0, .026, -.018]).add(K.zcyl(.011, .011, .05, 28), M.steel(), [0, P, -.006]);
    b.add(new T.PlaneGeometry(.09, .045), print('arc', 256, 128, (c, w, h) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2733'; for (let i = -5; i <= 5; i++) { c.save(); c.translate(w / 2, -h * 1.2); c.rotate(-i * .1); c.fillRect(-2, h * 1.75, i ? 4 : 8, i ? 26 : 44); c.restore(); } }), [0, P - .165, -.004]).build(g);
    const bm = new T.Group(), bb = new K.Batch(); bm.position.set(0, P, .012); g.add(bm); bb.add(K.extrude([[-L - .012, -.006], [-L - .012, .006], [-.03, .02], [0, .032], [.03, .02], [L + .012, .006], [L + .012, -.006], [.03, -.012], [-.03, -.012]], .01, .0025), br).add(new T.SphereGeometry(.009, 20, 14), br, [0, .037, 0]).add(K.extrude([[-.004, 0], [.004, 0], [0, -.17]], .002, .0004), M.steel(), [0, -.01, -.006]); for (const s of [-1, 1]) bb.add(new T.TorusGeometry(.007, .002, 10, 24), M.steel(), [s * L, -.01, 0], [0, HP, 0]).add(K.zcyl(.006, .006, .016, 18), M.steel(), [s * L, 0, 0]); bb.build(bm);
    const pans = [-1, 1].map(s => { const p = new T.Group(), q = new K.Batch(); q.add(K.lathe([[0, 0], [r * .8, 0], [r * .97, .008], [r, .018], [r * .985, .018], [r * .94, .009], [r * .78, .003], [0, .003]], 60), br, [0, -D - .003, 0]).add(new T.SphereGeometry(.006, 14, 10), br, [0, -.006, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .52, e = [Math.cos(a) * r * .985, -D + .013, Math.sin(a) * r * .985], c = Math.hypot(e[0], e[1] + .006, e[2]), v = new T.Vector3(e[0], e[1] + .006, e[2]).normalize(), qn = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); q.add(K.cyl(.0013, .0013, c, 8), br, [e[0] / 2, (e[1] - .006) / 2, e[2] / 2], [qn.x, qn.y, qn.z]).add(new T.SphereGeometry(.0036, 10, 8), br, e); } q.build(p); g.add(p); const top = new T.Group(); top.position.y = -D; p.add(top); return { p, top, s }; });
    return { g, L: pans[0].top, R: pans[1].top, x, set(a) { bm.rotation.z = -a; for (const q of pans) q.p.position.set(q.s * L * Math.cos(a), P - .012 - q.s * L * Math.sin(a), .012); }, y: (a, s) => P - .012 - s * L * Math.sin(a) - D };
  };
  W.lean = d => .17 * Math.tanh(d / .12); // sensitive: 100 g of difference tips the beam clearly
  /* Brass weights that make any mass up to 3 kg in steps of 100 g */
  W.set = root => { const Q = [[1, -.04, .012, .025], [1, .04, .012, .025], [.5, 0, -.045, .0198], [.2, 0, .055, .0146], [.2, .045, .058, .0146], [.1, -.04, .062, .0116]], M0 = Q.map(([m, x, z, r]) => { const h = r * 2.1, o = K.mesh(K.lathe([[0, 0], [r * .95, 0], [r, r * .06], [r, h * .82], [r * .9, h * .9], [r * .3, h * .94], [r * .28, h * 1.05], [r * .46, h * 1.15], [r * .46, h * 1.26], [r * .28, h * 1.34], [0, h * 1.35]], 36), brass(), [x, 0, z]); root.add(o); return o; }); return kg => { let l = Math.round(kg * 10); Q.forEach(([m], i) => { const k = Math.round(m * 10); M0[i].visible = l >= k; if (l >= k) l -= k; }); }; };

  /* ---------- things to weigh ---------- */
  const twine = () => K.once('twine', () => std(0xe9dcc0)), loop = (b, y0, y1) => b.add(K.cyl(.0013, .0013, Math.max(.001, y1 - .014 - y0), 8), twine(), [0, (y0 + y1 - .014) / 2, 0]).add(new T.TorusGeometry(.007, .0014, 8, 24), twine(), [0, y1 - .007, 0]);
  const sack = (b, w, h, d, name, kg, col, pale) => { // sewn packet with a label
    b.add(K.once('sack' + w, () => S.mesh((x, y, z) => { const t = (y - h * .5) / (h * .5), f = 1 - .34 * Math.max(0, t) ** 4, bx = S.box(x / f, y, z, 0, h * .5, 0, w / 2, h / 2, d / 2 * (1 - .55 * Math.max(0, t) ** 3), d * .42); return bx * .8 + .0012 * Math.sin(x * 95 + y * 40) * Math.max(0, t); }, [-w * .6, -.01, -d * .7], [w * .6, h + .012, d * .7], .0062)), M.cloth(pale));
    b.add(new T.PlaneGeometry(w * .66, h * .55), print(name + kg, 512, 512, (c, W0, H) => { c.fillStyle = col; c.fillRect(0, 0, W0, H); c.fillStyle = '#fffdf2'; c.fillRect(18, 18, W0 - 36, H - 36); c.fillStyle = col; c.textAlign = 'center'; c.font = '800 150px system-ui,sans-serif'; c.fillText(name, W0 / 2, kg ? 215 : 300); c.font = '800 130px system-ui,sans-serif'; c.fillText(kg, W0 / 2, 400); }), [0, h * .46, d / 2 + .0016]);
  };
  W.item = {
    apple(b) {
      const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI, r = .037 * (1 - .3 * Math.max(0, Math.cos(Math.PI - a)) ** 9 - .14 * Math.max(0, Math.cos(a)) ** 9); p.push([Math.max(0, r * Math.sin(a) * 1.08), .035 - r * Math.cos(a)]); }
      b.add(K.lathe(p, 48), K.once('m-apple', () => new T.MeshPhysicalMaterial({ roughness: .32, clearcoat: .8, clearcoatRoughness: .2, envMapIntensity: .8, map: K.canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9a63a'); g.addColorStop(.18, '#c4262c'); g.addColorStop(.8, '#a5121f'); g.addColorStop(1, '#b8892f'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = r() > .5 ? 'rgba(240,170,70,.16)' : 'rgba(110,0,14,.18)'; c.fillRect(r() * w, r() * h * .8, 1 + r() * 3, 20 + r() * 60); } }) })));
      b.add(K.tube([[0, .058, 0], [.001, .068, 0], [.004, .079, .001]], .0017, 12, 8), M.bark()).add(K.once('leafy', () => { const g = new T.SphereGeometry(1, 16, 10); g.scale(.017, .0016, .008); return g; }), std(0x4c9a3f, { roughness: .6 }), [.02, .079, .002], [0, .3, .35]); return .078;
    },
    tiffin(b) {
      const st = tin(); for (let i = 0; i < 3; i++) b.add(K.lathe([[0, 0], [.054, 0], [.06, .006], [.06, .047], [.0635, .049], [.0635, .055], [0, .055]], 56), st, [0, .008 + i * .056, 0]); b.add(K.lathe([[0, 0], [.0635, 0], [.0635, .006], [.05, .014], [.012, .017], [.012, .025], [0, .026]], 56), st, [0, .176, 0]);
      const bar = tin(); for (const s of [-1, 1]) b.add(K.rbox(.004, .2, .02, .0015, 1), bar, [s * .0675, .104, 0]).add(K.rbox(.009, .03, .012, .003, 1), M.black(), [s * .072, .15, 0]); b.add(K.rbox(.139, .005, .02, .002, 1), bar, [0, .0035, 0]).add(K.tube([[-.0675, .2, 0], [-.066, .222, 0], [-.045, .238, 0], [0, .243, 0], [.045, .238, 0], [.066, .222, 0], [.0675, .2, 0]], .0045, 40, 10), bar); return .247;
    },
    bottle(b) {
      b.add(K.lathe([[0, .003], [.0325, .003], [.0335, .01], [.0335, .148], [0, .148]], 44), LAB.phy('water4', { color: 0x3f9fe0, roughness: .06, transparent: true, opacity: .62, depthWrite: false })).add(K.lathe([[0, 0], [.034, 0], [.037, .004], [.037, .07], [.0345, .08], [.037, .09], [.037, .162], [.03, .182], [.019, .192], [.019, .2]], 48), M.glass(0xcfeaf8, .22)).add(K.lathe([[0, 0], [.0235, 0], [.0235, .024], [.02, .029], [0, .029]], 40), M.paint(0x1f74d6), [0, .194, 0]).add(new T.TorusGeometry(.0135, .0028, 10, 32), M.paint(0x1f74d6), [0, .234, 0]).add(K.lathe([[.0373, .1], [.0373, .145]], 48), K.once('band', () => std(0xffc83a, { side: T.DoubleSide, roughness: .5 }))); return .245;
    },
    rice(b) { sack(b, .14, .175, .062, 'RICE', '1 kg', '#1f7a3f', 0xf0ead6); return .175; },
    grain(b) { sack(b, .14, .175, .062, 'RICE', '', '#1f7a3f', 0xf0ead6); return .175; },
    dal(b) { sack(b, .11, .138, .05, 'DAL', '500 g', '#b3541e', 0xf2dfae); return .138; },
    pumpkin(b) {
      b.add(K.once('pump', () => S.mesh((x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), q = Math.hypot(r - .032, (y - .062) * 1.0); return q - .056 - .0032 * Math.abs(Math.cos(a * 5)) * Math.min(1, r / .05) + .003; }, [-.1, -.004, -.1], [.1, .126, .1], .006)), LAB.phy('m-pump', { color: 0xd9731c, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 })).add(K.tube([[0, .098, 0], [.002, .118, 0], [.012, .136, .004]], .0075, 14, 10), std(0x5f7a3a, { roughness: .8 })); return .128;
    },
    parcel(b, tag) {
      b.add(K.rbox(.13, .095, .095, .006), K.once('kraft', () => std(0xb98a56, { roughness: .85 })), [0, .0475, 0]); const t = K.once('tape', () => std(0xc23040, { roughness: .6 })); b.add(K.rbox(.132, .012, .097, .004, 1), t, [0, .0475, 0]).add(K.rbox(.012, .097, .097, .004, 1), t, [0, .0475, 0]); for (const s of [-1, 1]) b.add(new T.TorusGeometry(.012, .0035, 8, 24), t, [s * .011, .101, 0], [.5, 0, s * .5]);
      b.add(new T.PlaneGeometry(.045, .045), print('tag' + tag, 128, 128, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b2733'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#b3152f'; c.font = '800 96px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(tag, w / 2, 98); }), [.037, .024, .0485]); return .1;
    },
    /* School bag, 0.3 m wide */
    bag(b) {
      const bx = (x, y, z, ...a) => S.box(x, y, z, ...a); b.add(K.once('bagA', () => S.mesh((x, y, z) => S.smax(bx(x, y, z, 0, .2, 0, .145, .2, .07, .065), -(y + 0), .03) - .003 * Math.sin(y * 34) * Math.min(1, Math.max(0, z * 14)), [-.17, -.012, -.09], [.17, .42, .09], .0115)), M.cloth(0x1f56a8)).add(K.once('bagB', () => S.mesh((x, y, z) => bx(x, y, z, 0, .12, .078, .112, .098, .032, .03), [-.13, .01, .03], [.13, .235, .125], .0095)), M.cloth(0xe07a1c));
      const zip = K.once('zip', () => std(0xf2c230, { roughness: .4, metalness: .3 })); b.add(K.tube([[-.128, .23, .05], [-.12, .33, .053], [-.07, .378, .045], [0, .386, .042], [.07, .378, .045], [.12, .33, .053], [.128, .23, .05]], .0032, 60, 8), zip).add(K.tube([[-.092, .19, .103], [0, .196, .109], [.092, .19, .103]], .003, 30, 8), zip).add(K.rbox(.008, .028, .004, .002, 1), M.steel(), [.09, .178, .108]);
      b.add(K.tube([[-.035, .385, 0], [-.03, .43, 0], [0, .446, 0], [.03, .43, 0], [.035, .385, 0]], .0062, 40, 10), M.cloth(0x14304f)); for (const s of [-1, 1]) b.add(K.tube([[s * .07, .37, -.06], [s * .1, .3, -.115], [s * .105, .18, -.115], [s * .115, .06, -.07]], .011, 40, 8), M.cloth(0x14304f)); b.add(K.zcyl(.022, .022, .004, 30), K.once('badge', () => std(0xfff4d6)), [0, .12, .1105]); return .449;
    },
    /* Brass weights on a hanger. n discs, each .0118 high */
    slot(b, n) { b.add(K.cyl(.029, .029, .0105, 40), brass(), [0, .0055, 0]); for (let i = 1; i < n; i++) b.add(K.cyl(.027, .027, .0108, 40), brass(), [0, .0055 + i * .0118, 0]).add(K.cyl(.0278, .0278, .004, 40), brass(), [0, .0055 + i * .0118, 0]); b.add(K.cyl(.0022, .0022, .155, 12), M.steel(), [0, .085, 0]).add(new T.TorusGeometry(.0075, .002, 8, 26), M.steel(), [0, .169, 0]); return .177; }
  };
  /* A thing as a group with its foot at y = 0. str: metres of string above it. The group knows tall = height of the loop. */
  W.thing = (root, name, str = 0, arg) => {
    const g = new T.Group(), b = new K.Batch(), h = W.item[name](b, arg); if (str) {
      if (name === 'pumpkin') for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), q = [[.03, -.001], [.075, .012], [.0935, .05], [.086, .09], [.055, .13], [0, h + str * .5]]; b.add(K.tube(q.map(([r, y]) => [r * c, y, r * s]), .0013, 40, 6), twine()); }
      if (name === 'rice' || name === 'grain' || name === 'dal') b.add(new T.TorusGeometry(name === 'dal' ? .027 : .034, .003, 8, 30), twine(), [0, h - .013, 0], [HP, 0, 0], [1, .5, 1]);
      loop(b, name === 'pumpkin' ? h + str * .5 : h - .004, h + str);
    } b.build(g); g.tall = h + str; root.add(g); return g;
  };

  /* ---------- astronaut, lander, rover, table ---------- */
  W.astronaut = root => {
    const g = new T.Group(), b = new K.Batch(), k = .05, U = S.smin, suit = K.once('suit', () => std(0xe9edf0, { roughness: .75, envMapIntensity: .45 }));
    b.add(K.once('astro', () => S.mesh((x, y, z) => { let d = U(S.ell(x, y, z, 0, 1.14, 0, .225, .29, .17), S.ell(x, y, z, 0, .87, 0, .2, .17, .165), .1); for (const s of [-1, 1]) { d = U(d, S.cap(x, y, z, [s * .1, .84, 0], [s * .125, .47, .015], .105, .088), k); d = U(d, S.cap(x, y, z, [s * .125, .47, .015], [s * .135, .14, 0], .09, .083), k); d = U(d, S.ell(x, y, z, s * .14, .055, .045, .085, .06, .145), .03); } d = U(d, S.cap(x, y, z, [.21, 1.29, 0], [.37, 1.06, .05], .085, .072), k); d = U(d, S.cap(x, y, z, [.37, 1.06, .05], [.35, .83, .17], .072, .06), k); d = U(d, S.cap(x, y, z, [-.21, 1.29, 0], [-.44, 1.3, .04], .085, .072), k); d = U(d, S.cap(x, y, z, [-.44, 1.3, .04], [-.52, 1.56, .08], .072, .06), k); d = Math.min(d, S.ell(x, y, z, 0, 1.56, 0, .165, .175, .17)); return S.smax(d, -y, .02); }, [-.64, -.02, -.24], [.5, 1.78, .3], .021)), suit);
    b.add(K.rbox(.4, .56, .2, .05, 3), K.once('pack', () => std(0xd4dade, { roughness: .6 })), [0, 1.17, -.235]).add(K.rbox(.05, .02, .02, .008, 1), M.paint(0xdc143c), [.1, 1.46, -.24]); const vis = new T.SphereGeometry(1, 40, 28); vis.scale(.135, .125, .125); b.add(vis, M.metal(0xc98a2a, .12), [0, 1.565, .062]).add(K.rbox(.2, .13, .07, .02), K.once('chest', () => std(0xc4ccd2, { roughness: .5 })), [0, 1.16, .17]);
    [[0xdc143c, -.055], [0x1f74d6, 0], [0xffc020, .055]].forEach(([c, x]) => b.add(K.zcyl(.013, .013, .02, 18), M.paint(c), [x, 1.18, .206])); for (const s of [-1, 1]) b.add(new T.TorusGeometry(.087, .009, 8, 36), M.paint(0xe0701c), [s * .13, .36, .008], [HP, 0, 0]); const gl = (x, y, z, up) => { b.add(new T.SphereGeometry(.058, 22, 16), K.once('glove', () => std(0x7d8a96, { roughness: .8 })), [x, y, z], [0, 0, 0], [1, 1.15, .8]); for (let i = 0; i < 3; i++) b.add(new T.SphereGeometry(.018, 12, 10), K.once('glove', () => std(0x7d8a96)), [x - .03 + i * .03, y + up * .065, z], [0, 0, 0], [1, 1.9, 1]); }; gl(.35, .79, .19, -1); gl(-.535, 1.62, .09, 1); b.build(g); root.add(g); return g;
  };
  const foil = (c = 0xc8973a) => K.once('foil' + c, () => std(c, { metalness: .9, roughness: .38, envMapIntensity: .9, flatShading: true }));
  W.lander = (b, x, z, y = 0, t = 0) => { const at = (g, m, p, r = [0, 0, 0]) => { const c = Math.cos(t), s = Math.sin(t), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, t, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...r)))); b.add(g, m, [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c], [e.x, e.y, e.z]); }, fr = std(0xaab4bc, { metalness: .5, roughness: .4, envMapIntensity: .7 }); at(new T.BoxGeometry(1.7, .95, 1.7, 9, 5, 9), foil(), [0, 1.35, 0]); at(K.box(1.78, .06, 1.78), fr, [0, 1.85, 0]); at(K.box(1.5, .7, .03), std(0x14284e, { roughness: .25, metalness: .3, envMapIntensity: 1 }), [0, 1.38, .87]); for (let i = -3; i <= 3; i++) at(K.box(.012, .7, .034), fr, [i * .21, 1.38, .873]); for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { at(K.tube([[a * .75, 1.05, c * .75], [a * 1.15, .5, c * 1.15], [a * 1.35, .08, c * 1.35]], .04, 12, 10), fr, [0, 0, 0]); at(K.tube([[a * .75, 1.7, c * .75], [a * 1.22, .42, c * 1.22]], .022, 8, 8), fr, [0, 0, 0]); at(K.cyl(.24, .27, .06, 28), foil(0xb9843a), [a * 1.37, .04, c * 1.37]); } for (const a of [-1, 1]) at(K.cyl(.1, .2, .3, 26), M.black(), [a * .4, .74, 0]); at(K.cyl(.02, .02, .7, 10), fr, [.6, 2.2, -.5]); at(new T.SphereGeometry(.24, 26, 10, 0, 6.3, 0, .9), fr, [.6, 2.4, -.5], [2.4, 0, 0]); };
  W.rover = (b, x, z, y = 0) => { const wh = std(0xdfe4e8, { roughness: .5 }), dk = std(0x2a2f34, { metalness: .5, roughness: .5 }); b.add(K.rbox(1.5, .42, 1, .08), wh, [x, y + .95, z]).add(K.rbox(1.62, .05, 1.1, .02), std(0x14284e, { roughness: .25, metalness: .3, envMapIntensity: 1 }), [x, y + 1.19, z]).add(K.cyl(.045, .05, .85, 18), wh, [x + .55, y + 1.6, z + .3]).add(K.rbox(.36, .2, .24, .05), wh, [x + .55, y + 2.08, z + .3]); for (const s of [-.09, .09]) b.add(K.zcyl(.055, .055, .05, 22), dk, [x + .55 + s, y + 2.09, z + .43]); for (const s of [-1, 1]) { b.add(K.tube([[x - .8, y + .4, z + s * .62], [x - .4, y + .85, z + s * .6], [x + .1, y + .8, z + s * .6], [x + .8, y + .4, z + s * .62]], .035, 24, 10), dk); for (const u of [-.8, 0, .8]) b.add(K.cyl(.28, .28, .24, 28).rotateX(HP), dk, [x + u, y + .28, z + s * .68]).add(K.cyl(.17, .17, .26, 22).rotateX(HP), wh, [x + u, y + .28, z + s * .68]); } };
  W.table = (root, G, wood) => { const b = new K.Batch(); if (wood) { const a = std(0x9a6a3e, { roughness: .7 }), c = std(0x7f5229, { roughness: .75 }); for (let i = 0; i < 5; i++) b.add(K.rbox(1.9, .035, .152, .006, 1), i % 2 ? a : c, [0, -.0185, (i - 2) * .158]); for (const x of [-.86, .86]) for (const z of [-.32, .32]) b.add(K.rbox(.065, -G - .03, .065, .008, 1), c, [x, (G - .03) / 2, z]); b.add(K.rbox(1.75, .07, .025, .006, 1), c, [0, -.075, .35]); } else { const al = M.metal(0xb9c2ca, .38); b.add(K.rbox(1.9, .03, .8, .012), M.shell(0x7f8d9a), [0, -.0155, 0]).add(K.rbox(1.92, .018, .82, .008), al, [0, -.032, 0]); for (const x of [-.8, .8]) for (const s of [-1, 1]) b.add(K.tube([[x, -.04, s * .33], [x, G + .02, -s * .33]], .016, 6, 12), al).add(K.rbox(.1, .02, .07, .008), M.black(), [x, G + .011, -s * .34]); b.add(K.cyl(.012, .012, 1.6, 14).rotateZ(HP), al, [0, G / 2 - .02, 0]); } b.build(root); };

  /* ---------- other worlds ---------- */
  const dome = (draw, h = 512) => { const m = new T.Mesh(new T.SphereGeometry(75, 48, 32), new T.MeshBasicMaterial({ map: K.canvasTex(256, h, draw), side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; return m; }, fade = L => (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); L.forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  const pits = seed => { const r = K.rng(seed), L = []; for (let i = 0; i < 90; i++) { const x = (r() - .5) * 46, z = 3 - r() * 38, R = .3 + r() * r() * (z < -8 ? 3.2 : 1.1); if (Math.hypot(x, z) < 2.1 + R * 1.3) continue; L.push([x, z, R, R * .2]); } return (x, z) => { let y = 0; for (const [a, c, R, D] of L) { const d = Math.hypot(x - a, z - c) / R; if (d > 2) continue; y += d < 1 ? -D * (1 - d * d) + D * .35 * d ** 6 : D * .35 * Math.exp(-(((d - 1) / .32) ** 2)); } return y; }; };
  const rocks = (root, n, seed, h, col, big = 1) => { const r = K.rng(seed), I = new T.InstancedMesh(new T.IcosahedronGeometry(.1, 1), std(0xffffff, { flatShading: true }), n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { let x, z; do { x = (r() - .5) * 26; z = 1.6 - r() * 20; } while (Math.abs(x) < 1.7 && z > -1.8); const s = (.25 + r() * r() * 1.9) * big; o.position.set(x, h(x, z) + .02 * s, z); o.scale.set(s, s * (.5 + r() * .4), s * (.7 + r() * .5)); o.rotation.set(r(), r() * 6, r()); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHex(col[i % col.length])); } I.castShadow = I.receiveShadow = true; I.frustumCulled = false; root.add(I); };
  W.world = {
    moon(g) {
      const pit = pits(11), flat = (x, z) => Math.min(1, Math.max(0, (Math.hypot(x, z) - 1.6) / 1.4)), h = (x, z) => flat(x, z) * (pit(x, z) + .1 * (N.fbm(x * .5, z * .5) - .5)) + Math.max(0, (-z - 20) / 16) * 3.4 * N.fbm(x * .09 + 3, z * .09) - .012; g.add(LAB.land(-34, 34, -42, 5, 190, 140, h, (x, z) => { const n = N.fbm(x * 2.2, z * 2.2); return n > .55 ? 0x8f8f8d : n > .42 ? 0x7d7d7b : 0x6c6c6b; }, { envMapIntensity: .1 })); rocks(g, 130, 5, h, [0x8a8a88, 0x6e6e6c, 0x9a9a97]);
      const r = K.rng(9), P = [], C = []; for (let i = 0; i < 2600; i++) { const e = r() ** 1.6 * 1.3, a = r() * 6.283; P.push(66 * Math.cos(e) * Math.cos(a), 66 * Math.sin(e) + .5, 66 * Math.cos(e) * Math.sin(a)); const v = .25 + .75 * r() * r(); C.push(v, v, v); } const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const st = new T.Points(sg, new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, fog: false })); st.frustumCulled = false; g.add(st);
      const E = new T.Mesh(new T.SphereGeometry(1.75, 56, 40), new T.MeshStandardMaterial({ roughness: .7, envMapIntensity: .25, fog: false, map: K.canvasTex(1024, 512, (c, w, H) => { const im = c.createImageData(w, H); for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const u = x / w * 9, v = y / H * 4.5, wr = Math.min(1, Math.min(x, w - x) / 60), n = N.fbm(u + 2, v + 5, 5) * wr + .42 * (1 - wr), lat = Math.abs(y / H - .5) * 2, cl = N.fbm(u * 1.7 + 9, v * 3 + 1, 5) * wr, ice = lat > .86 + n * .1; let q = n > .5 ? (lat < .35 ? [62, 112, 48] : n > .58 ? [150, 122, 72] : [92, 118, 62]) : [16, 62 + n * 60, 140 + n * 60]; if (ice) q = [235, 242, 248]; const k = K.clamp((cl - .47) * 5, 0, .92), o = 4 * (y * w + x); for (let i = 0; i < 3; i++) im.data[o + i] = q[i] + (250 - q[i]) * k; im.data[o + 3] = 255; } c.putImageData(im, 0, 0); }) })); E.position.set(-3.6, 4.9, -48); E.rotation.set(.3, 1.1, .3); g.add(E); g.earth = E;
      const b = new K.Batch(); W.lander(b, -5.4, -10.5, h(-5.4, -10.5) - .03, .5); b.build(g); return { bg: 0x000003, near: 300, far: 900, hemi: [0xb8c4d6, 0x4a4a4c, .14], key: [0xfffaf0, 1.65, [-.62, .55, .42]], rim: .25 };
    },
    mars(g) {
      const pit = pits(23), h = (x, z) => Math.min(1, Math.max(0, (Math.hypot(x, z) - 1.7) / 1.5)) * (pit(x, z) * .35 + .22 * (N.fbm(x * .4, z * .7) - .5)) + Math.min(1, Math.max(0, (-z - 17) / 9)) * 3.1 * N.ridge(x * .07 + 2, z * .06) - .012; g.add(dome(fade([[0, '#8a5a3c'], [.42, '#c98f62'], [.5, '#ecc49a'], [1, '#c98f62']])), LAB.land(-34, 34, -42, 5, 170, 120, h, (x, z, y) => { const n = N.fbm(x * 1.6, z * 2.4); return y > 1.2 ? 0x94482a : n > .54 ? 0xb8623a : n > .42 ? 0xa65230 : 0x8f4427; }, { envMapIntensity: .18 })); rocks(g, 210, 8, h, [0x7d3c24, 0x9a5030, 0x6a3220], 1.25); const b = new K.Batch(); W.rover(b, -4.3, -7.6, h(-4.3, -7.6)); b.build(g);
      return { bg: 0xe0b48a, near: 9, far: 62, hemi: [0xf0c8a0, 0x7a3c24, .5], key: [0xffe8cc, 1.35, [-.45, .8, .5]], rim: .15 };
    },
    jupiter(g) {
      const puff = (x, z) => -3.4 + 2.4 * N.fbm(x * .16, z * .22) + 1.0 * N.fbm(x * .5 + 4, z * .6), band = [0xe9d3b0, 0xc58f5e, 0xf2e2c6, 0xa8683e, 0xe2bd8c, 0xd8a470, 0xf0dcbc]; g.add(dome(fade([[0, '#7a5a48'], [.4, '#c79a74'], [.47, '#e6c6a0'], [.5, '#f4e2c8'], [1, '#d8b088']])), LAB.land(-46, 46, -64, 8, 170, 150, puff, (x, z) => { const u = (-z + 3) * .3 + 1.3 * N.fbm(x * .12, z * .2) + .6 * N.fbm(x * .5, z * .9), i = Math.floor(u), k = K.smooth((u - i - .55) / .45), A = band[(i % 7 + 7) % 7], B = band[((i + 1) % 7 + 7) % 7], m = s => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k) << s; return m(16) | m(8) | m(0); }, { roughness: 1, envMapIntensity: .2 }));
      const top = new K.Batch(), dk = M.frame(0x55606c), al = M.metal(0xb9c2ca, .38), R = 2.15; top.add(K.cyl(R, R, .06, 80), M.shell(0x7e8b97), [0, -.031, 0]).add(K.cyl(R * .86, .5, .5, 60), dk, [0, -.31, 0]).add(new T.TorusGeometry(R, .035, 12, 120), M.paint(0xe0a020), [0, -.02, 0], [HP, 0, 0]); for (let i = 0; i < 5; i++) top.add(new T.RingGeometry(.35 + i * .38, .356 + i * .38, 80).rotateX(-HP), dk, [0, .0012, 0]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; if (Math.sin(a) > .35) continue; top.add(K.cyl(.012, .012, .5, 12), al, [R * .97 * Math.cos(a), .25, R * .97 * Math.sin(a)]); } for (const y of [.27, .5]) top.add(new T.TorusGeometry(R * .97, .011, 10, 100, Math.PI + .7), al, [0, y, 0], [HP, 0, Math.PI - .35]); for (const s of [-1, 1]) top.add(K.cyl(.012, .012, 7, 10), al, [s * R * .97, 3.5, -.35]); top.build(g);
      return { bg: 0xeed8b8, near: 14, far: 88, hemi: [0xffe8cc, 0xb8845a, .62], key: [0xfff0d8, 1.05, [-.35, .9, .5]], rim: .2 };
    }
  };
  /* Lets one scene stand on several worlds. B: a place from LAB.where or LAB.bench; its scenery becomes 'home', lowered by drop. y: ground level of the other worlds. go(name) shows one. */
  W.worlds = (B, y, drop = 0, table) => {
    const home = new T.Group(), all = { home: { g: home } }, L = {}, sc = B.scene; [...B.root.children].filter(c => c !== B.g).forEach(c => home.add(c)); home.position.y = drop; B.root.add(home); sc.traverse(o => { if (o.isHemisphereLight) L.h = o; if (o.isDirectionalLight) L[o.castShadow ? 'k' : 'r'] = o; }); if (!sc.fog) sc.fog = new T.Fog(0x060b14, 300, 900);
    if (L.h) Object.assign(all.home, { bg: sc.background.clone(), near: sc.fog.near, far: sc.fog.far, fog: sc.fog.color.clone(), h: [L.h.color.clone(), L.h.groundColor.clone(), L.h.intensity], k: [L.k.color.clone(), L.k.intensity, L.k.position.clone()], r: L.r.intensity }); const span = L.k ? L.k.position.y / .95 : 1; let cur = 'home', tb = null;
    if (table) { tb = new T.Group(); W.table(tb, y); tb.visible = false; B.root.add(tb); }
    const C = h => new T.Color(h), go = n => { if (n === cur) return; if (!all[n]) { const g = new T.Group(); g.position.y = y; const q = W.world[n](g); all[n] = { g, bg: C(q.bg), fog: C(q.bg), near: q.near, far: q.far, h: [C(q.hemi[0]), C(q.hemi[1]), q.hemi[2]], k: [C(q.key[0]), q.key[1], new T.Vector3(...q.key[2]).multiplyScalar(span)], r: q.rim }; B.root.add(g); } all[cur].g.visible = false; const w = all[n]; w.g.visible = true; cur = n; if (tb) tb.visible = n !== 'home'; if (!L.h) return; sc.background.copy(w.bg); sc.fog.color.copy(w.fog); sc.fog.near = w.near; sc.fog.far = w.far; L.h.color.copy(w.h[0]); L.h.groundColor.copy(w.h[1]); L.h.intensity = w.h[2]; L.k.color.copy(w.k[0]); L.k.intensity = w.k[1]; L.k.position.copy(w.k[2]); L.r.intensity = w.r; };
    return { go, get cur() { return cur; }, home, all };
  };
  /* From p to q in a small arc, u = 0 to 1 */
  W.arc = (o, p, q, u, up = .1) => { const k = K.smooth(u), h = Math.sin(Math.PI * k); o.position.set(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + up * h, p[2] + (q[2] - p[2]) * k + .12 * h); };
  W.gram = kg => kg < .9995 ? Math.round(kg * 1000) + ' g' : F(kg, 1) + ' kg';
})();

/* ===== tabs/1-spring-balance ===== */
/* Tab 1: kitchen things on a 10 N spring balance. The spring gets longer in step with the weight. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, W = LAB.weigh, X = -.06, TOP = 1.0, g0 = W.G.earth, rows = [], TH = 1.0;
  const THING = { apple: { n: 'Apple', kg: .15, p: [-.68, .16] }, tiffin: { n: 'Tiffin', kg: .4, p: [-.55, -.06] }, bottle: { n: 'Bottle', kg: .6, p: [-.38, .14] }, rice: { n: 'Rice', kg: 1, p: [.38, .16] }, slot: { n: 'Weights', p: [.26, .2] } };
  LAB.tabs.push({
    nav: 'Spring balance', title: 'How hard does the Earth pull?', startLabel: 'Hang it up', hold: 2,
    explain: 'Mass tells how much matter is in a thing. We measure it in kilogram. Weight is the pull of the Earth on it. We measure it in newton (N).',
    params: [{ key: 'o', type: 'choice', label: 'Thing to weigh', def: 'apple', physical: true, options: Object.entries(THING).map(([v, q]) => ({ v, label: q.n })) }, { key: 'm', type: 'range', label: 'Brass weights', min: 100, max: 1000, step: 100, dec: 0, unit: 'g', def: 200, physical: true, show: s => s.P.o === 'slot' }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Write it down' }] }],
    reads: [{ k: 'm', label: 'Mass' }, { k: 'w', label: 'Weight', c: 'amber' }, { k: 'x', label: 'Spring is longer by', c: 'cyan' }, { k: 'q', label: 'Weight ÷ mass', c: 'net' }], table: true, tableTitle: 'My weights',
    steps: ['Choose a thing. Guess its weight in newton, then hang it up.', 'Wait until the red pointer is still. Read it and write it down.', 'Weigh at least four things. What do the dots on the screen form?', 'Weigh 200 g and 400 g of brass. How many times longer is the stretch?'],
    remember: ['Weight is a force: the pull of the Earth on a thing. It always points down.', 'The Earth pulls each kilogram with about 9.8 N, nearly 10 N.', 'Two times the weight stretches the spring two times as much.', 'Do not hang more on a balance than its scale shows. The spring can stay long.'],
    auto: [{ set: { o: 'apple', m: 200 }, say: 'The Earth pulls an apple of 150 g with about 1.5 N.' }, { set: { o: 'tiffin', m: 200 }, say: 'The tiffin box has more mass. The spring gets longer.' }, { set: { o: 'slot', m: 500 }, say: '500 g of brass: 4.9 N, and the spring is 12.3 cm longer.' }, { set: { o: 'rice', m: 200 }, say: '1 kg of rice: 9.8 N. Twice the mass, twice the weight.' }],
    note: 'A large school balance: its spring gets 2.5 cm longer for each newton. The mass of the string is left out.',
    build() {
      const { scene, root, s0, g, b } = LAB.where('kitchen', 2.6); W.stand(b, X, TOP, .17); const bal = W.spring(g, X, TOP, 0, { max: 10, num: 1, tick: .2 }), mon = LAB.monitor(root, b, .64, .52, .62, .7, -.3, 640);
      b.add(K.rbox(.5, .016, .3, .007), M.wood(), [-.57, .008, .03]); /* lid, knob and handles for the red pot on the shelf */ b.add(K.lathe([[.143, 0], [.146, .006], [.12, .03], [.03, .048], [0, .05]], 48), M.shell(0xdfe5ea), [-1.5, .175, -.89]).add(K.lathe([[.012, 0], [.012, .016], [.026, .024], [.024, .036], [0, .04]], 28), M.black(), [-1.5, .222, -.89]); for (const e of [-1, 1]) b.add(K.rbox(.07, .022, .045, .009), M.black(), [-1.5 + e * .17, .15, -.89]); b.build(g); const PY = { apple: .017, tiffin: .017, bottle: .017, rice: 0, slot: 0 }, it = {};
      for (const k of ['apple', 'tiffin', 'bottle', 'rice']) it[k] = W.thing(g, k, k === 'apple' ? .05 : k === 'rice' ? .05 : 0); const sl = new T.Group(); sl.tall = .177; g.add(sl); it.slot = sl; const SL = Array.from({ length: 10 }, (_, i) => { const q = W.thing(sl, 'slot', 0, i + 1); q.visible = false; return q; });
      const s = LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, tmax: 3.6, cam: { target: [-.02, .53, 0], dir: [.1, .13, 1], w: 1.8, h: 1.07, wNarrow: 1.45, min: .26, max: 1.35, floor: .08 },
        kg: () => s.P.o === 'slot' ? s.P.m / 1000 : THING[s.P.o].kg, f: () => s.kg() * g0 * W.settle(s.t - .9), clear() { rows.length = 0; }, reset() { s.nudge = ''; s.restart(); }, manual() { Object.assign(s.P, { o: 'apple', m: 200 }); s.reset(); },
        action() { if (!s.done) { s.nudge = 'wait'; return; } s.nudge = ''; const m = s.kg(), n = THING[s.P.o].n, i = rows.findIndex(r => r.m === m && r.n === n); if (i >= 0) rows.splice(i, 1); rows.unshift({ m, n }); rows.length = Math.min(7, rows.length); },
        sync() {
          const f = s.f(), o = s.P.o, y = bal.hook(f); bal.set(f); for (const k in it) { const p = THING[k].p, q = it[k]; if (k === o) W.arc(q, [p[0], PY[k], p[1]], [X, y - q.tall, .008], s.t / .9, .12); else q.position.set(p[0], PY[k], p[1]); } SL.forEach((q, i) => { q.visible = i === (o === 'slot' ? Math.round(s.P.m / 100) : 10) - 1; });
          const now = s.done ? [[s.kg(), s.kg() * g0, '#ff5a72']] : [], P = rows.map(r => [r.m, r.m * g0, '#ffd46a']); LAB.graph(mon, ['g', s.done && s.kg(), rows.map(r => r.m)].join(), { title: '', x: [0, 1.05, 'mass in kg', [0, .2, .4, .6, .8, 1]], y: [0, 10.6, 'weight in N', [0, 2, 4, 6, 8, 10]], pts: [...P, ...now], lines: new Set(rows.map(r => r.m)).size > 2 ? [[[[0, 0], [1.05, 1.05 * g0]], 'rgba(127,227,255,.7)', 4, [12, 10]]] : [] });
        },
        clock: () => s.done ? 'pointer is still' : !s.t ? 'ready' : 'wait for the pointer',
        read() {
          const m = s.kg(), w = m * g0, n = THING[s.P.o].n.toLowerCase(), it1 = s.P.o === 'slot' ? 'brass weights' : s.P.o === 'tiffin' ? 'tiffin box' : s.P.o === 'bottle' ? 'water bottle' : n === 'rice' ? 'packet of rice' : n; let v;
          if (s.nudge && !s.done) v = ['equation', 'Weigh it first', 'Press the button Hang it up and wait until the pointer is still.']; else if (!s.t) v = ['equation', 'The pointer shows 0 N', `Nothing hangs on the hook. What will the ${it1} weigh? Guess, then hang it up.`]; else if (!s.done) v = ['equation', 'The spring gets longer', 'It stretches until it pulls up as hard as the Earth pulls down.'];
          else v = ['equation rest', `Weight: ${F(w, 1)} N`, `The Earth pulls the ${it1} with ${F(w, 1)} N. ${rows.length > 2 ? 'The dots lie on one straight line.' : F(m, 2) + ' kg × 9.8 N for each kg = ' + F(w, 1) + ' N.'}`];
          return { r: { m: W.gram(m) + (m < 1 ? ' = ' + F(m, 2) + ' kg' : ''), w: s.done ? F(w, 1) + ' N' : '–', x: s.done ? F(w * 2.5, 1) + ' cm' : !s.t ? '0 cm' : '–', q: s.done ? '9.8 N for 1 kg' : '–' }, verdict: v, table: { head: ['Thing', 'Mass', 'Weight', 'Stretch'], rows: rows.length ? rows.map(r => [r.n, W.gram(r.m), F(r.m * g0, 1) + ' N', F(r.m * g0 * 2.5, 1) + ' cm']) : [['Press Write it down', '–', '–', '–']] } };
        }
      });
      s.labels = [{ cls: 'amber', text: () => s.done ? F(s.kg() * g0, 1) + ' N' : !s.t ? '0 N' : '', at: v => v.set(X - .15, bal.y(s.f()), .01), pr: 8, lift: 6 }, { text: () => s.t ? '' : 'Spring', at: v => v.set(X + .012, TOP - .07, .02), pr: 4, lift: 22 }, { text: () => s.done ? W.gram(s.kg()) : THING[s.P.o].n, at: v => { const q = it[s.P.o]; v.copy(q.position); v.y += q.tall * .55; v.x += s.done ? .09 : 0; }, pr: 6, lift: 34 }];
      return s;
    }
  });
})();

/* ===== tabs/2-own-scale ===== */
/* Tab 2: a spring or a rubber band in front of an empty paper strip. Known weights give the marks, then the marks weigh a parcel. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, W = LAB.weigh, X = -.02, H = .82, L0 = .13, Z0 = H - .018 - L0, PH = .3, PW = .19, PX = X - .122, YP = Z0 + .055 - PH / 2, PARC = { A: 2.5, B: 4.4 };
  /* Stretch in cm for a load of f newton. The rubber band is stiff, then soft, then stiff again. */
  const RB = [0, 1.6, 4.4, 8.2, 11.8, 14.2, 15.8], cat = (a, b, c, d, u) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  const ext = (k, f) => { if (k === 's') return 4 * f; f = K.clamp(f, -.3, 5.6); if (f <= 0) return f * 1.4; const i = Math.min(5, Math.floor(f)), g = j => RB[Math.min(6, j)]; return cat(i ? RB[i - 1] : -1, g(i), g(i + 1), i > 4 ? 16.8 : g(i + 2), f - i); };
  W.ext = ext;
  LAB.tabs.push({
    nav: 'Make your own', title: 'Make your own scale', startLabel: 'Hang it up', hold: 2.4,
    explain: 'The paper strip is empty. Hang up weights that you know and mark the pointer each time. Then your own marks can weigh a parcel.',
    params: [{ key: 'k', type: 'choice', label: 'What stretches?', def: 's', options: [{ v: 's', label: 'Steel spring' }, { v: 'r', label: 'Rubber band' }] }, { key: 'h', type: 'choice', label: 'On the hook', def: 'w', options: [{ v: 'w', label: 'Weights' }, { v: 'A', label: 'Parcel A' }, { v: 'B', label: 'Parcel B' }] }, { key: 'n', type: 'range', label: 'Weights of 1 N each', min: 0, max: 5, step: 1, dec: 0, unit: 'N', def: 0, show: s => s.P.h === 'w' }, { key: 'pen', type: 'pad', label: 'Pencil', options: [{ v: 'mark', label: 'Mark the pointer' }, { v: 'rub', label: 'Rub out all marks' }] }],
    reads: [{ k: 'h', label: 'On the hook' }, { k: 'x', label: 'Longer by', c: 'cyan' }, { k: 'm', label: 'Your marks' }, { k: 'w', label: 'Your scale says', c: 'amber' }], table: true, tableTitle: 'My marks',
    steps: ['Leave the hook empty and mark the pointer. This is your 0.', 'Hang up 1 N, wait, and mark. Go on up to 5 N.', 'Hang up Parcel A. Between which two marks is the pointer?', 'Now take the rubber band. Are the gaps between its marks equal too?'],
    remember: ['Setting marks with known weights is called calibrating.', 'The first mark is always 0, with an empty hook.', 'A steel spring gives equal gaps. A rubber band does not, but its own marks still work.', 'More marks make a better scale.'],
    auto: [{ set: { k: 's', h: 'w', n: 1, pre: 1 }, say: 'Empty hook: 0. Now hang up 1 N and mark the pointer.' }, { set: { k: 's', h: 'w', n: 5, pre: 5 }, say: 'Up to 5 N: all the gaps on the strip are equal.' }, { set: { k: 'r', h: 'w', n: 5, pre: 5 }, say: 'A rubber band stretches unevenly. Its gaps are not equal.' }, { set: { k: 's', h: 'A', n: 0, pre: 6 }, say: 'The parcel stops halfway between 2 N and 3 N: 2.5 N.' }],
    note: 'Each weight has a mass of 102 g, so the Earth pulls it with 1 N. A real rubber band also changes a little with time.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(2.4), wd = M.wood(), pine = K.once('pine', () => new T.MeshStandardMaterial({ color: 0xc99a62, roughness: .7, envMapIntensity: .4 }));
      b.add(K.rbox(.5, .026, .26, .009), wd, [X - .07, .013, 0]).add(K.rbox(.4, .86, .02, .007), pine, [X - .07, .455, -.05]); for (const e of [-1, 1]) b.add(K.extrude([[0, 0], [.1, 0], [0, .16]], .018, .002), wd, [X - .07 + e * .15, .026, -.062], [0, Math.PI / 2, 0]); b.add(K.zcyl(.0032, .0032, .07, 14), M.steel(), [X, H, -.02]).add(K.zcyl(.008, .008, .003, 20), M.steel(), [X, H, .016]); for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.add(new T.SphereGeometry(.005, 14, 10), M.paint(0xdc143c), [PX + x * (PW / 2 - .007), YP + y * (PH / 2 - .007), -.0375], [0, 0, 0], [1, 1, .6]);
      const c = document.createElement('canvas'); c.width = 760; c.height = 1200; const cx = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; g.add(K.mesh(new T.PlaneGeometry(PW, PH), new T.MeshStandardMaterial({ map: tx, roughness: .9, envMapIntensity: .3 }), [PX, YP, -.0388], null, false));
      const zoom = LAB.monitor(root, b, .42, .5, .5, .44, -.12, 560); b.add(K.cyl(.05, .05, .012, 40), M.black(), [-.42, .006, .1]); b.build(g);
      const coil = W.coil(12, .0105, .0016); coil.position.set(X, 0, 0); g.add(coil); const rub = new T.Group(), rm = new T.MeshStandardMaterial({ color: 0xc8452e, roughness: .55, envMapIntensity: .5 }), st = [-1, 1].map(() => { const m = K.link(rm, 1); m.castShadow = true; rub.add(m); return m; }), top = K.mesh(new T.TorusGeometry(.0065, .0022, 10, 24, Math.PI), rm, [X, H, 0]), low = K.mesh(new T.TorusGeometry(.0065, .0022, 10, 24, Math.PI), rm, null, [0, 0, Math.PI]); rub.add(top, low); g.add(rub);
      const end = new T.Group(), eb = new K.Batch(), red = K.once('needle', () => new T.MeshStandardMaterial({ color: 0xe01030 })); eb.add(new T.TorusGeometry(.007, .002, 10, 26), M.steel(), [0, -.004, 0]).add(K.extrude([[-.105, 0], [-.088, .006], [-.02, .006], [.012, .009], [.012, -.009], [-.02, -.006], [-.088, -.006]], .0022, .0004), red, [0, -.012, -.028]).add(K.rbox(.02, .014, .034, .003, 1), red, [.004, -.012, -.012]).add(K.cyl(.002, .002, .034, 12), M.steel(), [0, -.027, 0]).add(new T.TorusGeometry(.0085, .002, 10, 28, 4.7), M.steel(), [0, -.051, 0], [0, 0, 2.35]).build(end); g.add(end); const PT = .012, HK = .0615;
      const sl = Array.from({ length: 5 }, (_, i) => W.thing(g, 'slot', 0, i + 1)), par = { A: W.thing(g, 'parcel', .05, 'A'), B: W.thing(g, 'parcel', .05, 'B') }, HOME = { w: [-.42, .012, .1], A: [.38, 0, .14], B: [.24, 0, .16] };
      let drawn = ''; const Mk = { s: [], r: [] };
      const s = LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, tmax: 3.4, from: 0, was: '', cam: { target: [.1, .42, 0], dir: [.08, .14, 1], w: 1.5, h: .93, wNarrow: 1.12, min: .24, max: 1.5, floor: .08 },
        load: () => s.P.h === 'w' ? s.P.n : PARC[s.P.h], key: () => s.P.h === 'w' ? s.P.n ? 'w' : '' : s.P.h, arc: () => s.t > 0 && !!s.key() && s.was !== s.key(), f() { const d = s.arc() ? .8 : .05; return s.from + (s.load() - s.from) * W.settle(s.t - d); }, still: () => s.done || !s.t && s.load() === s.from && !s.key(),
        marks() { if (LAB.app.mode === 'manual') return Mk[s.P.k]; const L = Array.from({ length: s.P.pre || 0 }, (_, i) => i); if (s.done && s.P.h === 'w' && !L.includes(s.P.n)) L.push(s.P.n); return L; },
        clear() { Mk.s.length = Mk.r.length = 0; }, reset() { s.from = 0; s.was = ''; s.nudge = ''; s.restart(); }, manual() { Object.assign(s.P, { k: 's', h: 'w', n: 0 }); s.reset(); },
        onParam(k) { const f = s.lastF || 0, w = s.lastKey; s.nudge = ''; s.from = k === 'k' ? 0 : f; s.was = k === 'k' ? s.key() : w; if (k !== 'k' && w && w !== s.key()) s.from = 0; s.t = 1e-4; s.done = false; LAB.app.playing = true; },
        action(k, v) { const L = Mk[s.P.k]; if (v === 'rub') { L.length = 0; s.nudge = ''; return; } s.nudge = !s.still() ? 'wait' : s.P.h !== 'w' ? 'parcel' : ''; if (s.nudge || L.includes(s.P.n)) return; L.push(s.P.n); L.sort((a, q) => a - q); },
        /* what the marks of the student say about the pointer */
        say() { const L = s.marks(), k = s.P.k, x = ext(k, s.load()), lo = L.filter(m => ext(k, m) <= x + .01).pop(), hi = L.find(m => ext(k, m) >= x - .01); if (lo === undefined || hi === undefined) return null; const a = ext(k, lo), q = ext(k, hi); return { lo, hi, v: hi === lo ? lo : lo + (hi - lo) * (x - a) / (q - a) }; },
        paint(g2, w, h, y0, px, near) { // strip with its marks; y0 = scene height of the top edge, px = pixels for one metre
          g2.fillStyle = '#fffdf4'; g2.fillRect(0, 0, w, h); const L = s.marks(), Y = f => (y0 - (Z0 - PT - ext(s.P.k, f) / 100)) * px, u = px * .001, le = near ? 24 : 52, fs = near ? 15 : s.P.k === 'r' ? 16 : 24; for (const m of L) { g2.fillStyle = '#b80f31'; const y = Y(m); g2.fillRect(w - le * u, y - fs * .04 * u, le * u, fs * .08 * u); g2.textAlign = 'right'; g2.font = `700 ${fs * u}px "Segoe Print","Comic Sans MS",cursive`; g2.fillText(m + ' N', w - (le + 4) * u, y + fs * .34 * u); if (L.includes(m + 1)) { g2.fillStyle = '#52647a'; const q = Y(m + 1); for (let i = 1; i < 10; i++) g2.fillRect(w - (i === 5 ? .66 : .4) * le * u, y + (q - y) * i / 10 - .3 * u, (i === 5 ? .66 : .4) * le * u, .6 * u); } }
        },
        sync() {
          const k = s.P.k, f = s.f(), x = ext(k, f) / 100, y = Z0 - x, key = s.key(); s.lastF = f; s.lastKey = key; end.position.set(X, y, 0); coil.visible = k === 's'; rub.visible = k === 'r'; if (k === 's') coil.put(H, y); else { const r = .0024 * Math.sqrt(L0 / (L0 + Math.max(0, x))); st.forEach((m, i) => { const e = i ? 1 : -1; m.put([X + e * .0065, H, 0], [X + e * .0065, y - .002, 0]); m.scale.x = m.scale.z = r; }); low.position.set(X, y - .002, 0); }
          const u = s.arc() ? s.t / .8 : key && s.t ? 1 : 0, hang = (o, p) => { const q = [X, y - HK - o.tall, 0]; if (u >= 1) o.position.set(...q); else W.arc(o, p, q, u, .1); }; const N0 = s.P.h === 'w' ? s.P.n : 0; sl.forEach((q, i) => { q.visible = i === (N0 || 5) - 1; if (N0 && q.visible) hang(q, HOME.w); else q.position.set(...HOME.w); }); for (const a in par) if (key === a) hang(par[a], HOME[a]); else par[a].position.set(...HOME[a]);
          const L = s.marks(), m = k + L.join(); if (m !== drawn) { drawn = m; s.paint(cx, 760, 1200, YP + PH / 2, 4000); tx.needsUpdate = true; }
          const yp = y - PT; zoom.set([m, yp.toFixed(4)].join(), (g2, w, h) => { const px = h / .12; s.paint(g2, w * .74, h, yp + .06, px, true); g2.fillStyle = '#c99a62'; g2.fillRect(w * .74, 0, w * .26, h); g2.fillStyle = '#e01030'; g2.beginPath(); g2.moveTo(w * .64, h / 2); g2.lineTo(w * .8, h / 2 - h * .035); g2.lineTo(w, h / 2 - h * .035); g2.lineTo(w, h / 2 + h * .035); g2.lineTo(w * .8, h / 2 + h * .035); g2.fill(); g2.fillStyle = 'rgba(4,24,44,.88)'; g2.fillRect(0, 0, w, h * .11); g2.fillStyle = '#dff3ff'; g2.textAlign = 'center'; g2.font = `700 ${h * .062}px system-ui,sans-serif`; g2.fillText('Close view of the pointer', w / 2, h * .076); });
        },
        clock: () => s.still() ? s.t ? 'pointer is still' : 'ready' : !s.t ? 'ready' : 'wait for the pointer',
        read() {
          const L = s.marks(), k = s.P.k, p = s.P.h !== 'w', st1 = s.still(), q = st1 ? s.say() : null, n = s.P.n, tr = PARC[s.P.h], nm = 'Parcel ' + s.P.h, gaps = L.length === 6; let v;
          if (s.nudge === 'wait' && !st1) v = ['equation', 'Wait for the pointer', 'You can mark it only when it is still.']; else if (s.nudge === 'parcel') v = ['equation', 'You do not know this weight', 'Marks need known weights. Choose Weights, then mark.'];
          else if (!st1) v = ['equation', s.t ? 'The pointer moves down' : 'Ready', s.t ? 'It swings a little. Wait until it is still.' : `Hang up ${p ? nm : n + ' N'} and watch the pointer.`];
          else if (p) v = !q ? ['equation', 'Your scale is not ready', L.length ? 'The pointer is past your last mark. Hang up more known weights and mark them.' : 'There are no marks yet. Start with the empty hook.'] : q.hi - q.lo > 1 ? ['equation', `About ${F(q.v, 1)} N, but not sure`, `The gap from ${q.lo} N to ${q.hi} N is wide. The lab balance says ${F(tr, 1)} N. More marks help.`] : ['equation rest', `${nm} weighs ${F(q.v, 1)} N`, `The pointer is between ${q.lo} N and ${q.hi} N. ${Math.abs(q.v - tr) < .05 ? `The lab balance also says ${F(tr, 1)} N.` : `The lab balance says ${F(tr, 1)} N. That is close.`} Your scale works!`];
          else if (!L.includes(n)) v = ['equation', n ? `${n} N on the hook` : 'The hook is empty', n ? 'Mark the place where the pointer stands.' : 'Mark this place. It is the 0 of your scale.'];
          else if (gaps) v = ['equation rest', 'Your scale is ready', k === 's' ? 'All gaps are 4 cm. The spring stretches evenly. Now weigh a parcel.' : 'The gaps are not equal. Look at the table: which is the largest? Now weigh a parcel.'];
          else v = ['equation rest', `${n} N is marked`, n < 5 ? 'Now change the weights and mark again.' : 'Fill in the marks that are missing.'];
          return { r: { h: p ? nm : n ? n + ' N' : 'nothing', x: st1 ? F(ext(k, s.load()), 1) + ' cm' : '–', m: L.length ? L.join(', ') + ' N' : 'none yet', w: !st1 ? '–' : !q ? 'no marks here' : F(q.v, 1) + ' N' }, verdict: v, table: { head: ['Mark', 'Stretch', 'Gap to the mark before'], rows: L.length ? L.map(m => [m + ' N', F(ext(k, m), 1) + ' cm', L.includes(m - 1) ? F(ext(k, m) - ext(k, m - 1), 1) + ' cm' : m ? 'mark is missing' : 'start']) : [['No marks yet', '–', '–']] } };
        }
      });
      Object.defineProperty(s, 'live', { get: () => s.t > 0 && s.done });
      s.labels = [{ text: () => s.P.k === 's' ? 'Spring' : 'Rubber band', at: v => v.set(X + .012, H - .06, 0), pr: 4, lift: 30 }, { text: () => s.marks().length ? '' : 'Empty paper strip', at: v => v.set(PX, YP + .1, -.03), pr: 5, lift: 60 }, { cls: 'amber', text: () => !s.still() ? '' : s.P.h === 'w' ? s.P.n ? s.P.n + ' N' : '' : 'Parcel ' + s.P.h, at: v => v.set(X + .03, end.position.y - HK - .1, 0), pr: 6, lift: 4 }];
      return s;
    }
  });
})();

/* ===== tabs/3-mass-or-weight ===== */
/* Tab 3: the same thing on a beam balance and on a spring balance, first at a farm stall on the Earth, then on the Moon. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, W = LAB.weigh, G = -.72, XB = -.37, XS = .48, TOP = 1.0, rows = [];
  const THING = { dal: { n: 'Dal', kg: .5, a: 'the packet of dal' }, rice: { n: 'Rice', kg: 1, a: 'the packet of rice' }, pumpkin: { n: 'Pumpkin', kg: 2, a: 'the pumpkin' } };
  LAB.tabs.push({
    nav: 'Mass or weight', title: 'Two balances, two worlds', startLabel: 'Weigh it', hold: 2.4,
    explain: 'We have two equal things. One lies on a beam balance, against brass weights. The other hangs on a spring balance. Take both balances to the Moon.',
    params: [{ key: 'p', type: 'choice', label: 'Where are we?', def: 'earth', options: [{ v: 'earth', label: 'On the Earth' }, { v: 'moon', label: 'On the Moon' }] }, { key: 'o', type: 'choice', label: 'Thing', def: 'rice', options: Object.entries(THING).map(([v, q]) => ({ v, label: q.n })) }, { key: 'w', type: 'range', label: 'Brass weights', min: 0, max: 2.5, step: .5, dec: 1, unit: 'kg', def: 0 }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Write down both balances' }] }],
    reads: [{ k: 'b', label: 'Beam balance (mass)', c: 'cyan' }, { k: 's', label: 'Spring balance (weight)', c: 'amber' }, { k: 'g', label: 'Pull on each kilogram' }, { k: 'l', label: 'The beam is' }], table: true, tableTitle: 'Earth and Moon',
    steps: ['On the Earth, add brass weights until the beam is level. This is the mass.', 'Read the spring balance too. Write down both.', 'Predict: what will each balance show on the Moon? Then go there.', 'Try another thing. Which number never changes?'],
    remember: ['Mass is the amount of matter in a thing. It is the same everywhere.', 'Weight is a pull. The Moon pulls each kilogram with only 1.62 N, the Earth with 9.8 N.', 'A beam balance compares two masses. The pull changes on both sides, so it stays level.', 'A spring balance feels the pull, so it shows less on the Moon.'],
    auto: [{ set: { p: 'earth', o: 'rice', w: 1 }, say: 'On the Earth: the beam is level at 1 kg. The spring shows 9.8 N.' }, { set: { p: 'moon', o: 'rice', w: 1 }, say: 'On the Moon the beam is still level. The spring shows only 1.6 N.' }, { set: { p: 'earth', o: 'pumpkin', w: 2 }, say: 'A pumpkin of 2 kg weighs 19.6 N on the Earth.' }, { set: { p: 'moon', o: 'pumpkin', w: 2 }, say: 'On the Moon: still 2 kg, but only 3.2 N.' }],
    note: 'The Earth and the stars are drawn larger and brighter than they look from the Moon. The things are in closed packets: no air is needed.',
    build() {
      const B = LAB.where('farm', 3), { scene, root, g, b } = B, wt = new T.Group(); W.table(wt, G, true); wt.position.y = -G; root.add(wt); const ws = W.worlds(B, G, G, true), bm = W.beam(g, XB), sp = W.spring(g, XS, TOP, 0, { max: 20, num: 2, tick: .5, col: 0x1f5fb8 }); W.stand(b, XS, TOP, .16); b.build(g);
      const as = W.astronaut(root); as.position.set(1.32, G, -1.5); as.rotation.y = -.35; const L = {}, H = {}, put = W.set(bm.R); for (const k in THING) { L[k] = W.thing(bm.L, k); L[k].position.y = .003; if (k !== 'pumpkin') { L[k].rotation.x = -Math.PI / 2; L[k].position.set(0, .003 + (k === 'rice' ? .031 : .025), k === 'rice' ? .085 : .068); } H[k] = W.thing(g, k, .05); }
      const REST = { dal: [.03, 0, .27], rice: [.17, 0, .22], pumpkin: [.78, 0, .16] };
      const s = LAB.timed({
        scene, root, mirror: null, tmax: 3.6, f0: 0, a0: 0, hung: false, wasP: 'earth', cam: { target: [.08, .46, 0], dir: [.12, .1, 1], w: 1.8, h: 1.17, wNarrow: 1.4, min: .26, max: 1.4, floor: -.4 },
        gr: () => W.G[s.P.p], kg: () => THING[s.P.o].kg, k: () => s.hung ? 1 : K.clamp(s.t / .8, 0, 1), f() { return s.f0 + (s.kg() * s.gr() - s.f0) * W.settle(s.t - (s.hung ? .15 : .8)); }, a() { const w = 4.4 * Math.sqrt(s.gr() / 9.8), q = W.settle(s.t - (s.hung ? .1 : .5), w, 1.9); return s.a0 + (W.lean(s.P.w - s.kg()) - s.a0) * q; }, level: () => s.P.w === s.kg(),
        clear() { rows.length = 0; }, reset() { s.f0 = 0; s.hung = false; s.a0 = 0; s.nudge = ''; s.restart(); }, manual() { Object.assign(s.P, { p: 'earth', o: 'rice', w: 0 }); s.reset(); },
        onParam(k) { s.nudge = ''; if (!s.t) { s.sync(); return; } s.f0 = k === 'o' ? 0 : s.lf; s.a0 = s.la; s.hung = k !== 'o'; s.t = 1e-4; s.done = false; LAB.app.playing = true; },
        action() { s.nudge = !s.done ? 'wait' : !s.level() ? 'level' : ''; if (s.nudge) return; const i = rows.findIndex(r => r.p === s.P.p && r.o === s.P.o); if (i >= 0) rows.splice(i, 1); rows.unshift({ p: s.P.p, o: s.P.o }); rows.length = Math.min(6, rows.length); },
        sync() {
          const o = s.P.o, u = s.k(), f = s.t ? s.f() : 0, on = u >= .75; ws.go(s.P.p === 'moon' ? 'moon' : 'home'); as.visible = s.P.p === 'moon'; const a = s.t ? s.a() : 0; s.lf = f; s.la = a; bm.set(a); sp.set(f); put(s.t && on || s.hung ? s.P.w : 0);
          for (const k in THING) { const t = H[k]; L[k].visible = k === o && !!s.t && on; if (k === o && s.t) W.arc(t, REST[k], [XS, sp.hook(f) - t.tall, .008], u, .12); else t.position.set(...REST[k]); }
        },
        clock: () => (s.P.p === 'moon' ? 'Moon' : 'Earth') + (s.done ? ' · both are still' : s.t ? ' · wait' : ''),
        read() {
          const m = s.kg(), f = m * s.gr(), n = THING[s.P.o].a, moon = s.P.p === 'moon', both = rows.some(r => r.p !== s.P.p && r.o === s.P.o) || LAB.app.mode === 'auto', lv = s.level(); let v;
          if (s.nudge === 'wait') v = ['equation', 'Weigh it first', 'Press Weigh it and wait until both balances are still.']; else if (s.nudge === 'level') v = ['equation', 'The beam is not level', 'Change the brass weights until the beam is level. Then write it down.'];
          else if (!s.t) v = ['equation', 'Both balances are empty', `Put ${n} on both balances. Press Weigh it.`]; else if (!s.done) v = ['equation', 'Wait until they are still', 'The beam swings and the spring bounces for a moment.'];
          else if (!lv) v = ['equation', s.P.w < m ? s.P.w ? 'The left pan is heavier' : 'The right pan is empty' : 'The brass weights are heavier', s.P.w < m ? 'Add brass weights on the right until the beam is level.' : 'Take some brass weights away until the beam is level.'];
          else if (moon) v = ['equation rest', 'Same mass, less weight', `The Moon pulls less on both pans, so the beam stays level at ${F(m, 1)} kg. The spring feels only ${F(f, 1)} N.`]; else v = ['equation rest', `Level: the mass is ${F(m, 1)} kg`, `The Earth pulls ${n} with ${F(f, 1)} N.` + (both ? ' The spring balance shows this pull.' : ' Write it down. Then go to the Moon.')];
          return { r: { b: !s.done ? '–' : lv ? F(m, 1) + ' kg' : 'not level', s: s.done ? F(f, 1) + ' N' : '–', g: F(s.gr(), moon ? 2 : 1) + ' N', l: !s.t || !s.done ? '–' : lv ? 'level' : s.P.w < m ? 'down on the left' : 'down on the right' }, verdict: v, table: { head: ['Thing', 'Place', 'Mass', 'Weight'], rows: rows.length ? rows.map(r => [THING[r.o].n, r.p === 'moon' ? 'Moon' : 'Earth', F(THING[r.o].kg, 1) + ' kg', F(THING[r.o].kg * W.G[r.p], 1) + ' N']) : [['Nothing yet', '–', '–', '–']] } };
        }
      });
      Object.defineProperty(s, 'live', { get: () => s.t > 0 && s.done });
      s.labels = [{ cls: 'cyan', text: () => s.done && s.level() ? 'Level: ' + F(s.P.w, 1) + ' kg' : 'Beam balance', at: v => v.set(XB, .54, .01), pr: 7, lift: 20 }, { cls: 'amber', text: () => s.done ? F(s.kg() * s.gr(), 1) + ' N' : 'Spring balance', at: v => v.set(XS - .15, s.t ? sp.y(s.lf || 0) : TOP - .06, .01), pr: 8, lift: 6 }, { text: () => s.P.p === 'moon' ? 'The Earth' : '', at: v => { if (ws.all.moon) ws.all.moon.g.earth.getWorldPosition(v); v.y -= 1.9; }, pr: 2, lift: -26 }];
      return s;
    }
  });
})();

/* ===== tabs/4-four-worlds ===== */
/* Tab 4: one school bag on a large dial balance on the Moon, Mars, the Earth and in the clouds of Jupiter. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, W = LAB.weigh, ORDER = ['moon', 'mars', 'earth', 'jupiter'], THE = { moon: 'the Moon', mars: 'Mars', earth: 'the Earth', jupiter: 'Jupiter' }, COL = { moon: '#cfd6dc', mars: '#f08a56', earth: '#58b4ff', jupiter: '#f2cd8c' }, YD = 1.22, rows = [];
  LAB.tabs.push({
    nav: 'Four worlds', title: 'One school bag, four worlds', startLabel: 'Hang up the bag', hold: 2.2,
    explain: 'Pack a school bag and take it to four worlds. The dial balance shows the pull on the bag. Nothing is taken out of the bag on the way.',
    params: [{ key: 'p', type: 'choice', label: 'Travel to', def: 'earth', options: ORDER.map(v => ({ v, label: W.NAME[v] })) }, { key: 'm', type: 'range', label: 'Mass of the bag', min: 1, max: 6, step: .5, dec: 1, unit: 'kg', def: 5 }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Write down this world' }] }],
    reads: [{ k: 'm', label: 'Mass of the bag', c: 'cyan' }, { k: 'g', label: 'Pull on each kilogram' }, { k: 'w', label: 'Weight of the bag', c: 'amber' }, { k: 'f', label: 'Feels like, on Earth', c: 'net' }], table: true, tableTitle: 'My journey',
    steps: ['Hang up the 5 kg bag on the Earth. Read the dial.', 'Travel to the Moon and to Mars. Does the mass change? Does the weight?', 'Predict the weight on Jupiter, then go there.', 'Find a world and a mass where the bag weighs less than 5 N.'],
    remember: ['Weight = mass × pull on each kilogram.', 'The mass of the bag is the same on every world.', 'Pull on 1 kg: Moon 1.62 N, Mars 3.7 N, Earth 9.8 N, Jupiter 24.8 N.', 'A larger world with more matter often pulls harder, but its size counts too.'],
    auto: [{ set: { p: 'moon', m: 5 }, say: 'On the Moon the 5 kg bag weighs only 8.1 N.' }, { set: { p: 'mars', m: 5 }, say: 'Mars pulls harder: 18.5 N.' }, { set: { p: 'earth', m: 5 }, say: 'On the Earth: 49 N.' }, { set: { p: 'jupiter', m: 5 }, say: 'Jupiter: 124 N. The mass is still 5 kg.' }],
    note: 'Jupiter has no ground. We imagine a platform at the top of its clouds.',
    build() {
      const B = LAB.where('mountain', 4), { scene, root, g, b } = B, ws = W.worlds(B, 0), al = M.metal(0xb9c2ca, .36), X = -.18; const d = W.dial(g, X, YD, 0, 160);
      for (const s of [-1, 1]) { b.add(K.cyl(.024, .024, 1.68, 24), al, [X + s * .56, .84, -.02]).add(K.rbox(.07, .07, .07, .012), M.paint(0x1f74d6), [X + s * .56, 1.62, -.02]).add(K.tube([[X + s * .56, .62, -.02], [X + s * .56, .03, .34]], .014, 4, 12), al).add(K.tube([[X + s * .56, .62, -.02], [X + s * .56, .03, -.38]], .014, 4, 12), al); for (const z of [-.38, -.02, .34]) b.add(K.cyl(.045, .05, .016, 28), M.black(), [X + s * .56, .012, z]); } b.add(K.cyl(.024, .024, 1.2, 24).rotateZ(Math.PI / 2), al, [X, 1.62, -.02]).add(new T.TorusGeometry(.036, .007, 10, 30), M.steel(), [X, 1.596, -.02], [0, Math.PI / 2, 0]).add(K.cyl(.005, .005, .12, 12), M.steel(), [X, 1.53, -.004], [-.12, 0, 0]);
      const mon = LAB.monitor(root, b, .72, .64, .9, .86, -.12, 640); b.build(g); const bag = W.thing(g, 'bag'), seen = {}; let sm = 5;
      const books = new T.Group(), kb = new K.Batch(); [[0x1f6fb0, .034], [0xc8452e, .028], [0x3a8a4a, .03]].reduce((y, [c, h], i) => { kb.add(K.rbox(.21, h, .155, .004, 1), M.satin(c), [X - .3 + i * .008, y + h / 2, -.12 - i * .006], [0, .2 - i * .16, 0]).add(K.box(.204, h * .72, .156), M.matte(0xf4eedc), [X - .3 + i * .008 + .004, y + h / 2, -.1195 - i * .006], [0, .2 - i * .16, 0]); return y + h + .0005; }, 0); kb.build(books); g.add(books);
      const s = LAB.timed({
        scene, root, mirror: null, tmax: 3.4, f0: 0, hung: false, cam: { target: [.12, .84, 0], dir: [.12, .1, 1], w: 2.05, h: 1.5, wNarrow: 1.55, min: .26, max: 1.4, floor: .1 },
        w: () => s.P.m * W.G[s.P.p], u: () => s.hung ? 1 : K.clamp(s.t / .8, 0, 1), f() { return s.f0 + (s.w() - s.f0) * W.settle(s.t - (s.hung ? .15 : .8), 8, 2.4); },
        clear() { rows.length = 0; for (const k in seen) delete seen[k]; }, reset() { s.f0 = 0; s.hung = false; s.nudge = ''; s.restart(); }, manual() { Object.assign(s.P, { p: 'earth', m: 5 }); for (const k in seen) delete seen[k]; s.reset(); }, snap() { if (s.P.p === 'moon') for (const k in seen) delete seen[k]; if (LAB.app.mode === 'auto') for (const k of ORDER.slice(0, ORDER.indexOf(s.P.p))) seen[k] = s.P.m; s.sync(); },
        onParam(k) { s.nudge = ''; if (k === 'm') for (const q in seen) delete seen[q]; if (!s.t) { s.sync(); return; } s.f0 = s.lf; s.hung = true; s.t = 1e-4; s.done = false; LAB.app.playing = true; },
        action() { s.nudge = s.done ? '' : 'wait'; if (s.nudge) return; const i = rows.findIndex(r => r.p === s.P.p && r.m === s.P.m); if (i >= 0) rows.splice(i, 1); rows.unshift({ p: s.P.p, m: s.P.m }); rows.length = Math.min(7, rows.length); },
        sync() {
          const p = s.P.p, f = s.t ? s.f() : 0, k = .84 + .045 * s.P.m; ws.go(p === 'earth' ? 'home' : p); s.lf = f; d.set(Math.max(-2, f)); bag.scale.set(.94 + .02 * s.P.m, .92 + .012 * s.P.m, k); if (s.t) W.arc(bag, [X + .3, 0, .42], [X, d.y(f) - bag.tall * bag.scale.y, 0], s.u(), .12); else bag.position.set(X + .3, 0, .42); if (s.done) seen[p] = s.P.m;
          const now = s.done ? p : ''; mon.set([ORDER.map(q => seen[q] || 0), now, s.P.m].join(), (c, w, h) => { c.textAlign = 'center'; c.fillStyle = '#dff3ff'; c.font = `700 ${h * .07}px system-ui,sans-serif`; c.fillText('Weight of the ' + F(s.P.m, 1) + ' kg bag', w / 2, h * .11); const y0 = h * .84, H = h * .58; c.strokeStyle = 'rgba(120,200,240,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .05, y0); c.lineTo(w * .95, y0); c.stroke(); ORDER.forEach((q, i) => { const x = w * (.16 + i * .227), v = s.P.m * W.G[q], on = seen[q] === s.P.m; c.font = `700 ${h * .062}px system-ui,sans-serif`; c.fillStyle = q === now ? '#fff' : '#a9c8dc'; c.fillText(W.NAME[q], x, h * .93); const b1 = on ? v / 150 * H : 0; if (on) { c.fillStyle = COL[q]; c.fillRect(x - w * .07, y0 - b1, w * .14, b1); } c.fillStyle = on ? '#ffd46a' : 'rgba(169,200,220,.55)'; c.font = `800 ${h * .072}px system-ui,sans-serif`; c.fillText(on ? F(v, v < 100 ? 1 : 0) + ' N' : '?', x, y0 - b1 - h * .025); }); });
        },
        clock: () => W.NAME[s.P.p] + (s.done ? ' · pointer is still' : s.t ? ' · wait' : ''),
        read() {
          const p = s.P.p, m = s.P.m, w = s.w(), n = ORDER.filter(q => seen[q] === m).length, fw = F(w, w < 100 ? 1 : 0), e = w / 9.8; let v;
          if (s.nudge) v = ['equation', 'Hang up the bag first', 'Wait until the pointer of the dial is still.']; else if (!s.t) v = ['equation', `The bag has a mass of ${F(m, 1)} kg`, 'How hard will the balance be pulled here? Guess, then hang up the bag.']; else if (!s.done) v = ['equation', 'The pointer is moving', `${p === 'moon' ? 'The Moon' : W.NAME[p] === 'Earth' ? 'The Earth' : W.NAME[p]} pulls the bag down. Wait until the pointer is still.`];
          else v = ['equation rest', `${fw} N on ${THE[p]}`, `${F(m, 1)} kg × ${F(W.G[p], p === 'moon' ? 2 : 1)} N = ${fw} N. ` + (n > 3 ? 'Four worlds, four weights, but only one mass.' : p === 'moon' ? 'You could lift it with one finger.' : p === 'jupiter' ? 'The bag feels more than twice as heavy as at home.' : p === 'mars' ? 'Less than half of its weight on the Earth.' : 'This is what you carry to school.')];
          return { r: { m: F(m, 1) + ' kg', g: F(W.G[p], p === 'moon' ? 2 : 1) + ' N', w: s.done ? fw + ' N' : '–', f: s.done ? F(e, 1) + ' kg' : '–' }, verdict: v, table: { head: ['World', 'Mass', 'Pull on 1 kg', 'Weight'], rows: rows.length ? rows.map(r => { const q = r.m * W.G[r.p]; return [W.NAME[r.p], F(r.m, 1) + ' kg', F(W.G[r.p], r.p === 'moon' ? 2 : 1) + ' N', F(q, q < 100 ? 1 : 0) + ' N']; }) : [['Nothing yet', '–', '–', '–']] } };
        }
      });
      Object.defineProperty(s, 'live', { get: () => s.t > 0 && s.done });
      s.labels = [{ cls: 'amber', text: () => s.done ? F(s.w(), s.w() < 100 ? 1 : 0) + ' N' : '', at: v => v.set(X - .2, YD, .05), pr: 8, lift: -6 }, { cls: 'cyan', text: () => F(s.P.m, 1) + ' kg', at: v => { v.copy(bag.position); v.y += .16; v.x -= .15; }, pr: 6, lift: 0 }];
      return s;
    }
  });
})();

/* ===== tabs/5-challenge ===== */
/* Tab 5: five missions at the weighing station, on the Earth, on the Moon and on an unknown world. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, W = LAB.weigh, G = -.72, XB = -.37, XS = .48, TOP = 1.0, got = new Set(), PM = 1.5, ERR = 1.2, TURN = .4, TARGET = 8.1, PROBE = 7.4, WORLD = ['moon', 'mars', 'earth', 'jupiter'];
  const MIS = {
    1: { n: 'The mystery parcel', at: 'home', b: 'Check with the beam', q: 'Read the weight of the parcel on the spring balance. Put weights with the same mass into the right pan.', eff: '14.7 N ÷ 9.8 N for each kilogram = 1.5 kg. The level beam proves it.' },
    2: { n: 'Rice on the Moon', at: 'moon', b: 'Measure the rice', q: 'You are on the Moon and need exactly 1 kg of rice. The spring balance got its kg marks on the Earth. Which balance do you use?', eff: 'The beam balance compares masses, so it is right on every world.' },
    3: { n: 'Pack for the Moon', at: 'moon', b: 'Hang up the bag', q: 'On the Moon, the bag must weigh 8.1 N. The Moon pulls each kilogram with 1.62 N. How much do you pack?', eff: '8.1 N ÷ 1.62 N for each kilogram = 5 kg. On the Earth this bag would weigh 49 N.' },
    4: { n: 'Repair the balance', at: 'home', b: 'Test with 500 g', q: 'This balance shows 1.2 N with an empty hook. Turn the zero screw until it is right. Then test it with 500 g of brass.', eff: 'The empty hook shows 0 again, so 500 g pulls the pointer to the right place: 4.9 N.' },
    5: { n: 'Where is the probe?', at: 'home', b: 'Fly there and compare', q: 'A probe hangs a 2 kg pumpkin on its spring balance and reads 7.4 N. On which world is it?', eff: '7.4 N ÷ 2 kg = 3.7 N for each kilogram. That is the pull of Mars.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'The weighing station', startLabel: 'Check it', pips: 5, hold: 2.8,
    explain: 'Use both balances and the pull on each kilogram: Earth 9.8 N, Moon 1.62 N, Mars 3.7 N, Jupiter 24.8 N.',
    params: [{ key: 'm', type: 'choice', label: 'Mission', def: 1, physical: true, options: [1, 2, 3, 4, 5].map(v => ({ v, label: String(v) })) }, { key: 'a', type: 'range', label: 'Weights in the pan', min: 0, max: 3, step: .1, dec: 1, unit: 'kg', def: 0, physical: true, show: s => s.P.m === 1 }, { key: 'b', type: 'choice', label: 'Your balance', def: '', physical: true, show: s => s.P.m === 2, options: [{ v: 'beam', label: 'Beam balance' }, { v: 'spring', label: 'Spring balance' }] }, { key: 'k', type: 'range', label: 'Mass of the bag', min: 1, max: 9, step: .5, dec: 1, unit: 'kg', def: 1, physical: true, show: s => s.P.m === 3 }, { key: 'z', type: 'range', label: 'Turns of the screw', min: -5, max: 5, step: 1, dec: 0, unit: '', def: 0, physical: true, show: s => s.P.m === 4 }, { key: 'w', type: 'choice', label: 'The probe is on', def: '', physical: true, show: s => s.P.m === 5, options: WORLD.map(v => ({ v, label: W.NAME[v] })) }, { key: 'go', type: 'pad', label: 'Continue', options: [{ v: 'next', label: 'Next mission' }] }],
    reads: [{ k: 'p', label: 'We are on' }, { k: 'g', label: 'Pull on each kilogram' }, { k: 's', label: 'Spring balance', c: 'amber' }, { k: 'b', label: 'Beam balance', c: 'cyan' }],
    steps: ['Read the mission and look at the balances.', 'Work out your answer on paper first.', 'Set it, then press Check it.', 'If it is not right, use the result and try again.'],
    remember: ['Weight in newton = mass in kilogram × pull on each kilogram.', 'Mass = weight ÷ pull on each kilogram.', 'Always look at the pointer with an empty hook. It must show 0.', 'A kg scale on a spring is right only on the world where it was marked.'],
    auto: [{ set: { m: 1, a: 1 }, say: '1 kg is not enough: the pan with the parcel stays down.' }, { set: { m: 2, b: 'spring' }, say: 'The spring shows 1 kg, but 6 kg of rice hang on it.' }, { set: { m: 4, z: 0 }, say: 'A wrong zero makes every reading wrong: 6.1 N, not 4.9 N.' }, { set: { m: 5, w: 'moon' }, say: 'On the Moon, 2 kg weighs only 3.2 N. This is not the place.' }],
    note: 'Simplified: the rice flows in by itself. On Jupiter we imagine a platform at the top of the clouds.',
    build() {
      const B = LAB.bench(3), { scene, root, s0, g, b } = B, ws = W.worlds(B, G, 0, true), bm = W.beam(g, XB), sp = W.spring(g, XS, TOP, 0, { max: 20, num: 2, tick: .5, kg: true, col: 0xc06a14 }); W.stand(b, XS, TOP, .17); const mon = LAB.monitor(root, b, .5, .22, XB, .82, -.36, 512); b.build(g); const put = W.set(bm.R);
      const screw = K.mesh(K.cyl(.0135, .0135, .012, 14), W.brass(), [0, -.05, .008]); screw.position.y = -.048; const kn = new T.Group(); for (let i = 0; i < 10; i++) { const a = i * .628; kn.add(K.mesh(K.box(.0022, .013, .003), M.steel(), [.0136 * Math.cos(a), 0, .0136 * Math.sin(a)], [0, -a, 0], false)); } kn.position.set(0, -.034, 0); kn.add(screw); screw.position.set(0, 0, 0); sp.g.add(kn);
      const parcel = W.thing(g, 'parcel', .05, '?'), bag = W.thing(g, 'bag'), brass = W.thing(g, 'slot', 0, 5), pk = W.thing(g, 'pumpkin', .05), rice = W.thing(g, 'grain', .05), riceP = W.thing(bm.L, 'grain'), pour = LAB.swarm(root, 60, .0032, 0xfff6e2, .95), as = W.astronaut(root); as.position.set(1.32, G, -1.5); as.rotation.y = -.35;
      const FRESH = { a: 0, b: '', k: 1, z: 0, w: '' };
      const s = LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, res: null, passed: () => got, tmax: 4, cam: { target: [.06, .46, 0], dir: [.1, .1, 1], w: 1.8, h: 1.17, wNarrow: 1.36, min: .26, max: 1.4, floor: -.4 }, M: () => MIS[s.P.m], ready: () => s.P.m === 2 ? !!s.P.b : s.P.m === 5 ? !!s.P.w : s.P.m === 1 ? s.P.a > 0 : true,
        world: () => s.P.m === 5 ? s.t && s.P.w ? s.P.w : 'earth' : s.M().at === 'moon' ? 'moon' : 'earth', off: () => s.P.m === 4 ? ERR + s.P.z * TURN : 0,
        reset() { s.res = null; s.nudge = ''; s.restart(); }, fresh() { Object.assign(s.P, FRESH); s.reset(); }, manual() { s.P.m = 1; s.fresh(); }, action() { s.P.m = s.P.m % 5 + 1; s.fresh(); return 'stop'; }, onParam(k) { if (k === 'm') s.fresh(); },
        /* What hangs or lies where, for the time t. Returns the pull on the spring in newton and the tilt of the beam. */
        now() {
          const m = s.P.m, t = s.t, q = { f: s.off(), a: 0 }, gr = W.G[s.world()], u = K.clamp(t / .9, 0, 1), set = W.settle(t - .9), hold = (o, f) => o.position.set(XS, sp.hook(f) - o.tall * o.scale.y, .008); [parcel, bag, brass, pk, rice, riceP].forEach(o => { o.visible = false; }); pour.put([]); let w = 0;
          if (m === 1) { parcel.visible = true; w = s.P.a; const f = PM * 9.8 * (1 - K.smooth(t / .4)); q.f = t ? f : PM * 9.8; q.a = W.lean(s.P.a) * 1 + (W.lean(s.P.a - PM) - W.lean(s.P.a)) * W.settle(t - 1, 4.4, 1.9); if (!t) hold(parcel, q.f); else { const y = bm.y(q.a, -1), c = Math.cos(q.a); W.arc(parcel, [XS, sp.hook(PM * 9.8) - parcel.tall, .008], [XB - .25 * c, y + .004, .012], u, .3); } }
          if (m === 2) { const k = K.smooth((t - .3) / 2.6); w = 1; if (s.P.b === 'spring') { rice.visible = t > 0; const kg = 9.8 / 1.62 * k, c = Math.cbrt(Math.max(.05, kg)); rice.scale.set(Math.min(1.75, c * 1.06), Math.min(1.36, Math.max(.4, c)), Math.min(2.3, c * 1.1)); q.f = kg * 1.62; hold(rice, q.f); q.a = W.lean(1); s.kg = kg; } else { const kg = s.P.b ? k : 0, c = Math.cbrt(Math.max(.05, kg)); riceP.visible = t > 0 && !!s.P.b; riceP.scale.set(c, c, c); riceP.rotation.x = -Math.PI / 2; riceP.position.set(0, .003 + .031 * c, .085 * c); q.a = W.lean(1 - kg); s.kg = kg; } if (t > .3 && t < 2.9 && s.P.b) { const x = s.P.b === 'spring' ? XS : XB - .25, y1 = s.P.b === 'spring' ? rice.position.y + rice.tall * rice.scale.y * .6 : bm.y(q.a, -1) + .05, y0 = y1 + .32, z = s.P.b === 'spring' ? .075 : .01, L = []; for (let i = 0; i < 60; i++) { const v = (i / 60 + t * .9) % 1; L.push([x + .008 * Math.sin(i * 7), y0 + (y1 - y0) * v * v, z + .008 * Math.cos(i * 5), 1]); } pour.put(L); } }
          if (m === 3) { bag.visible = true; const k = .8 + .03 * s.P.k, f = s.P.k * 1.62; bag.scale.set(.74, .7, .7 * k); q.f = f * set; if (t) W.arc(bag, [.02, 0, .24], [XS, sp.hook(q.f) - bag.tall * bag.scale.y, .008], u, .12); else bag.position.set(.02, 0, .24); }
          if (m === 4) { brass.visible = true; q.f += 4.9 * set; if (t) W.arc(brass, [.1, 0, .2], [XS, sp.hook(q.f) - brass.tall, .008], u, .1); else brass.position.set(.1, 0, .2); }
          if (m === 5) { pk.visible = true; const f = Math.min(20.9, 2 * gr); q.f = t ? f * W.settle(t - .1) : 0; if (t) hold(pk, q.f); else pk.position.set(.06, 0, .2); }
          put(w); return q;
        },
        sync() {
          const m = s.P.m, wd = s.world(), q = s.now(); ws.go(wd === 'earth' ? 'home' : wd); as.visible = wd === 'moon'; s.mirror = ws.cur === 'home' ? s0.mirror : null; s.cull = ws.cur === 'home' ? s0.cull : null; sp.face(m === 2); sp.set(q.f); bm.set(q.a); s.q = q; kn.visible = m === 4; kn.rotation.y = -s.P.z * 1.2; mon.position.y = .82;
          if (m === 1) K.say(mon, 'PARCEL', s.res ? '1.5 kg' : '? kg', '#ffd46a'); if (m === 2) K.say(mon, 'RICE NEEDED', '1.0 kg', '#ffd46a'); if (m === 3) K.say(mon, 'BAG ON THE MOON', TARGET + ' N', '#ffd46a'); if (m === 4) K.say(mon, 'EMPTY HOOK', F(s.off(), 1) + ' N', Math.abs(s.off()) < .01 ? '#7dffa8' : '#ff8aa0'); if (m === 5) K.say(mon, 'PROBE: 2 kg WEIGHS', PROBE + ' N', '#ffd46a');
        },
        clock: () => s.done ? 'balances are still' : s.t ? 'checking' : 'ready',
        read() {
          const m = s.P.m, Q = s.M(), end = s.done, wd = s.world(), P = s.P, q = s.q || { f: 0, a: 0 }, gr = W.G[wd]; let v = ['equation', `Mission ${m}: ${Q.n}`, Q.q];
          if (s.nudge) v = ['equation', m === 1 ? 'Put weights into the pan first' : m === 2 ? 'Choose a balance first' : 'Choose a world first', Q.q];
          else if (end && s.res) v = ['equation rest', `Mission ${m} complete`, Q.eff];
          else if (end && m === 1) v = ['equation', P.a < PM ? 'The parcel is heavier' : 'Your weights are heavier', 'The Earth pulls each kilogram with 9.8 N. How many kilograms give 14.7 N?'];
          else if (end && m === 2) v = ['equation', 'That is 6 kg of rice!', 'The scale shows 1 kg, but the Moon pulls so little that 6 kg are on the hook. A spring feels weight, not mass.'];
          else if (end && m === 3) v = ['equation', `The bag weighs ${F(P.k * 1.62, 1)} N`, P.k * 1.62 < TARGET ? 'That is less than 8.1 N. Pack some more.' : 'That is more than 8.1 N. Take something out.'];
          else if (end && m === 4) v = ['equation', `It shows ${F(4.9 + s.off(), 1)} N, not 4.9 N`, 'The test is wrong because the empty hook does not show 0. Turn the screw the way that brings the pointer to 0.'];
          else if (end && m === 5) v = ['equation', P.w === 'jupiter' ? 'The pointer hits the end' : `Here it shows ${F(2 * gr, 1)} N`, P.w === 'jupiter' ? 'On Jupiter 2 kg weighs 49.6 N. That is far more than the probe says.' : `${P.w === 'moon' ? 'The Moon pulls' : 'The Earth pulls'} each kilogram with ${F(gr, P.w === 'moon' ? 2 : 1)} N. How much is it for the probe?`];
          else if (s.t) v = ['equation', `Mission ${m}: checking`, 'Watch the balances until they are still.'];
          const still = end || !s.t, sv = m === 1 ? s.t ? '0 N' : '14.7 N' : m === 2 ? P.b === 'spring' && end ? 'shows 1.0 kg' : '0 kg' : !still ? '–' : m === 5 && end && P.w === 'jupiter' ? 'more than 20 N' : F(q.f, 1) + ' N';
          return { r: { p: m === 5 && !s.t ? 'the Earth' : wd === 'mars' || wd === 'jupiter' ? W.NAME[wd] : 'the ' + W.NAME[wd], g: m === 5 && !end ? '?' : F(gr, wd === 'moon' ? 2 : 1) + ' N', s: sv, b: m > 2 ? 'not used' : m === 1 ? !end ? '–' : s.res ? F(P.a, 1) + ' kg, level' : 'not level' : P.b === 'beam' && end ? '1.0 kg, level' : '–' }, verdict: v };
        }
      }, () => { if (!s.done) return; const m = s.P.m, P = s.P; s.res = m === 1 ? Math.abs(P.a - PM) < .01 : m === 2 ? P.b === 'beam' : m === 3 ? P.k === 5 : m === 4 ? P.z === -3 : P.w === 'mars'; if (s.res && LAB.app.mode === 'manual') got.add(m); });
      s.labels = [{ cls: 'cyan', text: () => s.P.m > 2 ? '' : s.done && Math.abs(s.q.a) < .001 ? 'Level' : 'Beam balance', at: v => v.set(XB, .54, .01), pr: 5, lift: 12 }, { cls: 'amber', text: () => { const m = s.P.m, q = s.q || { f: 0 }; return s.t && !s.done ? '' : m === 1 ? s.t ? '' : '14.7 N' : m === 2 ? s.done && s.P.b === 'spring' ? 'Shows 1 kg' : 'Spring balance' : m === 5 && s.done && s.P.w === 'jupiter' ? 'Too much!' : F(q.f, 1) + ' N'; }, at: v => v.set(XS - .15, sp.y(K.clamp(s.q ? s.q.f : 0, 0, 20.9)), .01), pr: 8, lift: 6 }, { text: () => s.P.m === 2 && s.t && s.P.b ? F(s.kg || 0, 1) + ' kg of rice' : s.P.m === 4 ? 'Zero screw' : '', at: v => { if (s.P.m === 4) v.set(XS + .014, TOP - .034, .01); else if (s.P.b === 'spring') { v.copy(rice.position); v.x += .1; v.y += .1; } else v.set(XB - .34, .2, .05); }, pr: 7, lift: 24 }];
      return s;
    }
  });
})();
