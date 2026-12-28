BADGE.create({
  title: 'UNCERTAINTY EXPLORER', class: 11, subject: 'Chemistry', chapter: 2, topic: 9, backLines: ['Uncertainty', 'Principle'],
  formula: 'Δx · Δp ≥ h/4π', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 20, c - 220], [c - 20, c - 104]], p.line, 20); H.line([[c - 20, c - 56], [c - 20, c + 56]], p.line, 20); H.line([[c - 210, c - 80], [c - 40, c - 80]], p.blue, 12); H.sphere(c - 200, c - 80, 26, -1); for (const y of [-120, -40, 40, 120]) H.line([[c + 4, c - 80 + y * .1], [c + 180, c - 80 + y]], p.blue, 9);
  }
});
