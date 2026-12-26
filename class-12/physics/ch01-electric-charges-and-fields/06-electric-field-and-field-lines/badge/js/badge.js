/* Emblem: field lines curving from a positive to a negative charge. */
BADGE.create({
  title: "FIELD MAPPER", class: 12, subject: 'Physics', chapter: 1, topic: 6, backLines: ["Electric Field and","Field Lines"],
  formula: "E = F/q", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40;
    for (const b of [0, 85, 165, -85, -165]) { const q = []; for (let i = 0; i <= 30; i++) { const t = i / 30; q.push([c - 125 + 250 * t, y + 4 * b * t * (1 - t)]); } H.line(q, p.line, 8); if (b) { const s = Math.sign(b); H.arrow(c - 6, y + b, c + 22, y + b, p.line, 9); } }
    H.arrow(c - 10, y, c + 22, y, p.line, 9); H.sphere(c - 140, y, 46, 1); H.sphere(c + 140, y, 46, -1);
  }
});
