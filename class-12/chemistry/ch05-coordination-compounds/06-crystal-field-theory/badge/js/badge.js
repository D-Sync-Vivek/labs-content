/* Emblem: two orbitals up, three down, and the step between them. */
BADGE.create({
  title: "COLOUR DETECTIVE", class: 12, subject: 'Chemistry', chapter: 5, topic: 6, backLines: ["Crystal Field", "Theory"],
  formula: "eg and t₂g", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, yu = c - 108, yl = c + 62; for (const x of [-62, 62]) { H.line([[c + x - 46, yu], [c + x + 46, yu]], p.pos, 15); } for (const x of [-122, 0, 122]) { H.line([[c + x - 46, yl], [c + x + 46, yl]], p.neg, 15); H.sphere(c + x, yl - 32, 22, -1); }
    H.line([[c, yl - 72], [c, yu + 34]], p.line, 10); H.line([[c - 24, yu + 62], [c, yu + 30], [c + 24, yu + 62]], p.line, 10);
  }
});
