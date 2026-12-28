BADGE.create({
  title: 'WAVE MASTER', class: 11, subject: 'Chemistry', chapter: 2, topic: 4, backLines: ['Electromagnetic', 'Waves'],
  formula: 'c = νλ', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const w = []; for (let i = 0; i <= 80; i++) w.push([c - 240 + i * 6, c - 60 - 95 * Math.sin(i / 80 * 4 * Math.PI)]); H.line(w, p.line, 15); H.line([[c - 240, c - 60], [c + 240, c - 60]], p.line, 5); H.sphere(c - 180, c - 155, 26, 1); H.sphere(c + 60, c - 155, 26, 1);
  }
});
