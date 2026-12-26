BADGE.create({
  title: 'TREND TRACKER', class: 11, subject: 'Chemistry', chapter: 3, topic: 6, backLines: ['Periodic', 'Trends'],
  formula: 'Na > Mg > Al', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (const [x, q, e] of [[-150, 58, 1], [-20, 42, -1], [84, 28, 1], [160, 17, -1]]) H.sphere(c + x, c - 100, q, e); H.line([[c - 190, c - 14], [c + 176, c - 14]], p.line, 11); H.line([[c + 140, c - 40], [c + 178, c - 14], [c + 140, c + 12]], p.line, 11);
  }
});
