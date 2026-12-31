/* Emblem: a charge that flies through a field pointing away from the viewer, and the force that bends its path. */
BADGE.create({
  title: "FORCE FINDER", class: 12, subject: 'Physics', chapter: 4, topic: 1, backLines: ["Magnetic Force and", "Lorentz Force"],
  formula: "F = q(E + v × B)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C; for (const x of [-150, 0, 150]) for (const y of [-170, -45, 80]) { const r = 17; H.line([[c + x - r, c + y - r], [c + x + r, c + y + r]], p.neg, 9); H.line([[c + x - r, c + y + r], [c + x + r, c + y - r]], p.neg, 9); }
    const q = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 1.25; q.push([c - 215 + 300 * Math.sin(a), c + 95 - 300 * (1 - Math.cos(a))]); } H.line(q, p.line, 14);
    const e = q[40]; H.arrow(e[0], e[1], e[0] - 118, e[1] - 40, p.pos, 17); H.sphere(e[0], e[1], 36, 1);
  }
});
