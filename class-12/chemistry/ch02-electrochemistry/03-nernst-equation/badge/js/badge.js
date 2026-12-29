BADGE.create({
  title: 'NERNST EQUATION', class: 12, subject: 'Chemistry', chapter: 2, topic: 3, backLines: ['Nernst', 'Equation'],
  formula: 'E = E° − k log Q', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* the falling straight line of voltage against log Q */
    H.line([[c - 150, y - 150], [c - 150, y + 140], [c + 160, y + 140]], p.line, 11); H.line([[c, y - 140], [c, y + 135]], p.line, 6, [16, 12]); H.line([[c - 135, y - 110], [c + 145, y + 80]], p.pos, 12); for (const [a, b, s] of [[-90, -80, 1], [0, -18, -1], [90, 43, 1]]) H.sphere(c + a, y + b, 21, s);
  }
});
