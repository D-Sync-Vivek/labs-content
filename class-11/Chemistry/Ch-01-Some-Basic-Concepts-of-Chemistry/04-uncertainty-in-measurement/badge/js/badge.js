BADGE.create({
  title: 'SHARP READER', class: 11, subject: 'Chemistry', chapter: 1, topic: 4, backLines: ['Uncertainty in', 'Measurement'],
  formula: '6.4 ± 0.1 cm', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (const [r, k] of [[170, 8], [115, 8], [60, 8]]) { const q = []; for (let i = 0; i <= 48; i++) q.push([c + r * Math.cos(i / 48 * 6.2832), c - 50 + r * Math.sin(i / 48 * 6.2832)]); H.line(q, p.line, k); } for (const [x, y] of [[-14, -60], [16, -44], [-2, -30]]) H.sphere(c + x, c + y, 16, 1);
  }
});
