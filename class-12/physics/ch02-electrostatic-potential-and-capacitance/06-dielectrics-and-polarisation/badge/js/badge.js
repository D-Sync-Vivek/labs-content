/* Emblem: molecules lined up between two charged plates. */
BADGE.create({
  title: "DIPOLE DRILL", class: 12, subject: 'Physics', chapter: 2, topic: 6, backLines: ["Dielectrics and","Polarisation"],
  formula: "E = E₀/K", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45; H.line([[c - 200, y - 140], [c - 200, y + 140]], p.pos, 20); H.line([[c + 200, y - 140], [c + 200, y + 140]], p.neg, 20);
    for (const d of [-95, 0, 95]) for (const x of [-105, 0, 105]) { H.line([[c + x - 24, y + d], [c + x + 24, y + d]], p.line, 30); H.sphere(c + x - 25, y + d, 22, -1); H.sphere(c + x + 25, y + d, 22, 1); }
  }
});
