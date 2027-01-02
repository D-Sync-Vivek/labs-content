/* Emblem: a voltage wave and a current wave that comes a quarter later. */
BADGE.create({
  title: "WAVE RIDER", class: 12, subject: 'Physics', chapter: 7, topic: 1, backLines: ["AC through", "R, L and C"],
  formula: "XL = 2πfL", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, W = d => { const L = []; for (let i = 0; i <= 80; i++) { const u = i / 80; L.push([c - 210 + 420 * u, y - 92 * Math.sin(u * 3 * Math.PI - d)]); } return L; };
    H.line([[c - 222, y], [c + 222, y]], p.line, 5); H.line(W(0), p.neg, 15); H.line(W(Math.PI / 2), p.pos, 11);
  }
});
