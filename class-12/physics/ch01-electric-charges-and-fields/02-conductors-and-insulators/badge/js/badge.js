/* Emblem: an open road for charge in metal, and a blocked one in plastic. */
BADGE.create({
  title: "CHARGE ROAD", class: 12, subject: 'Physics', chapter: 1, topic: 2, backLines: ["Conductors and","Insulators"],
  formula: "V = Q/C", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 190, c - 130], [c + 190, c - 130]], p.line, 74); for (const x of [-140, -30, 80]) H.sphere(c + x, c - 130, 24, -1); H.arrow(c + 115, c - 130, c + 185, c - 130, p.enamel, 10);
    H.line([[c - 190, c + 15], [c + 190, c + 15]], p.white, 74); for (const x of [-150, -100, -50]) H.sphere(c + x, c + 15, 24, -1); H.line([[c + 60, c - 10], [c + 110, c + 40]], p.pos, 14); H.line([[c + 110, c - 10], [c + 60, c + 40]], p.pos, 14);
  }
});
