/* Emblem: a charged oil drop held still between two plates, its weight balanced by the electric force. */
BADGE.create({
  title: 'CHARGE COUNTER', class: 12, subject: 'Physics', chapter: 1, topic: 1, backLines: ['Electric Charge', 'and Its Properties'],
  formula: 'q = ne', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55;
    H.line([[c - 170, y - 150], [c + 170, y - 150]], p.line, 20); H.line([[c - 170, y + 150], [c + 170, y + 150]], p.line, 20);
    for (const x of [-130, 130]) { H.sphere(c + x, y - 100, 25, 1); H.sphere(c + x, y + 100, 25, -1); }
    H.arrow(c, y - 48, c, y - 128, p.pos, 13); H.arrow(c, y + 48, c, y + 128, p.white, 13); H.sphere(c, y, 50, -1);
  }
});
