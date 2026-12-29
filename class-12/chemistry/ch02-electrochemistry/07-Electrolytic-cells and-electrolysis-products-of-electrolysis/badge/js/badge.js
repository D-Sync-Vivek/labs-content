BADGE.create({
  title: 'ELECTROLYSIS', class: 12, subject: 'Chemistry', chapter: 2, topic: 7, backLines: ['Electrolytic Cells', 'and Electrolysis'],
  formula: 'm = ItM ÷ nF', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a battery driving two rods in a beaker */
    H.line([[c - 150, y - 20], [c - 150, y + 140], [c + 150, y + 140], [c + 150, y - 20]], p.line, 11); H.line([[c - 80, y - 60], [c - 80, y + 95]], p.neg, 20); H.line([[c + 80, y - 60], [c + 80, y + 95]], p.pos, 20); H.line([[c - 80, y - 60], [c - 80, y - 130], [c - 18, y - 130]], p.line, 9); H.line([[c + 80, y - 60], [c + 80, y - 130], [c + 18, y - 130]], p.line, 9); H.line([[c - 18, y - 152], [c - 18, y - 108]], p.line, 14); H.line([[c + 18, y - 172], [c + 18, y - 88]], p.line, 8);
    for (const [a, b, s] of [[-118, 60, -1], [-114, 10, -1], [118, 40, 1], [112, 90, 1]]) H.sphere(c + a, y + b, 14, s); H.sphere(c, y + 50, 22, 1);
  }
});
