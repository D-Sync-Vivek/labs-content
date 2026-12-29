BADGE.create({
  title: 'BATTERY MASTER', class: 12, subject: 'Chemistry', chapter: 2, topic: 8, backLines: ['Primary and', 'Secondary Batteries'],
  formula: '6 × 2 V = 12 V', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a car battery with its plates */
    H.line([[c - 150, y - 60], [c - 150, y + 130], [c + 150, y + 130], [c + 150, y - 60], [c - 150, y - 60]], p.line, 12); H.line([[c - 90, y - 72], [c - 90, y - 105]], p.neg, 34); H.line([[c + 90, y - 72], [c + 90, y - 105]], p.pos, 34); for (let i = 0; i < 6; i++) H.line([[c - 105 + i * 42, y - 15], [c - 105 + i * 42, y + 95]], i % 2 ? p.pos : p.neg, 15);
  }
});
