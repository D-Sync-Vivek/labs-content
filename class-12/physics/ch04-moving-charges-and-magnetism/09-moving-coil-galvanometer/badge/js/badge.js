/* Emblem: a meter scale with its needle, and the coil between two curved poles. */
BADGE.create({
  title: "METER MAKER", class: 12, subject: 'Physics', chapter: 4, topic: 9, backLines: ["Moving Coil", "Galvanometer"],
  formula: "φ = NAB I / k", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 40, R = 215, at = (a, r) => [c + r * Math.sin(a), y - r * Math.cos(a)], arc = (a, b, r) => { const L = []; for (let i = 0; i <= 30; i++) L.push(at(a + (b - a) * i / 30, r)); return L; };
    H.line(arc(-.9, .9, R), p.line, 13); for (let i = 0; i <= 6; i++) { const a = -.9 + i * .3; H.line([at(a, R), at(a, R - (i % 3 ? 26 : 44))], p.line, 9); }
    const n = at(.5, R - 34); H.arrow(c, y, n[0], n[1], p.pos, 14); H.line(arc(-2.2, -.95, 88), p.pos, 26); H.line(arc(.95, 2.2, 88), p.neg, 26);
    H.line([[c - 46 * Math.cos(.5), y - 46 * Math.sin(.5)], [c + 46 * Math.cos(.5), y + 46 * Math.sin(.5)]], p.line, 18); H.sphere(c, y, 22, -1);
  }
});
