/* Emblem: a hill at a positive charge and a well at a negative one. */
BADGE.create({
  title: "VOLT MAPPER", class: 12, subject: 'Physics', chapter: 2, topic: 2, backLines: ["Potential of Charges","and Dipoles"],
  formula: "V = kq/r", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40, q = []; for (let i = 0; i <= 60; i++) { const x = -210 + i * 7; q.push([c + x, y - 150 / (1 + ((x + 90) / 42) ** 2) + 150 / (1 + ((x - 90) / 42) ** 2)]); }
    H.line([[c - 215, y], [c + 215, y]], p.white, 5, [16, 13]); H.line(q, p.line, 14); H.sphere(c - 90, y - 60, 32, 1); H.sphere(c + 90, y + 60, 32, -1);
  }
});
