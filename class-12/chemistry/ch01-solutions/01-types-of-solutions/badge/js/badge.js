BADGE.create({
  title: 'SOLUTION SPOTTER', class: 12, subject: 'Chemistry', chapter: 1, topic: 1, backLines: ['Types of', 'Solutions'],
  formula: 'solute + solvent', particles: 'mixed',
  emblem(ctx, p, H) {
    /* a 3 by 3 grid of particles, one for each kind of solution, crossed by a light beam */
    const c = H.C, y0 = c - 60;
    H.line([[c - 185, y0 - 150], [c + 185, y0 - 150], [c + 185, y0 + 150], [c - 185, y0 + 150], [c - 185, y0 - 150]], p.line, 10);
    for (const x of [-62, 62]) H.line([[c + x, y0 - 150], [c + x, y0 + 150]], p.line, 5);
    for (const y of [-50, 50]) H.line([[c - 185, y0 + y], [c + 185, y0 + y]], p.line, 5);
    [-123, 0, 123].forEach((x, i) => [-100, 0, 100].forEach((y, j) => H.sphere(c + x, y0 + y, 30, i === j ? 1 : -1)));
  }
});
