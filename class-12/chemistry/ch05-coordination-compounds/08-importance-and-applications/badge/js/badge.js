/* Emblem: iron in its ring with one oxygen on the free seat. */
BADGE.create({
  title: "COMPLEX EXPERT", class: 12, subject: 'Chemistry', chapter: 5, topic: 8, backLines: ["Importance and", "Applications"],
  formula: "[Au(CN)₂]⁻", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 34, L = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * Math.PI; L.push([c + 168 * Math.cos(a), y + 62 * Math.sin(a)]); } H.line(L, p.pos, 16);
    const N = [[c - 92, y - 26], [c + 92, y - 26], [c - 92, y + 30], [c + 92, y + 30]]; for (const q of N) H.line([[c, y], q], p.line, 10); H.line([[c, y], [c, y - 100]], p.line, 11); H.line([[c, y - 100], [c + 40, y - 158]], p.line, 11); for (const q of N) H.sphere(q[0], q[1], 23, -1); H.sphere(c, y, 38, 1); H.sphere(c, y - 104, 27, -1); H.sphere(c + 42, y - 160, 27, -1);
  }
});
