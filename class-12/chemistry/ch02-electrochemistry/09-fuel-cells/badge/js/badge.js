BADGE.create({
  title: 'FUEL CELL', class: 12, subject: 'Chemistry', chapter: 2, topic: 9, backLines: ['Fuel', 'Cells'],
  formula: '2H₂ + O₂ → 2H₂O', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* two porous plates with gas on each side */
    H.line([[c - 62, y - 130], [c - 62, y + 115]], p.line, 24); H.line([[c + 62, y - 130], [c + 62, y + 115]], p.line, 24); H.arrow(c - 175, y - 85, c - 92, y - 85, p.pos, 11); H.arrow(c + 175, y - 85, c + 92, y - 85, p.neg, 11);
    for (const [a, b, s] of [[-125, -20, 1], [-98, -20, 1], [-140, 45, 1], [-113, 45, 1], [118, 0, -1], [148, 0, -1], [105, 70, -1], [135, 70, -1]]) H.sphere(c + a, y + b, 16, s); H.arrow(c + 34, y + 10, c - 34, y + 10, p.line, 9);
  }
});
