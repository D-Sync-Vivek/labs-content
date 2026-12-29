BADGE.create({
  title: 'PARTICLE DETECTIVE', class: 12, subject: 'Chemistry', chapter: 1, topic: 7, backLines: ['van ’t Hoff', 'Factor'],
  formula: 'i = found ÷ due', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* one unit splitting into ions, and two joining into one */
    H.sphere(c - 125, y - 75, 26, 1); H.sphere(c - 84, y - 75, 26, -1); H.arrow(c - 45, y - 75, c + 35, y - 75, p.line, 11); H.sphere(c + 78, y - 105, 26, 1); H.sphere(c + 135, y - 48, 26, -1);
    H.sphere(c - 135, y + 45, 26, 1); H.sphere(c - 82, y + 95, 26, 1); H.arrow(c - 45, y + 70, c + 35, y + 70, p.line, 11); H.sphere(c + 82, y + 70, 26, 1); H.sphere(c + 128, y + 70, 26, 1);
  }
});
