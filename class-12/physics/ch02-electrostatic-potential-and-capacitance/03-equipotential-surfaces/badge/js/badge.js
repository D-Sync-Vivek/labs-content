/* Emblem: rings of equal potential around a charge, crossed by field lines at right angles. */
BADGE.create({
  title: "CONTOUR MASTER", class: 12, subject: 'Physics', chapter: 2, topic: 3, backLines: ["Equipotential","Surfaces"],
  formula: "E = −ΔV/Δr", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 50; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; H.arrow(c + 45 * Math.cos(a), y + 45 * Math.sin(a), c + 192 * Math.cos(a), y + 192 * Math.sin(a), p.neg, 8); }
    for (const [r, w] of [[75, 11], [115, 9], [170, 7]]) { const q = []; for (let i = 0; i <= 60; i++) q.push([c + r * Math.cos(i / 60 * 6.2832), y + r * Math.sin(i / 60 * 6.2832)]); H.line(q, p.line, w); } H.sphere(c, y, 42, 1);
  }
});
