BADGE.create({
  title: 'HYDROGEN ELECTRODE', class: 12, subject: 'Chemistry', chapter: 2, topic: 2, backLines: ['Electrode Potential', 'and the SHE'],
  formula: 'E° = 0.00 V', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a glass tube over a platinum foil, with hydrogen bubbles */
    H.line([[c - 150, y - 40], [c - 150, y + 140], [c + 150, y + 140], [c + 150, y - 40]], p.line, 11); H.line([[c - 138, y + 10], [c - 62, y + 10]], p.neg, 8, [18, 12]); H.line([[c + 62, y + 10], [c + 138, y + 10]], p.neg, 8, [18, 12]);
    H.line([[c - 50, y + 95], [c - 50, y - 120], [c + 50, y - 120], [c + 50, y + 95]], p.line, 9); H.line([[c, y - 170], [c, y + 30]], p.line, 8); H.line([[c, y + 40], [c, y + 85]], p.pos, 36); for (const [a, b] of [[-26, -10], [24, -50], [-22, -85]]) H.sphere(c + a, y + b, 15, 1);
  }
});
