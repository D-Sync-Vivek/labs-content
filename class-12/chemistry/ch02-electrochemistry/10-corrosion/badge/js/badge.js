BADGE.create({
  title: 'RUST FIGHTER', class: 12, subject: 'Chemistry', chapter: 2, topic: 10, backLines: ['Corrosion and', 'Protection'],
  formula: 'Zn saves Fe', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a shield keeping rust away from iron */
    H.line([[c, y - 150], [c + 120, y - 105], [c + 110, y + 20], [c, y + 130], [c - 110, y + 20], [c - 120, y - 105], [c, y - 150]], p.line, 13); H.line([[c, y - 95], [c, y + 60]], p.neg, 34); H.line([[c - 38, y - 95], [c + 38, y - 95]], p.neg, 22); for (const [a, b] of [[-165, -40], [-155, 45], [165, -40], [155, 45]]) H.sphere(c + a, y + b, 17, 1);
  }
});
