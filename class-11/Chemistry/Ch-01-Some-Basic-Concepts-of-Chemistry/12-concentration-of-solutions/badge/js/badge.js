BADGE.create({
  title: 'SOLUTION MAKER', class: 11, subject: 'Chemistry', chapter: 1, topic: 12, backLines: ['Concentration', 'of Solutions'],
  formula: 'M = n ÷ V', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const q = []; for (let i = 0; i <= 40; i++) { const a = -1.35 + i / 40 * 5.841; q.push([c + 110 * Math.cos(a), c - 25 + 100 * Math.sin(a)]); } q.unshift([c + 24, c - 200]); q.push([c - 24, c - 200]); H.line(q, p.line, 13); H.line([[c - 40, c - 165], [c + 40, c - 165]], p.neg, 8); for (const [x, y, s] of [[-50, 0, 1], [0, 30, -1], [48, -6, 1], [-6, -40, 1]]) H.sphere(c + x, c + y, 21, s);
  }
});
