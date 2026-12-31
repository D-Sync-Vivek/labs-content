BADGE.create({
  title: 'RATE EQUATIONS', class: 12, subject: 'Chemistry', chapter: 3, topic: 5, backLines: ['Integrated', 'Rate Equations'],
  formula: '[R] = [R]₀e⁻ᵏᵗ', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* one straight fall and one curve on the same axes */
    H.line([[c - 150, y - 145], [c - 150, y + 135], [c + 155, y + 135]], p.line, 11); H.line([[c - 146, y - 112], [c + 62, y + 130]], p.neg, 11); const q = []; for (let i = 0; i <= 28; i++) q.push([c - 146 + i * 10.4, y - 112 + 228 * (1 - Math.exp(-i * .1))]); H.line(q, p.pos, 12); for (const i of [5, 12, 20]) H.sphere(q[i][0], q[i][1], 16, 1);
  }
});
