/* parts.js — parts for the electromagnet lab: compass, battery, switch, coil, nail, paper clip (needs stage3d.js). North is -z, west is -x. */
(function () {
  'use strict';
  const B = window.Stage3D, T = window.THREE, M = B.M;
  /* a compass of radius r standing at the origin; .turn(angle): angle of the needle in radians, positive towards west */
  let dial; B.compass = (g, r) => {
    const G = new T.Group(); g.add(G);
    if (!dial) { dial = B.paint(512, 512, x => {
      x.translate(256, 256); x.fillStyle = '#f7f9fc'; x.beginPath(); x.arc(0, 0, 256, 0, 7); x.fill(); x.strokeStyle = '#33475f';
      for (let i = 0; i < 72; i++) { x.save(); x.rotate(i * Math.PI / 36); x.lineWidth = i % 6 ? 2 : 6; x.beginPath(); x.moveTo(0, -246); x.lineTo(0, i % 6 ? -230 : -216); x.stroke(); x.restore(); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 58px "Segoe UI",Arial'; for (const [t, a, b] of [['N', 0, -178], ['S', 0, 180], ['E', 180, 2], ['W', -178, 2]]) { x.fillStyle = t === 'N' ? '#c8102e' : '#22344a'; x.fillText(t, a, b); } x.setTransform(1, 0, 0, 1, 0, 0);
    }); dial.redo(); }
    B.cyl(G, r * 1.08, r * .16, M.brass(), 0, r * .08, 0); const f = B.add(G, new T.CircleGeometry(r, 56), new T.MeshStandardMaterial({ map: dial, roughness: .7 }), 0, r * .165, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false;
    const rim = B.add(G, new T.TorusGeometry(r * 1.04, r * .06, 12, 56), M.brass(), 0, r * .2, 0); rim.rotation.x = Math.PI / 2;
    const n = new T.Group(); n.position.y = r * .25; G.add(n); for (const [k, c] of [[-1, 0xdc143c], [1, 0x6f8299]]) { const q = B.add(n, new T.ConeGeometry(r * .15, r * .84, 4), M.solid(c, .35, { emissive: c, emissiveIntensity: k < 0 ? .3 : .08 }), 0, 0, k * r * .42); q.rotation.x = k * Math.PI / 2; q.scale.z = .35; }
    B.cyl(n, r * .06, r * .1, M.brass(), 0, r * .03, 0); G.turn = a => { n.rotation.y = a; return G; }; return G;
  };
  /* a cell lying along z, middle at the origin, + end towards -z */
  B.cell = (g, L) => { const G = new T.Group(), a = B.cyl(G, .27, L * .62, M.solid(0x20242b, .45), 0, 0, L * .15), b = B.cyl(G, .272, L * .3, M.solid(0xe08a2c, .35, { metalness: .5 }), 0, 0, -L * .31), c = B.cyl(G, .09, L * .08, M.steel(), 0, 0, -L * .49); for (const m of [a, b, c]) m.rotation.x = Math.PI / 2; const p = B.sign(G, 1, .3), n = B.sign(G, -1, .3); p.position.set(0, .34, -L * .27); n.position.set(0, .34, L * .3); g.add(G); return G; };
  /* a tray along x for 1 to max cells, + end on the left; end clips at x = ±(half + .06), y = .35; .set(cells, f): f = 1 is turned round */
  B.battery = (g, x, z, max) => {
    const O = new T.Group(), I = new T.Group(), half = max * .52 + .06; O.position.set(x, .4, z); g.add(O); O.add(I); B.box(O, half * 2 + .2, .12, .8, M.solid(0xe8edf3, .5), 0, -.33, 0); for (const k of [-1, 1]) B.box(O, .07, .5, .5, M.brass(), k * (half + .06), -.05, 0);
    const sets = Array.from({ length: max }, (_, i) => { const n = i + 1, G = new T.Group(); I.add(G); for (let k = 0; k < n; k++) { const c = B.cell(G, 1); c.position.x = (k - i / 2) * 1.04; c.rotation.y = Math.PI / 2; } const gap = half + .03 - n * .52; if (gap > .1) for (const k of [-1, 1]) B.cyl(G, .05, gap, M.steel(), k * (n * .52 + gap / 2), 0, 0).rotation.z = Math.PI / 2; return G; });
    O.set = (n, f) => { sets.forEach((G, i) => { G.visible = i + 1 === n; }); I.rotation.y = Math.PI * f; return O; }; return O.set(1, 0);
  };
  /* a knife switch along x, terminals at x = ±.5; .set(0 open - 1 closed) */
  B.knife = (g, x, y, z) => { const G = new T.Group(); G.position.set(x, y, z); g.add(G); B.box(G, 1.35, .1, .55, M.solid(0xe8edf3, .5), 0, .05, 0); for (const s of [-.5, .5]) B.box(G, .1, .26, .22, M.brass(), s, .22, 0); const h = new T.Group(); h.position.set(-.5, .3, 0); G.add(h); B.box(h, 1.02, .05, .1, M.steel(), .5, 0, 0); B.cyl(h, .08, .3, M.solid(0xdc143c, .4), 1.05, .1, 0); G.set = k => { h.rotation.z = (1 - k) * .85; return G; }; return G.set(0); };
  /* a cone that shows which way the current flows; .put(point, [dx, dy, dz]) */
  B.chevron = (g, size) => { const m = B.add(g, new T.ConeGeometry(size, size * 2.3, 18), new T.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb92e, emissiveIntensity: .9, roughness: .4 }), 0, 0, 0, false), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); m.put = (p, q) => { m.position.set(...p); m.quaternion.setFromUnitVectors(up, d.set(...q).normalize()); }; return m; };
  /* 25 turns of wire side by side along y, middle at the origin; way = 1 or -1 is the winding direction */
  class Helix extends T.Curve { constructor(r, L, way) { super(); this.p = [r, L, way]; } getPoint(t, o) { const [r, L, way] = this.p, a = t * 25 * 2 * Math.PI * way; return (o || new T.Vector3()).set(r * Math.cos(a), (t - .5) * L, r * Math.sin(a)); } }
  B.winding = (g, r, L, mat, way) => B.add(g, new T.TubeGeometry(new Helix(r, L * .96, way || 1), 550, L / 52, 6), mat);
  B.copper = () => new T.MeshStandardMaterial({ color: 0xd9803f, metalness: .55, roughness: .35, emissive: 0xff7a1a, emissiveIntensity: 0 });
  /* an iron nail, tip at the origin, head up at y = L */
  B.nail = (g, L) => { const G = new T.Group(), m = new T.MeshStandardMaterial({ color: 0x9aa4b0, metalness: .8, roughness: .42 }); g.add(G); B.cyl(G, .012, .3, m, 0, .15, 0, .1); B.cyl(G, .1, L - .36, m, 0, .3 + (L - .36) / 2, 0); B.cyl(G, .24, .07, m, 0, L - .035, 0); return G; };
  /* a paper clip in the xy plane, about .6 long */
  let bent; B.clip = (g, mat) => { if (!bent) { const p = [], arc = (x, y, r, a, b) => { for (let i = 0; i <= 6; i++) { const t = a + (b - a) * i / 6; p.push(new T.Vector3(x + r * Math.cos(t), y + r * Math.sin(t), 0)); } }, P = Math.PI; p.push(new T.Vector3(-.05, .1, 0)); arc(.0175, -.15, .0675, P, 2 * P); arc(0, .2, .085, 0, P); arc(-.0175, -.23, .0675, P, 2 * P); p.push(new T.Vector3(.05, .12, 0)); bent = new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), 70, .015, 5); } return B.add(g, bent, mat); };
})();
