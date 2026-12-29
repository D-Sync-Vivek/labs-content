BADGE.create({
  title: 'RAOULT READER', class: 12, subject: 'Chemistry', chapter: 1, topic: 4, backLines: ['Vapour Pressure', 'and Raoult’s Law'],
  formula: 'p = p° × x', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* the straight line of Raoult's law */
    H.line([[c - 150, y - 150], [c - 150, y + 140], [c + 160, y + 140]], p.line, 11); H.line([[c - 150, y + 80], [c + 150, y - 125]], p.pos, 12); H.line([[c - 150, y + 140], [c + 150, y - 125]], p.neg, 6, [18, 12]); for (const [a, b] of [[-75, 29], [0, -22], [75, -74]]) H.sphere(c + a, y + b, 19, 1);
  }
});
