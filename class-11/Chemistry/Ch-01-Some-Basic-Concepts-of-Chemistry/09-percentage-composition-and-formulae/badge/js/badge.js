BADGE.create({
  title: 'FORMULA DETECTIVE', class: 11, subject: 'Chemistry', chapter: 1, topic: 9, backLines: ['Composition', 'and Formulae'],
  formula: 'n × CH₂O', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const q = []; for (let i = 0; i <= 40; i++) q.push([c - 25 + 125 * Math.cos(i / 40 * 6.2832), c - 80 + 125 * Math.sin(i / 40 * 6.2832)]); H.line(q, p.line, 15); H.line([[c + 64, c + 10], [c + 165, c + 110]], p.line, 24); H.sphere(c - 25, c - 104, 40, 1); H.sphere(c - 72, c - 50, 28, -1); H.sphere(c + 22, c - 50, 28, -1);
  }
});
