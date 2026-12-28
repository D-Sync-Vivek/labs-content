BADGE.create({
  title: 'BUBBLE BOSS', class: 12, subject: 'Chemistry', chapter: 1, topic: 3, backLines: ['Solubility and', 'Henry’s Law'],
  formula: 'p = K × x', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a piston pressing gas into a liquid */
    H.line([[c - 120, y - 150], [c - 120, y + 150], [c + 120, y + 150], [c + 120, y - 150]], p.line, 11); H.line([[c - 108, y - 70], [c + 108, y - 70]], p.line, 20); H.line([[c, y - 72], [c, y - 180]], p.line, 12); H.line([[c - 108, y + 20], [c + 108, y + 20]], p.neg, 8, [20, 12]);
    for (const [a, b, r] of [[-60, -25, 17], [0, -20, 17], [60, -28, 17], [-50, 75, 20], [10, 110, 20], [62, 65, 20]]) H.sphere(c + a, y + b, r, b < 0 ? 1 : -1);
  }
});
