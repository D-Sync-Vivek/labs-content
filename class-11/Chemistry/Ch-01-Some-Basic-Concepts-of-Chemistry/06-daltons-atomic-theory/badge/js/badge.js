BADGE.create({
  title: 'ATOM BUILDER', class: 11, subject: 'Chemistry', chapter: 1, topic: 6, backLines: ['Dalton’s', 'Atomic Theory'],
  formula: '2H₂ + O₂ → 2H₂O', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.sphere(c, c - 70, 78, -1); H.sphere(c - 92, c + 14, 50, 1); H.sphere(c + 92, c + 14, 50, 1);
  }
});
