BADGE.create({
  title: 'ISOTOPE SORTER', class: 11, subject: 'Chemistry', chapter: 2, topic: 3, backLines: ['Isotopes and', 'Isobars'],
  formula: 'A = Z + n', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (const [x, n] of [[-130, 1], [130, 3]]) { H.sphere(c + x - 30, c - 130, 44, 1); H.sphere(c + x + 36, c - 118, 44, 0); if (n > 1) { H.sphere(c + x - 8, c - 66, 44, 0); H.sphere(c + x + 10, c - 180, 40, 0); } } H.line([[c - 230, c + 10], [c + 230, c + 10]], p.line, 12); H.line([[c, c + 10], [c, c + 80]], p.line, 12); H.line([[c - 60, c + 84], [c + 60, c + 84]], p.line, 14);
  }
});
