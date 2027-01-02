/* Emblem: a small periodic table with a golden d-block and a green f-block. */
BADGE.create({
  title: "TABLE EXPLORER", class: 12, subject: 'Chemistry', chapter: 4, topic: 1, backLines: ["d- and f-Block in the", "Periodic Table"],
  formula: "(n-1)d  and  (n-2)f", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, s = 25, x0 = c - 9 * s, y0 = c - 150, cell = (x, y, col) => H.line([[x0 + (x + .2) * s, y0 + (y + .5) * s], [x0 + (x + .8) * s, y0 + (y + .5) * s]], col, 17);
    for (let r = 0; r < 7; r++) for (let g = 0; g < 18; g++) { if (r === 0 && g > 0 && g < 17) continue; if (r > 0 && r < 3 && g > 1 && g < 12) continue; cell(g, r, r > 2 && g > 1 && g < 12 ? p.line : p.neg); }
    for (let r = 0; r < 2; r++) for (let g = 0; g < 14; g++) cell(g + 3, r + 7.5, p.pos);
  }
});
