/* Emblem: three cells stacked in series with a current arrow. */
BADGE.create({
  title: "CELL STACKER", class: 12, subject: 'Physics', chapter: 3, topic: 7, backLines: ["Cells in Series","and Parallel"],
  formula: "ε = ε₁ + ε₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20; H.line([[c - 238, y], [c + 238, y]], p.line, 13);
    const bar = (x, w, h, k) => { for (let e = -h; e <= h; e += 6) H.line([[x, y + e], [x + w, y + e]], k, 12); };
    for (const d of [-150, 0, 150]) { bar(c + d - 56, 66, 42, p.neg); bar(c + d + 24, 26, 42, p.pos); bar(c + d + 64, 2, 14, p.white); H.sphere(c + d - 24, y, 24, -1); H.sphere(c + d + 37, y, 17, 1); }
    H.arrow(c - 170, y - 112, c + 170, y - 112, p.white, 18);
  }
});
