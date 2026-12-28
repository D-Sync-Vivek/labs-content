BADGE.create({
  title: 'BLOCK EXPERT', class: 11, subject: 'Chemistry', chapter: 3, topic: 5, backLines: ['s, p, d and f', 'Blocks'],
  formula: 's² p⁶ d¹⁰ f¹⁴', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const box = (x, y, w, h, col) => H.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], col, 11); box(c - 185, c - 172, 52, 118, p.red || p.line); box(c - 118, c - 126, 128, 72, p.line); box(c + 26, c - 172, 150, 118, p.blue); box(c - 90, c - 36, 190, 36, p.line); H.sphere(c - 159, c - 112, 13, 1); H.sphere(c - 54, c - 90, 13, -1); H.sphere(c + 100, c - 112, 13, 1);
  }
});
