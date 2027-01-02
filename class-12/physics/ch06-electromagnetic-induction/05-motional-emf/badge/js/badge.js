/* Emblem: a rod that slides along two rails through a field towards the viewer. */
BADGE.create({
  title: "RAIL RIDER", class: 12, subject: 'Physics', chapter: 6, topic: 5, backLines: ["Motional emf"],
  formula: "ε = B l v", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30; for (const s of [-1, 1]) H.line([[c - 215, y + s * 98], [c + 205, y + s * 98]], p.line, 13); H.line([[c - 215, y - 98], [c - 215, y + 98]], p.line, 13);
    for (const x of [-140, -62, 112, 186]) for (const s of [-44, 44]) H.sphere(c + x, y + s, 10, -1);
    H.line([[c + 24, y - 122], [c + 24, y + 122]], p.pos, 26); H.arrow(c + 48, y, c + 168, y, p.pos, 15);
  }
});
