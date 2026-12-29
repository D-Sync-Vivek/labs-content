/* parts.js — parts for the Class 8 electricity labs: compass, cell, bulb and switch (needs stage3d.js). North is -z, west is -x. */
(function () {
  'use strict';
  const B = window.Stage3D, T = window.THREE, M = B.M;
  /* a compass of radius r standing at the origin; .turn(angle): angle of the needle in radians, positive towards west */
  let dial; B.compass = (g, r, plain) => {
    const G = new T.Group(); g.add(G);
    if (!dial) { dial = B.paint(512, 512, x => {
      x.translate(256, 256); x.fillStyle = '#f7f9fc'; x.beginPath(); x.arc(0, 0, 256, 0, 7); x.fill(); x.strokeStyle = '#33475f';
      for (let i = 0; i < 72; i++) { x.save(); x.rotate(i * Math.PI / 36); x.lineWidth = i % 6 ? 2 : 6; x.beginPath(); x.moveTo(0, -246); x.lineTo(0, i % 6 ? -230 : -216); x.stroke(); x.restore(); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 58px "Segoe UI",Arial'; for (const [t, a, b] of [['N', 0, -178], ['S', 0, 180], ['E', 180, 2], ['W', -178, 2]]) { x.fillStyle = t === 'N' ? '#c8102e' : '#22344a'; x.fillText(t, a, b); } x.setTransform(1, 0, 0, 1, 0, 0);
    }); dial.redo(); }
    B.cyl(G, r * 1.08, r * .16, M.brass(), 0, r * .08, 0); const f = B.add(G, new T.CircleGeometry(r, 56), plain ? M.solid(0xf4f7fb, .7) : new T.MeshStandardMaterial({ map: dial, roughness: .7 }), 0, r * .165, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false;
    const rim = B.add(G, new T.TorusGeometry(r * 1.04, r * .06, 12, 56), M.brass(), 0, r * .2, 0); rim.rotation.x = Math.PI / 2;
    const n = new T.Group(); n.position.y = r * .25; G.add(n); for (const [k, c] of [[-1, 0xdc143c], [1, 0x6f8299]]) { const q = B.add(n, new T.ConeGeometry(r * .15, r * .84, 4), M.solid(c, .35, { emissive: c, emissiveIntensity: k < 0 ? .3 : .08 }), 0, 0, k * r * .42); q.rotation.x = k * Math.PI / 2; q.scale.z = .35; }
    B.cyl(n, r * .06, r * .1, M.brass(), 0, r * .03, 0); G.turn = a => { n.rotation.y = a; return G; }; return G;
  };
  /* a cell lying along z, middle at the origin, + end towards -z */
  B.cell = (g, L) => { const G = new T.Group(), a = B.cyl(G, .27, L * .62, M.solid(0x20242b, .45), 0, 0, L * .15), b = B.cyl(G, .272, L * .3, M.solid(0xe08a2c, .35, { metalness: .5 }), 0, 0, -L * .31), c = B.cyl(G, .09, L * .08, M.steel(), 0, 0, -L * .49); for (const m of [a, b, c]) m.rotation.x = Math.PI / 2; const p = B.sign(G, 1, .3), n = B.sign(G, -1, .3); p.position.set(0, .34, -L * .27); n.position.set(0, .34, L * .3); g.add(G); return G; };
  let soft; const halo = (g, r, color, x, y, z) => { if (!soft) { soft = B.paint(128, 128, (c, w) => { const q = c.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); }); soft.redo(); } const s = new T.Sprite(new T.SpriteMaterial({ map: soft, color, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); s.position.set(x, y, z); s.scale.setScalar(r * 3.6); s.renderOrder = 3; g.add(s); return s; };
  /* a bulb; .set(0-1) sets its brightness */
  B.lamp = (g, x, y, z) => { const G = new T.Group(); G.position.set(x, y, z); g.add(G); B.cyl(G, .38, .08, M.solid(0x35547f, .5), 0, .04, 0); B.cyl(G, .16, .26, M.brass(), 0, .2, 0); const glass = B.ball(G, .34, new T.MeshStandardMaterial({ color: 0xdfeaf7, transparent: true, opacity: .38, roughness: .1, depthWrite: false, emissive: 0xffb93a, emissiveIntensity: 0 }), 0, .6, 0); glass.castShadow = false; glass.renderOrder = 2; /* after the see-through bench top */ const f = B.add(G, new T.TorusGeometry(.1, .024, 8, 24, Math.PI), new T.MeshStandardMaterial({ color: 0x6a5a48, emissive: 0xffc24a, emissiveIntensity: 0 }), 0, .53, 0, false), glow = halo(G, 1, 0xffc24a, 0, .58, .1); G.set = b => { f.material.emissiveIntensity = 5 * b; glass.material.emissiveIntensity = 2.2 * b; glass.material.opacity = .38 + .4 * b; glow.material.opacity = b > .004 ? .2 + .45 * b : 0; glow.scale.setScalar(1.4 + 1.1 * b); return G; }; return G.set(0); };
  /* a knife switch along x, terminals at x = ±.5; .set(0 open - 1 closed) */
  B.knife = (g, x, y, z) => { const G = new T.Group(); G.position.set(x, y, z); g.add(G); B.box(G, 1.35, .1, .55, M.solid(0xe8edf3, .5), 0, .05, 0); for (const s of [-.5, .5]) B.box(G, .1, .26, .22, M.brass(), s, .22, 0); const h = new T.Group(); h.position.set(-.5, .3, 0); G.add(h); B.box(h, 1.02, .05, .1, M.steel(), .5, 0, 0); B.cyl(h, .08, .3, M.solid(0xdc143c, .4), 1.05, .1, 0); G.set = k => { h.rotation.z = (1 - k) * .85; return G; }; return G.set(0); };
  /* a cone that shows which way the current flows; .put(point, [dx, dy, dz]) */
  B.chevron = (g, size) => { const m = B.add(g, new T.ConeGeometry(size, size * 2.3, 18), new T.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb92e, emissiveIntensity: .9, roughness: .4 }), 0, 0, 0, false), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); m.put = (p, q) => { m.position.set(...p); m.quaternion.setFromUnitVectors(up, d.set(...q).normalize()); }; return m; };
})();
