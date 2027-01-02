/* Emblem: ten towers of electrons, with the steps at chromium and copper. */
BADGE.create({
  title: "SHELL BUILDER", class: 12, subject: 'Chemistry', chapter: 4, topic: 2, backLines: ["Electronic Configurations", "of the d-Block"],
  formula: "(n-1)d  and  ns", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, s = 40, x0 = c - 4.5 * s, y0 = c + 120, D = [1, 2, 3, 5, 5, 6, 7, 8, 10, 10];
    D.forEach((d, i) => { const x = x0 + i * s; for (let k = 0; k < d; k++) H.line([[x - 12, y0 - k * 26], [x + 12, y0 - k * 26]], d === 5 || d === 10 ? p.line : p.neg, 18); H.line([[x - 12, y0 + 38], [x + (i === 3 || i === 8 ? -4 : 12), y0 + 38]], p.pos, 18); });
  }
});
