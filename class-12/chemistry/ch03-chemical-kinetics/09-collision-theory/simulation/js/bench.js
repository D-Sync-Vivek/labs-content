/* bench.js — small pieces the kinetics labs share: standard controls, digital display, base plate, wires, rising gas. */
(function () {
  'use strict';
  const { M, L, lerp, block, at, SLATE, tick } = window.Parts;
  /* an experiment with one main action; s.go runs from 0 to 1 */
  const one = (label, secs, sound, done) => ({ actions: [{ id: 'go', label, kind: 'main', sound, off: s => s.go > 0 || !!s.doing, run(s) { s.doing = 'go'; } }], next: s => s.go ? '' : 'go', step: (s, dt) => tick(s, dt, { go: secs }, () => done(s)) });
  const redo = s => { s.go = 0; }, pick = (id, label, options, o) => Object.assign({ id, type: 'pick', label, options, off: s => !!s.doing, change: redo }, o), slide = (id, label, min, max, step, fmt, o) => Object.assign({ id, label, min, max, step, fmt, off: s => !!s.doing, change: redo }, o);
  const rows = (log, n, f) => log.length ? log.slice(-5).map(f) : [Array(n).fill('–')];
  function lcd(st, x, y, z, w, o) { const p = M.textPlate('', Object.assign({ w, W: 384, H: 128, size: 68, bg: '#0c1b2a', color: '#5df08f', border: '#33475f' }, o)); if (!(o && o.bare)) st.add(at(block(w + .1, w / 3 + .1, .12, SLATE()), x, y, z - .07)); st.add(at(p, x, y, z), false); let last = ''; return t => { if (t !== last) { last = t; p.setText(t); } }; }
  const slab = (st, x, w, d) => st.add(at(block(w, .04, d || 1.05, SLATE()), x, .02, 0)), wire = (st, pts, c) => st.add(M.tube(pts, .018, L.MAT.plastic(c, .5)));
  /* rising gas: set(share 0-1, phase, x, y0, y1, width) */
  function fizz(st, n, color, r) { const g = M.swarm({ types: [{ color, r: r || .03, opacity: .85 }], max: n }), rn = L.rng(17 + n), K = Array.from({ length: n }, () => { g.addP(0, [0, 0, 0]); return [rn(), rn(), rn(), rn()]; }); st.add(g, false); return (on, ph, x, y0, y1, w) => { g.parts.forEach((p, i) => { const k = K[i], u = (k[0] + ph * (.7 + k[1])) % 1; p.visible = i < n * on; p.s = .55 + .6 * u * k[3] + .2; p.p.set(x + (k[2] - .5) * w, lerp(y0, y1, u), (k[3] - .5) * w); }); g.sync(); }; }
  window.Bench = { one, pick, slide, rows, redo, lcd, slab, wire, fizz };
})();
