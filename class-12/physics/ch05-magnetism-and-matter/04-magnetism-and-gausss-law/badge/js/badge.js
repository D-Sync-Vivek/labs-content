/* Emblem: a closed bag round one end of a magnet, one line out and one line in. */
BADGE.create({
  title: "FLUX DETECTIVE", class: 12, subject: 'Physics', chapter: 5, topic: 4, backLines: ["Magnetism and", "Gauss's Law"],
  formula: "∮ B·dS = 0", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, x = c + 45, R = 118, L = []; for (let i = 0; i <= 60; i++) if (i % 6 < 4) L.push(i); H.line([[c - 190, y], [c - 20, y]], p.neg, 56); H.line([[c - 20, y], [c + 80, y]], p.pos, 56);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, b = a + .27; H.line([0, 1, 2, 3].map(i => { const t = a + (b - a) * i / 3; return [x + R * Math.cos(t), y + R * Math.sin(t)]; }), p.line, 11); }
    H.arrow(c + 92, y, c + 235, y, p.line, 12); H.arrow(c + 70, y - 45, c + 150, y - 160, p.line, 12); H.arrow(c + 70, y + 45, c + 150, y + 160, p.line, 12); H.arrow(c - 165, y, c - 5, y, p.line, 12);
  }
});
