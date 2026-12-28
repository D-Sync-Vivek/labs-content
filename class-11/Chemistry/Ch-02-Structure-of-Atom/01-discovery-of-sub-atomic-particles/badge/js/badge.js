BADGE.create({
  title: 'PARTICLE HUNTER', class: 11, subject: 'Chemistry', chapter: 2, topic: 1, backLines: ['Sub-atomic', 'Particles'],
  formula: 'e⁻ · p⁺ · n', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 170, c - 215], [c + 10, c - 215]], p.pos, 18); H.line([[c - 170, c - 75], [c + 10, c - 75]], p.neg, 18); const q = [[c - 270, c - 145], [c - 170, c - 145]]; for (let i = 1; i <= 20; i++) q.push([c - 170 + i * 9, c - 145 - i * i * .1]); q.push([c + 170, c - 256]); H.line(q, p.line, 13); H.sphere(c - 130, c + 40, 34, -1); H.sphere(c, c + 40, 62, 1); H.sphere(c + 140, c + 40, 62, 0);
  }
});
