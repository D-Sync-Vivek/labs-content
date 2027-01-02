/* Emblem: a name tag with a small complex. */
BADGE.create({
  title: "NAME ENGINEER", class: 12, subject: 'Chemistry', chapter: 5, topic: 3, backLines: ["Nomenclature of", "Complexes"],
  formula: "hexaamminecobalt(III)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 6, x0 = c - 168, x1 = c + 150, y0 = y - 92, y1 = y + 92; H.line([[x0 + 60, y0], [x1, y0], [x1, y1], [x0 + 60, y1], [x0, y], [x0 + 60, y0]], p.line, 13); H.line([[x0 - 46, y - 46], [x0 + 40, y]], p.neg, 8); H.sphere(x0 + 46, y, 15, -1);
    const m = c + 42, q = [[m, y - 58], [m, y + 58], [m - 62, y], [m + 62, y]]; for (const a of q) H.line([[m, y], a], p.neg, 8); for (const a of q) H.sphere(a[0], a[1], 19, -1); H.sphere(m, y, 29, 1);
  }
});
