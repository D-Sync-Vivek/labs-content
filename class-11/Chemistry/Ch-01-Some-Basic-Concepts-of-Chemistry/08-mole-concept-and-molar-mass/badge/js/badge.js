BADGE.create({
  title: 'MOLE MASTER', class: 11, subject: 'Chemistry', chapter: 1, topic: 8, backLines: ['Mole Concept', 'and Molar Mass'],
  formula: 'n = m ÷ M', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) H.sphere(c - r * 44 + k * 88, c - 185 + r * 72, 42, (r + k) % 2 ? 1 : -1);
  }
});
