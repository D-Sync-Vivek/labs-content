/* Emblem: a coil between two poles, and the wave that it makes. */
BADGE.create({
  title: "POWER MAKER", class: 12, subject: 'Physics', chapter: 6, topic: 7, backLines: ["AC Generator"],
  formula: "ε = NBAω sin ωt", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 82; H.line([[c - 186, y - 72], [c - 186, y + 72]], p.pos, 46); H.line([[c + 186, y - 72], [c + 186, y + 72]], p.neg, 46);
    H.line([[c - 88, y - 38], [c + 52, y - 82], [c + 88, y + 38], [c - 52, y + 82], [c - 88, y - 38]], p.line, 14);
    const L = []; for (let i = 0; i <= 60; i++) L.push([c - 205 + 410 * i / 60, c + 82 - 44 * Math.sin(i / 60 * 4 * Math.PI)]); H.line(L, p.neg, 12);
  }
});
