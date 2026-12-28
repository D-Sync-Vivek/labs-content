BADGE.create({
  title: 'LINE BENDER', class: 12, subject: 'Chemistry', chapter: 1, topic: 5, backLines: ['Ideal and', 'Non-ideal Solutions'],
  formula: 'A–B = A–A ?', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a straight line with one curve above it and one below */
    H.line([[c - 150, y - 150], [c - 150, y + 140], [c + 160, y + 140]], p.line, 11); H.line([[c - 150, y + 30], [c + 150, y - 40]], p.line, 6, [18, 12]); const a = [], b = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = c - 150 + 300 * t, l = y + 30 - 70 * t, d = 4 * t * (1 - t); a.push([x, l - 85 * d]); b.push([x, l + 75 * d]); } H.line(a, p.pos, 12); H.line(b, p.neg, 12);
  }
});
