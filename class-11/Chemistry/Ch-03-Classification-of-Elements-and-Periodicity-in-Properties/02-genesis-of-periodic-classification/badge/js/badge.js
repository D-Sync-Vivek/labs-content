BADGE.create({
  title: 'TABLE PIONEER', class: 11, subject: 'Chemistry', chapter: 3, topic: 2, backLines: ['Genesis of', 'the Table'],
  formula: '(7 + 39) ÷ 2 = 23', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 170, c - 128], [c + 170, c - 128]], p.line, 12); H.line([[c, c - 128], [c, c - 18]], p.line, 12); H.line([[c - 60, c - 14], [c + 60, c - 14]], p.line, 12); for (const e of [-1, 1]) { H.line([[c + e * 160, c - 128], [c + e * 205, c - 58], [c + e * 115, c - 58], [c + e * 160, c - 128]], p.line, 6); H.sphere(c + e * 136, c - 80, 18, e); H.sphere(c + e * 184, c - 80, 18, e); }
  }
});
