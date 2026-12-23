/* ===== chapter 10: sound props, particle medium, wavefronts, oscilloscope and audio ===== */
(function () {
  const C = C7, { F, M, T, K, add } = C, TAU = Math.PI * 2;
  C.TAU = TAU;
  /* a short real tone, only when the student asks for it */
  let ac = null;
  C.tone = (f, vol = .2, dur = 1.2) => {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = ac || new A(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + dur - .15); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  };
  C.playButton = { key: 'play_tone', type: 'action', label: '🔊 Play this sound' };
  /* a cloud of particles. set(dx) moves each one along x; crowded places turn warm, thinned places cool */
  C.air = (root, { x0, x1, y0, y1, z0 = -.4, z1 = .4, nx = 60, ny = 8, nz = 3, r = .035 }) => {
    const n = nx * ny * nz, m = new T.InstancedMesh(new T.SphereGeometry(r, 8, 6), new T.MeshStandardMaterial({ roughness: .5 }), n), rnd = K.rng(7), base = [], o = new T.Object3D(), col = new T.Color(), mid = new T.Color(0xbcd8f0), hi = new T.Color(0xff8a3c), lo = new T.Color(0x2f6fe0);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) base.push([x0 + (x1 - x0) * (i + .5 + (rnd() - .5) * .5) / nx, y0 + (y1 - y0) * (j + .2 + rnd() * .6) / ny, z0 + (z1 - z0) * (k + .2 + rnd() * .6) / nz]);
    root.add(m); m.frustumCulled = false;
    m.set = (dx, squeeze) => { base.forEach(([x, y, z], i) => { o.position.set(x + dx(x), y, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const q = squeeze ? K.clamp(squeeze(x), -1, 1) : 0; col.copy(mid).lerp(q > 0 ? hi : lo, Math.abs(q)); m.setColorAt(i, col); }); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; };
    m.set(() => 0); return m;
  };
  /* expanding wavefronts in the vertical plane facing the viewer */
  C.rings = (root, n = 5, color = 0x7fe8ff) => {
    const list = Array.from({ length: n }, () => add(root, new T.TorusGeometry(1, .012, 6, 72), new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false })));
    return (x, y, z, phase, maxR, strength = 1) => list.forEach((m, i) => { const u = (((phase + i / n) % 1) + 1) % 1; m.visible = strength > .02; m.position.set(x, y, z); m.scale.setScalar(.08 + u * maxR); m.material.opacity = (1 - u) * .8 * strength; });
  };
  C.speaker = (root, s = 1) => { const g = C.group(root); add(g, K.rbox(.7 * s, 1.1 * s, .8 * s, .07), M.paint(0x2b303a), [0, 0, 0]); for (const [y, r] of [[-.2, .28], [.28, .14]]) { add(g, new T.TorusGeometry(r * s, .035 * s, 8, 32), M.metal(), [.36 * s, y * s, 0], [0, Math.PI / 2, 0]); } const cone = C.group(g); add(cone, new T.ConeGeometry(.26 * s, .14 * s, 32, 1, true), M.dark(), [.33 * s, -.2 * s, 0], [0, 0, Math.PI / 2]); add(cone, new T.SphereGeometry(.08 * s, 16, 10), M.metal(0x888f99, .3), [.34 * s, -.2 * s, 0]); g.cone = cone; return g; };
  C.table = (root, x, y, w = 1.6, d = .9) => { const g = C.group(root); g.position.x = x; add(g, K.rbox(w, .1, d, .03), C.surface('wood', [2, 1]), [0, y - .05, 0]); for (const dx of [-w / 2 + .1, w / 2 - .1]) for (const dz of [-d / 2 + .1, d / 2 - .1]) add(g, K.box(.09, y - .1, .09), M.wood(), [dx, (y - .1) / 2, dz]); return g; };
  /* oscilloscope: series = [[fn(t), colour, name]] drawn over `span` seconds */
  C.scope = title => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 300; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', title); const g = cv.getContext('2d');
    return { cv, title, draw(series, span, xl) { g.fillStyle = '#0d1729'; g.fillRect(0, 0, 640, 300); g.strokeStyle = '#24334f'; g.lineWidth = 1; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(20 + i * 75, 30); g.lineTo(20 + i * 75, 260); g.stroke(); } g.beginPath(); g.moveTo(20, 145); g.lineTo(620, 145); g.stroke();
      g.font = '20px system-ui,sans-serif'; series.forEach(([fn, col, name], k) => { g.strokeStyle = col; g.lineWidth = 3.5; g.beginPath(); for (let i = 0; i <= 600; i++) { const y = 145 - 100 * K.clamp(fn(i / 600 * span), -1.1, 1.1); g[i ? 'lineTo' : 'moveTo'](20 + i, y); } g.stroke(); g.fillStyle = col; g.textAlign = 'left'; g.fillText(name || '', 24 + k * 200, 22); }); g.fillStyle = '#9db0ce'; g.textAlign = 'right'; g.fillText(xl, 620, 290); } }; };
  /* a person standing with relaxed arms */
  C.stand = (p, x, z, face = 0, y = 0) => p.put(x, y, z, { face });
})();
