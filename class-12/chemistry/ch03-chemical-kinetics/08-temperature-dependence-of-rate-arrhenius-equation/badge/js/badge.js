BADGE.create({
  title: 'ARRHENIUS', class: 12, subject: 'Chemistry', chapter: 3, topic: 8, backLines: ['Temperature', 'and Rate'],
  formula: 'k = A e^(−Ea/RT)', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a high energy hill, a lower one, and a thermometer */
    H.line([[c - 160, y - 145], [c - 160, y + 130], [c + 95, y + 130]], p.line, 11);
    const hill = h => { const q = []; for (let i = 0; i <= 40; i++) { const x = i / 40, e = x < .5 ? h * Math.pow(Math.sin(x * Math.PI), 2) : 28 + (h - 28) * Math.pow(Math.sin(x * Math.PI), 2); q.push([c - 145 + x * 225, y + 92 - e]); } return q; };
    H.line(hill(205), p.neg, 12); H.line(hill(95), p.pos, 9, [16, 11]);
    H.line([[c + 140, y - 125], [c + 140, y + 85]], p.line, 34); H.line([[c + 140, y - 20], [c + 140, y + 90]], p.neg, 14); H.sphere(c + 140, y + 100, 31, 1);
  }
});
