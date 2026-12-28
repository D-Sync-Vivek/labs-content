BADGE.create({
  title: 'MASS FINDER', class: 11, subject: 'Chemistry', chapter: 1, topic: 7, backLines: ['Atomic and', 'Molecular Masses'],
  formula: 'Cl = 35.45 u', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (const r of [110, 165]) { const q = []; for (let i = 0; i <= 32; i++) q.push([c - r * Math.cos(i / 32 * 3.1416), c + 40 - r * Math.sin(i / 32 * 3.1416)]); H.line(q, r === 110 ? p.neg : p.line, 11); } H.sphere(c - 138, c + 40, 34, 1); H.sphere(c + 110, c + 40, 26, -1); H.sphere(c + 172, c + 40, 30, 1);
  }
});
