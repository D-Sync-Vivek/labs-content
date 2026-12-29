/* Emblem: a block of chalk that breaks into smaller blocks, down to one particle. */
BADGE.create({
  title: "PARTICLE SPOTTER", class: 8, subject: 'Chemistry', chapter: 7, topic: 1, backLines: ["What Matter", "Is Made Of"],
  formula: "Many tiny particles", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) H.sphere(c - 215 + i * 46, y - 69 + j * 46, 21, 0);
    H.arrow(c - 22, y, c + 34, y, p.white, 18);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) H.sphere(c + 72 + i * 46, y - 23 + j * 46, 21, 0);
    H.arrow(c + 146, y, c + 186, y, p.white, 14); H.sphere(c + 222, y, 24, 0);
  }
});
