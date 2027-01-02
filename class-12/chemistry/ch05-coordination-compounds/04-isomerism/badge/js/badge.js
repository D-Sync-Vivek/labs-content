/* Emblem: a complex and its mirror image. */
BADGE.create({
  title: "ISOMER DETECTIVE", class: 12, subject: 'Chemistry', chapter: 5, topic: 4, backLines: ["Isomers of", "Complexes"],
  formula: "cis  and  trans", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20; H.line([[c, y - 150], [c, y + 130]], p.line, 6);
    for (const s of [-1, 1]) { const x = c + s * 100, S = [[x, y - 78, 1], [x + s * 68, y + 6, 1], [x, y + 88, -1], [x - s * 68, y + 6, -1]]; for (const q of S) H.line([[x, y + 6], [q[0], q[1]]], p.line, 11); for (const q of S) H.sphere(q[0], q[1], 24, q[2]); H.sphere(x, y + 6, 32, 1); }
  }
});
