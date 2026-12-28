BADGE.create({
  title: 'ORBIT PILOT', class: 11, subject: 'Chemistry', chapter: 2, topic: 6, backLines: ['Bohr Model of', 'Hydrogen'],
  formula: 'Eₙ = −13.6/n² eV', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const ring = R => { const a = []; for (let i = 0; i <= 72; i++) a.push([c + R * Math.cos(i / 36 * Math.PI), c - 80 + R * Math.sin(i / 36 * Math.PI)]); H.line(a, p.line, 9); }; ring(68); ring(116); ring(164); H.sphere(c, c - 80, 34, 1); H.sphere(c + 116, c - 196, 30, -1); H.line([[c + 96, c - 172], [c + 56, c - 134]], p.blue, 10);
  }
});
