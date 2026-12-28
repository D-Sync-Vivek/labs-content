BADGE.create({
  title: 'MATTER DETECTIVE', class: 11, subject: 'Chemistry', chapter: 1, topic: 2, backLines: ['Nature', 'of Matter'],
  formula: 'solid · liquid · gas', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) H.sphere(c - 190 + k * 40, c - 20 - r * 40, 19, -1); for (const [x, y] of [[-32, -18], [12, -26], [-12, -62], [34, -66]]) H.sphere(c + x, c + y, 19, -1); for (const [x, y] of [[100, -20], [180, -60], [118, -150], [196, -170]]) H.sphere(c + x, c + y, 19, 1);
  }
});
