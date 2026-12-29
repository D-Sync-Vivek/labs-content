BADGE.create({
  title: 'MARK MAKER', class: 12, subject: 'Chemistry', chapter: 1, topic: 2, backLines: ['Expressing', 'Concentration'],
  formula: 'M = n ÷ V', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a volumetric flask filled to its mark */
    const q = [[c - 28, y - 175], [c - 28, y - 30]]; for (let i = 0; i <= 24; i++) { const a = -1.98 - i / 24 * 5.46; q.push([c + 108 * Math.cos(a + .35), y + 62 + 104 * Math.sin(a + .35)]); } q.push([c + 28, y - 30], [c + 28, y - 175]); H.line(q, p.line, 11);
    H.line([[c - 46, y - 105], [c + 46, y - 105]], p.pos, 12); for (const [a, b, s] of [[-50, 50, 1], [0, 90, -1], [52, 45, 1], [0, 20, -1]]) H.sphere(c + a, y + b, 20, s);
  }
});
