/* Emblem: a bar magnet above and its twin, a coil, below. */
BADGE.create({
  title: "TWIN BUILDER", class: 12, subject: 'Physics', chapter: 5, topic: 2, backLines: ["Bar Magnet as an", "Equivalent Solenoid"],
  formula: "m = N I A", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y1 = c - 130, y2 = c + 55, ring = (x, a) => { const L = []; for (let i = 0; i <= 30; i++) L.push([x + 22 * Math.cos(i / 30 * 6.284), y2 + a * Math.sin(i / 30 * 6.284)]); return L; };
    H.line([[c - 140, y1], [c, y1]], p.neg, 64); H.line([[c, y1], [c + 140, y1]], p.pos, 64); H.arrow(c - 100, y1, c + 100, y1, p.line, 11);
    for (let i = 0; i < 7; i++) H.line(ring(c - 126 + i * 42, 58), p.line, 11); H.arrow(c - 215, y2, c + 215, y2, p.neg, 12);
  }
});
