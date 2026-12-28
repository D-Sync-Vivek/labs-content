BADGE.create({
  title: 'MASTER OF MEASUREMENT', class: 11, subject: 'Chemistry', chapter: 1, topic: 3, backLines: ['Properties', 'of Matter'],
  formula: 'ρ = m ÷ V', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 150, c - 120], [c - 150, c + 70], [c + 150, c + 70], [c + 150, c - 120]], p.line, 14); H.line([[c - 144, c - 40], [c + 144, c - 40]], p.neg, 10); for (const y of [30, -5, -75]) H.line([[c - 150, c + y], [c - 100, c + y]], p.line, 8); H.sphere(c + 20, c + 26, 38, 1);
  }
});
