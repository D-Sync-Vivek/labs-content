BADGE.create({
  title: 'NUCLEUS FINDER', class: 11, subject: 'Chemistry', chapter: 2, topic: 2, backLines: ['Thomson and', 'Rutherford'],
  formula: 'd = 2Ze²/4πε₀E', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.sphere(c, c - 60, 40, 1); for (const [y, k] of [[-190, .16], [-130, .85], [70, .16]]) { const q = []; for (let i = 0; i <= 24; i++) { const x = -260 + i * 21, s = y + 60 < 0 ? -1 : 1; q.push([c + x, c + y + s * k * 150 / (1 + Math.exp(-(x - 10) / 45))]); } H.line(q, p.line, 12); } H.line([[c - 270, c - 60], [c - 90, c - 60]], p.neg, 14); H.line([[c - 235, c - 85], [c - 270, c - 60], [c - 235, c - 35]], p.neg, 14);
  }
});
