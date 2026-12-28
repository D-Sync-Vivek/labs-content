BADGE.create({
  title: 'PHOTON CATCHER', class: 11, subject: 'Chemistry', chapter: 2, topic: 5, backLines: ['Photoelectric', 'Effect'],
  formula: 'hν = W₀ + ½mv²', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const w = []; for (let i = 0; i <= 60; i++) { const t = i / 60, s = 22 * Math.sin(t * 8 * Math.PI) * Math.min(1, t * 8, (1 - t) * 8); w.push([c - 220 + 190 * t + s * .6, c - 210 + 170 * t - s * .6]); } H.line(w, p.red, 13); H.line([[c - 170, c + 6], [c + 170, c + 6]], p.line, 26); H.line([[c + 10, c - 46], [c + 130, c - 160]], p.blue, 11); H.sphere(c + 152, c - 182, 32, -1); H.sphere(c - 90, c + 50, 18, -1); H.sphere(c + 10, c + 50, 18, -1); H.sphere(c + 110, c + 50, 18, -1);
  }
});
