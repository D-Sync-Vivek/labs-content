BADGE.create({
  title: 'HALF-LIFE', class: 12, subject: 'Chemistry', chapter: 3, topic: 6, backLines: ['Half-life of', 'a Reaction'],
  formula: 't½ = 0.693 ÷ k', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* bars that halve each time, with the curve over them */
    H.line([[c - 155, y - 140], [c - 155, y + 135], [c + 160, y + 135]], p.line, 11);
    [240, 120, 60, 30].forEach((h, i) => { ctx.fillStyle = i % 2 ? p.neg : p.pos; ctx.fillRect(c - 138 + i * 74, y + 128 - h, 50, h); });
    const q = []; for (let i = 0; i <= 40; i++) q.push([c - 113 + i * 6.4, y + 128 - 240 * Math.pow(.5, i * 6.4 / 74)]); H.line(q, p.line, 10);
  }
});
