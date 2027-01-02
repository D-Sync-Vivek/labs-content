/* Emblem: towers of oxidation states, highest in the middle. */
BADGE.create({
  title: "PROPERTY DETECTIVE", class: 12, subject: 'Chemistry', chapter: 4, topic: 3, backLines: ["General Properties of", "Transition Elements"],
  formula: "\u03bc = \u221an(n+2)", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, s = 44, x0 = c - 4.5 * s, y0 = c + 125, top = [3, 4, 5, 6, 7, 6, 4, 4, 2, 2];
    top.forEach((t, i) => { for (let q = 1; q <= t; q++) H.line([[x0 + (i - .3) * s, y0 - (q - 1) * 36], [x0 + (i + .3) * s, y0 - (q - 1) * 36]], q > 5 ? p.pos : q > 3 ? p.line : p.neg, 26); });
    H.line([[x0 - .6 * s, y0 + 32], [x0 + 9.6 * s, y0 + 32]], p.line, 8);
  }
});
