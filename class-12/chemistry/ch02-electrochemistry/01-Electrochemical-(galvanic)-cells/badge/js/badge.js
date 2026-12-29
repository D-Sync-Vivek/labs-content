BADGE.create({
  title: 'GALVANIC CELL', class: 12, subject: 'Chemistry', chapter: 2, topic: 1, backLines: ['Electrochemical', '(Galvanic) Cells'],
  formula: 'E = 1.10 V', particles: 'mixed',
  emblem(ctx, p, H) {
    /* two beakers with strips, a salt bridge and a wire */
    const c = H.C, y = c - 60;
    for (const s of [-1, 1]) { H.line([[c + s * 165, y], [c + s * 165, y + 130], [c + s * 35, y + 130], [c + s * 35, y]], p.line, 11); H.line([[c + s * 128, y - 60], [c + s * 128, y + 95]], s < 0 ? p.neg : p.pos, 22); }
    H.line([[c - 72, y + 85], [c - 72, y - 30], [c + 72, y - 30], [c + 72, y + 85]], p.line, 9, [16, 12]);
    H.line([[c - 128, y - 60], [c - 128, y - 130], [c + 128, y - 130], [c + 128, y - 60]], p.line, 9); H.sphere(c - 55, y - 130, 20, -1); H.arrow(c - 15, y - 130, c + 70, y - 130, p.line, 11);
  }
});
