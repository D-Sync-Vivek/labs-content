BADGE.create({
  title: 'ATOM BUILDER', class: 11, subject: 'Chemistry', chapter: 2, topic: 13, backLines: ['Electronic', 'Configuration'],
  formula: '[Ar] 3d⁵ 4s¹', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    [[2, 1], [8, 2], [8, 3]].forEach(([n, k]) => { const R = 52 + k * 45, P = []; for (let i = 0; i <= 60; i++) P.push([c + R * Math.cos(i / 30 * Math.PI), c - 76 + R * Math.sin(i / 30 * Math.PI)]); H.line(P, p.line, 5); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k * .3; H.sphere(c + R * Math.cos(a), c - 76 + R * Math.sin(a), 13, -1); } }); H.sphere(c, c - 76, 34, 1);
  }
});
