BADGE.create({
  title: 'LIMIT SPOTTER', class: 11, subject: 'Chemistry', chapter: 1, topic: 11, backLines: ['Limiting', 'Reagent'],
  formula: 'Mg + 2HCl', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (const [x, r] of [[-130, 38], [0, 62], [130, 62]]) { H.sphere(c + x, c - 130, r, x ? 1 : -1); H.line([[c + x - 14, c - 50], [c + x - 14, c - 10], [c + x - 50, c + 70], [c + x + 50, c + 70], [c + x + 14, c - 10], [c + x + 14, c - 50]], p.line, 10); }
  }
});
