/* Emblem: a wire that comes towards the viewer with circles of field round it, and one small bright piece. */
BADGE.create({
  title: "FIELD BUILDER", class: 12, subject: 'Physics', chapter: 4, topic: 3, backLines: ["Biot–Savart", "Law"],
  formula: "dB ∝ I dl sinθ / r²", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 58, ring = (r, a) => { const q = []; for (let i = 0; i <= 48; i++) { const k = a + i / 48 * 5.4; q.push([c + r * Math.cos(k), y - r * Math.sin(k)]); } H.line(q, p.neg, 12); const e = q[48], d = q[46]; H.arrow(d[0], d[1], e[0] + (e[0] - d[0]) * 1.4, e[1] + (e[1] - d[1]) * 1.4, p.neg, 12); };
    ring(80, .4); ring(125, 1.5); ring(170, 2.6); H.sphere(c, y, 42, 1);
  }
});
