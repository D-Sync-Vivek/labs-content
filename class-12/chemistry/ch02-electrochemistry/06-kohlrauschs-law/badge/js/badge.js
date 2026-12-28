BADGE.create({
  title: 'KOHLRAUSCH LAW', class: 12, subject: 'Chemistry', chapter: 2, topic: 6, backLines: ['Kohlrausch’s', 'Law'],
  formula: 'Λ° = λ₊ + λ₋', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a line extended back to zero, and two ions running apart */
    H.line([[c - 150, y - 150], [c - 150, y + 50], [c + 160, y + 50]], p.line, 11); H.line([[c - 60, y - 75], [c + 140, y + 10]], p.pos, 12); H.line([[c - 145, y - 111], [c - 70, y - 79]], p.pos, 7, [14, 11]); H.sphere(c - 148, y - 112, 19, 1);
    H.sphere(c - 40, y + 108, 24, 1); H.arrow(c - 75, y + 108, c - 145, y + 108, p.line, 10); H.sphere(c + 40, y + 108, 24, -1); H.arrow(c + 75, y + 108, c + 145, y + 108, p.line, 10);
  }
});
