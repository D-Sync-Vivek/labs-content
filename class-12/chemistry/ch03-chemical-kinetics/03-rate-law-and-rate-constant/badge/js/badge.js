BADGE.create({
  title: 'RATE LAW', class: 12, subject: 'Chemistry', chapter: 3, topic: 3, backLines: ['Rate Law and', 'Rate Constant'],
  formula: 'r = k [A]ˣ [B]ʸ', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* one, two and four: bars that show a power of two, with a curve through them */
    H.line([[c - 150, y - 145], [c - 150, y + 135], [c + 155, y + 135]], p.line, 11);
    H.line([[c - 95, y + 122], [c - 95, y + 82]], p.pos, 44); H.line([[c - 8, y + 122], [c - 8, y + 22]], p.pos, 44); H.line([[c + 80, y + 122], [c + 80, y - 98]], p.pos, 44);
    const q = []; for (let i = 0; i <= 24; i++) { const u = i / 24; q.push([c - 145 + 265 * u, y + 108 - 236 * u * u]); } H.line(q, p.neg, 9); H.sphere(c - 95, y + 62, 13, -1); H.sphere(c - 8, y - 2, 13, -1); H.sphere(c + 80, y - 118, 13, -1);
  }
});
