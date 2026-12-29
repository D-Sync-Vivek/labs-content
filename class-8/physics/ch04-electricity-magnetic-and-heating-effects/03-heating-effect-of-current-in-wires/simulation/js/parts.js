/* parts.js — parts for the heating labs: power supply, terminal post, thermometer, current arrow (needs stage3d.js). */
(function () {
  'use strict';
  const B = window.Stage3D, T = window.THREE, M = B.M;
  /* a safe low-voltage power supply; terminals stand on its top at x ± .3 w; .set(title, value) writes its display, .on(true) lights its lamp */
  B.supply = (g, x, y, z, w) => { const G = B.meter(g, x, y, z, w), lamp = new T.MeshStandardMaterial({ color: 0x24502f, emissive: 0x35e06a, emissiveIntensity: 0 }); for (const [k, c] of [[-1, 0xdc143c], [1, 0x20242b]]) { B.cyl(G, .07, .16, M.solid(c, .4), k * w * .3, w * .72 + .08, 0); B.cyl(G, .035, .1, M.brass(), k * w * .3, w * .72 + .2, 0); } B.ball(G, .045, lamp, 0, w * .72 + .02, .15); G.on = v => { lamp.emissiveIntensity = v ? 2.4 : 0; }; return G; };
  /* a brass screw post on a small foot; the wire is held at height h */
  B.post = (g, x, z, h) => { const G = new T.Group(); G.position.set(x, 0, z); g.add(G); B.cyl(G, .2, .1, M.solid(0x20242b, .5), 0, .05, 0); B.cyl(G, .06, h + .1, M.brass(), 0, (h + .1) / 2, 0); B.cyl(G, .12, .1, M.brass(), 0, h, 0); B.cyl(G, .09, .1, M.solid(0x20242b, .4), 0, h + .15, 0); return G; };
  /* a glass thermometer on a scale board, bulb at the origin; L = height of the scale from 0 to max degrees; .set(temperature) */
  B.thermo = (g, L, max, step) => {
    const G = new T.Group(), y0 = .22, red = M.solid(0xe0203f, .35, { emissive: 0xdc143c, emissiveIntensity: .35 }); g.add(G);
    const t = B.paint(200, 1000, (x, w, h) => { x.fillStyle = '#f9fbfd'; x.fillRect(0, 0, w, h); x.strokeStyle = '#22344a'; x.fillStyle = '#22344a'; x.font = '700 46px "Segoe UI",Arial'; x.textBaseline = 'middle'; for (let v = 0; v <= max; v += step / 5) { const y = h - 40 - v / max * (h - 80), big = v % step === 0; x.lineWidth = big ? 6 : 3; x.beginPath(); x.moveTo(74, y); x.lineTo(big ? 104 : 92, y); x.stroke(); if (big) x.fillText(v, 110, y); } }); t.redo(); const pad = L * 40 / 920, H = L + 2 * pad, board = B.box(G, .62, H, .05, M.solid(0xf9fbfd, .7), .14, y0 + L / 2, -.09); board.receiveShadow = false;
    B.add(G, new T.PlaneGeometry(.62, H), new T.MeshStandardMaterial({ map: t, roughness: .7 }), .14, y0 + L / 2, -.06, false); const glass = B.cyl(G, .06, H + .1, M.clear(0xe6f2ff, .3), 0, y0 + L / 2, 0); glass.castShadow = false; glass.renderOrder = 2; B.ball(G, .095, red, 0, 0, 0); const col = B.cyl(G, .032, 1, red, 0, 0, 0); col.castShadow = false;
    G.set = v => { const h = y0 + L * Math.max(0, Math.min(max, v)) / max; col.scale.y = h; col.position.y = h / 2; return G; }; return G.set(25);
  };
  /* a cone that shows which way the current flows; .put(point, [dx, dy, dz]) */
  B.chevron = (g, size) => { const m = B.add(g, new T.ConeGeometry(size, size * 2.3, 18), new T.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb92e, emissiveIntensity: .9, roughness: .4 }), 0, 0, 0, false), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); m.put = (p, q) => { m.position.set(...p); m.quaternion.setFromUnitVectors(up, d.set(...q).normalize()); }; return m; };
})();
