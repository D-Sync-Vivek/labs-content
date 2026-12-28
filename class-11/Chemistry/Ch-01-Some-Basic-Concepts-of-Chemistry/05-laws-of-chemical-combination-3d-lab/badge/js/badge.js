BADGE.create({
  title: "LAW FINDER", class: 11, subject: 'Chemistry', chapter: 1, topic: 5, backLines: ["Laws of Chemical","Combination"],
  formula: "A + B → AB", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 150, c - 92], [c + 150, c - 92]], p.line, 15); H.line([[c, c - 120], [c, c + 100]], p.line, 17); H.line([[c - 62, c + 104], [c + 62, c + 104]], p.line, 17); for (const s of [-1, 1]) { H.line([[c + s * 145, c - 92], [c + s * 190, c + 22]], p.line, 6); H.line([[c + s * 145, c - 92], [c + s * 72, c + 22]], p.line, 6); H.line([[c + s * 66, c + 26], [c + s * 196, c + 26]], p.line, 13); } H.sphere(c - 131, c - 8, 31, 1); H.sphere(c + 106, c - 2, 25, -1); H.sphere(c + 157, c - 2, 25, -1);
  }
});
