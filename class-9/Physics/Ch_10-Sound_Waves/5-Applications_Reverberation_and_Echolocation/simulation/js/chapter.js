/* ===== Chapter 10 shared layer: environments, props, charts, activity and mission factories ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, TAU = Math.PI * 2;
  const C = window.C7 = { G: 10, F, K, M, T };

  /* ---- procedural textures (colour doubles as bump for surface relief) ---- */
  const tex = (kind, rep) => K.canvasTex(512, 512, (g, w) => {
    const r = K.rng(kind.length * 17 + 3), fill = c => { g.fillStyle = c; g.fillRect(0, 0, w, w); }, speck = (cols, n, s) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(r() * w, r() * w, s * r() + 1, s * r() + 1); } };
    if (kind === 'concrete') { fill('#9b9890'); speck(['#8c8981', '#aaa79f', '#7f7c75'], 9000, 3); g.strokeStyle = '#77746d'; g.lineWidth = 3; g.strokeRect(0, 0, w, w); }
    if (kind === 'grass') { fill('#4f8040'); speck(['#3f6e34', '#64964c', '#76a355', '#35602d'], 14000, 3); }
    if (kind === 'soil') { fill('#9a7448'); speck(['#85623b', '#b08a5a', '#6f5232'], 9000, 4); }
    if (kind === 'wood') { fill('#a9764a'); for (let i = 0; i < 8; i++) { g.fillStyle = ['#a06d42', '#b27f52', '#99683f'][i % 3]; g.fillRect(0, i * 64, w, 62); g.fillStyle = '#5d3d24'; g.fillRect(0, i * 64 + 62, w, 2); g.fillRect((r() * w) | 0, i * 64, 2, 62); } speck(['#8b5c36', '#bd8b5c'], 700, 5); }
    if (kind === 'paving') { fill('#666b74'); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { const v = 105 + r() * 30; g.fillStyle = `rgb(${v},${v + 3},${v + 9})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 60); } speck(['#555a63', '#8c919a'], 5000, 3); }
    if (kind === 'brick') { fill('#c9bfae'); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { g.fillStyle = ['#a5472f', '#b5573a', '#963f2a', '#a9503a'][(r() * 4) | 0]; g.fillRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 26); } speck(['#00000022'], 3000, 4); }
  }, { repeat: rep });
  C.surface = (kind, rep = [1, 1]) => { const t = tex(kind, rep); return new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .025, roughness: .92, color: 0xb9b9b9 }); };

  const THEMES = {
    site: { sky: ['#2c4a7c', '#f2b680'], ground: 'concrete' }, park: { sky: ['#2f7fd0', '#d6efff'], ground: 'grass' },
    city: { sky: ['#101a3c', '#c9798a'], ground: 'paving' }, workshop: { sky: ['#2b211c', '#7a6353'], ground: 'wood' },
    farm: { sky: ['#4b90d6', '#ffe4b5'], ground: 'soil' }, village: { sky: ['#3b86c8', '#e8f4e0'], ground: 'grass' },
    studio: { sky: ['#1d1430', '#6a4a70'], ground: 'wood' }, lab: { sky: ['#16283c', '#6d8aa6'], ground: 'paving' }, canyon: { sky: ['#3f7fd0', '#ffd9a8'], ground: 'soil' },
    sea: { sky: ['#2f78c8', '#cfeaff'], ground: null }
  };
  function scenery(root, name) {
    const r = K.rng(name.length * 29 + 1), b = new K.Batch(), at = (geo, mat, p, rot = [0, 0, 0]) => b.add(geo, mat, p, rot, [1, 1, 1], true);
    const ring = (n, d, fn) => { for (let k = 0; k < n; k++) { const a = k / n * TAU + .07; if (Math.sin(a) < -.45) continue; fn(Math.cos(a) * d, -Math.sin(a) * d, a, k); } };
    const tree = (x, z, s) => { at(K.cyl(.12 * s, .2 * s, 1.6 * s, 8), M.wood(), [x, .8 * s, z]); for (const [dx, dy, dz, q] of [[0, 2.2, 0, 1], [.6, 1.9, .2, .7], [-.55, 1.85, -.2, .75], [0, 2.9, 0, .65]]) at(new T.IcosahedronGeometry(q * s, 1), M.satin([0x3c7a37, 0x4e8f3f, 0x2f6630][(r() * 3) | 0]), [x + dx * s, dy * s, z + dz * s]); };
    const house = (x, z, a, col, h) => { at(K.box(3, h, 2.6), M.matte(col), [x, h / 2, z], [0, a + Math.PI / 2, 0]); at(new T.ConeGeometry(2.6, 1.4, 4), M.paint(0x9c3b2c), [x, h + .7, z], [0, a + Math.PI / 4 + Math.PI / 2, 0]); at(K.box(.7, 1.2, .1), M.wood(), [x - Math.cos(a) * 1.35, .6, z + Math.sin(a) * 1.35], [0, a + Math.PI / 2, 0]); };
    if (name === 'site') {
      const brick = C.surface('brick', [1, 1]);
      ring(18, 17, (x, z, a, k) => { if (k % 3 === 0) { for (const dx of [-1.3, 1.3]) for (let y = 0; y < 3; y++) at(K.cyl(.05, .05, 2, 8), M.metal(), [x - Math.sin(a) * dx, 1 + y * 2, z - Math.cos(a) * dx]); for (let y = 1; y <= 3; y++) at(K.box(.9, .09, 3), M.wood(), [x, y * 2, z], [0, a, 0]); } else at(K.box(.4, 2 + (k % 2) * 1.2, 4.6), brick, [x, 1 + (k % 2) * .6, z], [0, a, 0]); });
      for (const [x, z] of [[-12, -18], [15, -16]]) { at(K.box(.5, 13, .5), M.paint(0xf2b01e), [x, 6.5, z]); at(K.box(8, .4, .4), M.paint(0xf2b01e), [x + (x < 0 ? 3 : -3), 13, z]); at(K.cyl(.03, .03, 4, 6), M.dark(), [x + (x < 0 ? 6 : -6), 11, z]); }
      ring(14, 11, (x, z) => { at(new T.ConeGeometry(.22, .6, 12), M.paint(0xf26a1b), [x, .3, z]); });
    }
    if (name === 'park') { ring(46, 19, (x, z) => tree(x + r() * 3 - 1.5, z + r() * 3 - 1.5, .8 + r() * .6)); ring(12, 44, (x, z) => at(new T.SphereGeometry(11, 20, 12).scale(1.4, .45 + r() * .3, 1), M.matte(0x5e8f52), [x, -1, z])); }
    if (name === 'city') { ring(34, 24, (x, z, a) => { const h = 4 + r() * 9; at(K.box(3, h, 3.4), M.matte([0x39445c, 0x4a4f62, 0x2f3a55][(r() * 3) | 0]), [x, h / 2, z], [0, a, 0]); for (let y = 1; y < h - .6; y += 1.1) for (let i = -1; i <= 1; i++) if (r() < .55) at(K.box(.05, .5, .5), M.glow(0xffd98a, 1.1), [x - Math.cos(a) * 1.52 - Math.sin(a) * i * .9, y, z + Math.sin(a) * 1.52 - Math.cos(a) * i * .9], [0, a, 0]); }); ring(12, 13, (x, z) => { at(K.cyl(.05, .07, 3, 8), M.dark(), [x, 1.5, z]); at(new T.SphereGeometry(.18, 10, 8), M.glow(0xfff0c0, 2), [x, 3.1, z]); }); }
    if (name === 'workshop') { const wall = C.surface('brick', [3, 2]); ring(20, 14, (x, z, a, k) => { at(K.box(.3, 6, 4.5), wall, [x, 3, z], [0, a, 0]); const ix = x - Math.cos(a) * .4, iz = z + Math.sin(a) * .4; if (k % 2) { for (const y of [1.2, 2.4, 3.6]) { at(K.box(.6, .1, 3), M.wood(), [ix, y, iz], [0, a, 0]); for (let i = -1; i <= 1; i++) at(K.box(.45, .4 + r() * .4, .6), M.paint([0xd9483b, 0x2f7df0, 0xe0a92e, 0x3a8f5b][(r() * 4) | 0]), [ix - Math.sin(a) * i * .9, y + .35, iz - Math.cos(a) * i * .9], [0, a, 0]); } } else { at(K.box(.1, 2, 2.6), M.satin(0x2f4a63), [ix, 3, iz], [0, a, 0]); for (let i = -2; i <= 2; i++) at(K.cyl(.05, .05, .7 + r() * .6, 8), M.metal(), [ix - Math.cos(a) * .12 - Math.sin(a) * i * .45, 3, iz + Math.sin(a) * .12 - Math.cos(a) * i * .45], [0, 0, 0]); } }); }
    if (name === 'farm') { ring(48, 16, (x, z, a) => { at(K.box(.14, 1.1, .14), M.wood(), [x, .55, z]); for (const y of [.45, .85]) at(K.box(.08, .12, 2.2), M.wood(), [x, y, z], [0, a, 0]); }); house(-13, -17, 1.9, 0xb5432f, 3.6); at(K.cyl(1.6, 1.6, 6, 24), M.metal(0xc9ced4, .35), [13, 3, -18]); at(new T.SphereGeometry(1.6, 24, 12, 0, TAU, 0, Math.PI / 2), M.paint(0x8a3226), [13, 6, -18]); ring(9, 12, (x, z, a) => at(K.cyl(.55, .55, .9, 20), M.matte(0xd9b24a), [x, .55, z], [Math.PI / 2, 0, a])); ring(20, 28, (x, z) => tree(x, z, 1.1)); }
    if (name === 'village') { ring(9, 19, (x, z, a, k) => house(x, z, a, [0xe9d8b4, 0xd9b08c, 0xbcd0d8][k % 3], 2 + r())); ring(30, 25, (x, z) => tree(x + r() * 2, z, .9 + r() * .5)); at(new T.RingGeometry(12.5, 15, 72, 1, 0, Math.PI).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x2d7fa8, roughness: .2, metalness: .1 }), [0, .02, 0]); }
    if (name === 'studio' || name === 'lab') { const st = name === 'studio'; ring(22, 14, (x, z, a, k) => { at(K.box(.3, 5.5, 4.2), M.matte(st ? 0x4a2f55 : 0xc7d2dc), [x, 2.75, z], [0, a, 0]); const ix = x - Math.cos(a) * .25, iz = z + Math.sin(a) * .25; if (st) { for (let i = -1; i <= 1; i++) for (const y of [1.4, 2.6, 3.8]) at(K.box(.14, 1, 1), M.matte((i + y * 5 | 0) % 2 ? 0x2b1c36 : 0x6d3d63), [ix - Math.sin(a) * i * 1.15, y, iz - Math.cos(a) * i * 1.15], [0, a, 0]); } else if (k % 2) { at(K.box(.08, 1.8, 3.2), M.satin(0x1f4d3a), [ix, 2.4, iz], [0, a, 0]); at(K.box(.12, .1, 3.3), M.wood(), [ix, 1.45, iz], [0, a, 0]); } else { at(K.box(.1, 2.2, 2.4), M.glow(0xbfe3ff, .5), [ix, 2.8, iz], [0, a, 0]); at(K.box(.14, 2.3, .1), M.wood(), [ix, 2.8, iz], [0, a, 0]); } }); }
    if (name === 'canyon') { const rockm = C.surface('soil', [2, 2]); ring(26, 24, (x, z, a, k) => { const h = 6 + r() * 7; at(new T.CylinderGeometry(2 + r(), 3.4 + r(), h, 7), rockm, [x, h / 2, z], [0, r() * 3, 0]); at(new T.CylinderGeometry(2.1 + r(), 2.1 + r(), .5, 7), M.matte(0x5e8f42), [x, h + .1, z]); }); ring(14, 14, (x, z) => tree(x + r() * 2, z, .6 + r() * .4)); }
    b.build(root);
  }
  C.field = (name, span = 18) => {
    const { scene, root } = LAB.engine.stage(span), th = THEMES[name];
    const sky = K.canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, th.sky[0]); gr.addColorStop(.5, th.sky[1]); gr.addColorStop(1, th.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    root.add(K.mesh(new T.SphereGeometry(75, 32, 20), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, depthWrite: false }), null, null, false));
    if (th.ground) root.add(K.mesh(new T.CircleGeometry(70, 72).rotateX(-Math.PI / 2), C.surface(th.ground, th.ground === 'wood' ? [22, 22] : [30, 30]), [0, -.03, 0], null, false));
    scenery(root, name);
    return { scene, root };
  };

  /* ---- props ---- */
  C.add = (p, geo, mat, pos, rot) => { const m = K.mesh(geo, mat, pos, rot); p.add(m); return m; };
  C.group = root => { const g = new T.Group(); root.add(g); return g; };
  C.crate = (root, s = 1, color) => { const g = C.group(root), wood = color === undefined ? C.surface('wood') : M.paint(color); C.add(g, K.rbox(s, s, s, .05), wood, [0, s / 2, 0]); for (const x of [-.4, .4]) C.add(g, K.box(.08 * s, 1.03 * s, 1.03 * s), M.metal(0x555a61, .5), [x * s, s / 2, 0]); return g; };
  C.rod = (root, mat, r = .03) => { const m = C.add(root, K.cyl(r, r, 1, 10), mat); const up = new T.Vector3(0, 1, 0), d = new T.Vector3(); m.join = (ax, ay, bx, by, z = 0) => { d.set(bx - ax, by - ay, 0); const L = d.length() || .001; m.scale.y = L; m.position.set((ax + bx) / 2, (ay + by) / 2, z); m.quaternion.setFromUnitVectors(up, d.normalize()); }; return m; };
  C.arrow = (root, color, r = .07) => { const a = K.arrow(color, r); root.add(a); a.vec = (x, y, z, vx, vy) => { const L = Math.hypot(vx, vy); a.position.set(x, y, z); a.setLen(L); a.rotation.set(0, 0, Math.atan2(vy, vx)); }; return a; };
  /* at: point the hands hold; o.spread: half distance between hands; o.hands: two explicit points */
  C.work = (p, o) => {
    const V = (x, y, z) => new T.Vector3(x, y, z), face = o.face || 0, gy = o.ground || 0, sp = o.spread === undefined ? .2 : o.spread;
    const fwd = V(Math.cos(face), 0, -Math.sin(face)), side = V(Math.sin(face), 0, Math.cos(face));
    const at = o.hands ? V(...o.hands[0]).add(V(...o.hands[1])).multiplyScalar(.5) : V(...o.at), ty = at.y - gy;
    p.put(at.x - fwd.x * .55, gy, at.z - fwd.z * .55, { face });
    const bend = K.clamp((1.35 - ty) * 1.1, 0, 1.2), drop = K.clamp((1.05 - ty) * .7, 0, .45);
    p.chest.rotation.set(0, 0, -bend - (o.effort || 0)); if (drop > .03 || !o.walking) p.stand(drop);
    p.g.updateMatrixWorld(true);
    const sh = p.chest.localToWorld(V(-.008, .462, 0)), dy = at.y - sh.y, h = Math.sqrt(Math.max(.015, .22 - dy * dy));
    p.g.position.x += at.x - fwd.x * h - sh.x; p.g.position.z += at.z - fwd.z * h - sh.z; p.g.updateMatrixWorld(true);
    const DOWN = V(0, -1, 0), L1 = .275, L2 = .295;
    p.arms.forEach(a => {
      const w = o.hands ? V(...o.hands[a.s > 0 ? 0 : 1]) : at.clone().addScaledVector(side, a.s * sp);
      const S = V(-.008, .462, a.s * .2), n = p.chest.worldToLocal(w).sub(S), d = K.clamp(n.length(), .08, L1 + L2 - .002); n.normalize();
      const pole = V(-.3, -1, a.s * .7); pole.addScaledVector(n, -pole.dot(n)).normalize();
      const c = K.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), up = n.clone().multiplyScalar(c).addScaledVector(pole, Math.sqrt(1 - c * c));
      const fore = n.clone().multiplyScalar(d).addScaledVector(up, -L1).normalize();
      a.up.quaternion.setFromUnitVectors(DOWN, up);
      a.fo.quaternion.copy(a.up.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(DOWN, fore));
    });
  };
  C.person = (root, kind = 'student', face = 0) => { const p = LAB.cast[kind](); root.add(p.g); let last = null; p.put = (x, y, z, o = {}) => { p.chest.rotation.set(0, 0, 0); p.arms.forEach(a => { a.up.rotation.set(0, 0, 0); a.fo.rotation.set(0, 0, 0); }); const d = last === null ? 0 : Math.abs(x - last); last = x; p.walk(d, d > 1e-4 ? 1.2 : 0); p.g.position.set(x, y, z); p.g.rotation.set(0, o.face === undefined ? face : o.face, o.lean || 0); if (o.arms !== undefined) p.arms.forEach(a => { a.up.rotation.z = o.arms; a.fo.rotation.z = .2; }); }; return p; };
  C.label = (text, at, cls, pr = 2, lift) => ({ text, cls, pr, lift, at: v => { const p = at(); v.set(p[0], p[1], p[2] || 0); } });

  /* ---- charts ---- */
  function canvas(label) { const c = document.createElement('canvas'); c.width = 640; c.height = 300; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); return c; }
  const paper = g => { g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.font = '20px system-ui,sans-serif'; g.textAlign = 'left'; };
  C.bars = title => { const cv = canvas(title), g = cv.getContext('2d'); return { cv, title, draw(items, max, unit) { paper(g); const w = 600 / items.length; items.forEach(([name, v, col], i) => { const x = 20 + i * w, h = Math.max(0, Math.min(1, Math.abs(v) / (max || 1))) * 200; g.fillStyle = '#1b2a45'; g.fillRect(x + 14, 45, w - 28, 200); g.fillStyle = col; g.fillRect(x + 14, 245 - h, w - 28, h); g.textAlign = 'center'; g.fillStyle = '#e8eefb'; g.fillText(F(v, 0) + ' ' + unit, x + w / 2, 30); g.fillStyle = '#9db0ce'; g.fillText(name, x + w / 2, 278); }); } }; };
  C.plot = title => { const cv = canvas(title), g = cv.getContext('2d'); return { cv, title, draw({ xmax, ymax, xl, yl, lines = [], area, dots = [] }) { paper(g); const X = x => 70 + x / xmax * 540, Y = y => 250 - y / ymax * 205; g.strokeStyle = '#24334f'; g.lineWidth = 1; g.fillStyle = '#9db0ce'; for (let i = 0; i <= 4; i++) { const y = ymax * i / 4, x = xmax * i / 4; g.beginPath(); g.moveTo(70, Y(y)); g.lineTo(610, Y(y)); g.stroke(); g.textAlign = 'right'; g.fillText(F(y, ymax < 8 ? 1 : 0), 62, Y(y) + 7); g.textAlign = 'center'; g.fillText(F(x, xmax < 8 ? 1 : 0), X(x), 274); } g.textAlign = 'left'; g.fillText(yl, 72, 24); g.textAlign = 'right'; g.fillText(xl, 632, 297);
    if (area) { g.fillStyle = 'rgba(62,224,196,.28)'; g.fillRect(X(0), Y(area[1]), X(area[0]) - X(0), Y(0) - Y(area[1])); }
    lines.forEach(([pts, col]) => { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); }); dots.forEach(([x, y, col]) => { g.fillStyle = col; g.beginPath(); g.arc(X(x), Y(y), 8, 0, TAU); g.fill(); }); } }; };

  /* ---- activity factory ----
     def: nav,title,explain,env,cam,params,reads{key:label},steps,remember,note,auto,
     make(root) -> {dur(P), draw(t,P), read(t,P,done) -> [readings, kind, headline, text], labels, chart, cam?, reset?} */
  const range = (key, label, min, max, step, def, unit, dec = 0) => ({ key, type: 'range', label, min, max, step, def, unit, dec, physical: true });
  const choice = (key, label, opts, def) => ({ key, type: 'choice', label, def: def === undefined ? opts[0][0] : def, physical: true, options: opts.map(([v, l]) => ({ v, label: l })) });
  C.range = range; C.choice = choice;
  function sim(def, extra) {
    const { scene, root } = C.field(def.env), a = def.make(root);
    const s = { scene, root, t: 0, done: false, tmax: 1, cam: Object.assign({ target: [0, 1.3, 0], dir: [0, .27, 1], w: 12, h: 4.6, min: .3, max: 1.7, floor: 0 }, def.cam, a.cam), labels: a.labels || [],
      reset() { s.t = 0; s.done = false; a.reset && a.reset(); extra && extra.reset(); },
      seek(t) { s.tmax = a.dur(s.P); s.t = Math.min(t, s.tmax); s.done = s.t >= s.tmax - 1e-6; if (s.done) { a.done && a.done(s.P); extra && extra.done(s.P); } },
      step(dt) { s.seek(s.t + dt); }, clock: () => 't = ' + F(s.t) + ' s',
      sync() { s.tmax = a.dur(s.P); a.draw(s.t, s.P); },
      read() { const [r, kind, head, text] = a.read(s.t, s.P, s.done); return { r, verdict: [kind, head, text] }; } };
    if (a.chart) { s.graph = a.chart.cv; s.graphTitle = a.chart.title; }
    return s;
  }
  const tab = def => ({ nav: def.nav, title: def.title, explain: def.explain, params: def.params, reads: Object.entries(def.reads).map(([k, label], i) => ({ k, label, c: i === 0 ? 'amber' : i === 1 ? 'cyan' : undefined })), steps: def.steps, remember: def.remember, note: def.note || '', auto: def.auto.map(([set, say]) => ({ set, say })) });
  C.activity = def => LAB.tabs.push({ ...tab(def), build: () => sim(def) });
  /* missions reuse an activity's scene: list = [[task, check(P), answerSet]] */
  C.missions = (base, list, o = {}) => {
    const got = new Set(), n = list.length; (C.answers = C.answers || {})[LAB.tabs.length] = list.map(m => m[2]);
    LAB.tabs.push({ ...tab({ ...base, nav: 'Missions', title: o.title || 'Missions', explain: o.explain || 'Work out the answer first, set the controls, then press Start.', auto: list.slice(0, 3).map((m, i) => [{ ...m[2], mission: i }, 'Worked example: mission ' + (i + 1) + '.']), steps: ['Read the mission shown below the status.', 'Calculate on paper.', 'Set the controls and press Start.'] }), pips: n, hold: 3,
      params: [choice('mission', 'Mission', list.map((m, i) => [i, String(i + 1)])), ...base.params.map(q => o.defs && q.key in o.defs ? { ...q, def: o.defs[q.key] } : q)],
      build() {
        let res = null; const s = sim(base, { reset: () => { res = null; }, done: P => { res = !!list[P.mission][1](P); if (res && LAB.app.mode === 'manual') got.add(P.mission + 1); } });
        const read = s.read, sync = s.sync; let cur = null; s.passed = () => got;
        s.sync = () => { if (cur !== s.P.mission) { cur = s.P.mission; res = null; } sync(); };
        s.read = () => { const r = read(), i = s.P.mission; r.verdict = res === null ? ['info', 'Mission ' + (i + 1), list[i][0]] : res ? ['rest', 'Mission ' + (i + 1) + ' complete', 'Correct.'] : ['motion', 'Not yet', list[i][0]]; return r; };
        return s;
      } });
  };
})();
