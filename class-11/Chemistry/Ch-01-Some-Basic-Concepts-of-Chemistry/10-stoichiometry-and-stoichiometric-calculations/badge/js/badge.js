BADGE.create({
  title: 'REACTION PLANNER', class: 11, subject: 'Chemistry', chapter: 1, topic: 10, backLines: ['Stoichiometric', 'Calculations'],
  formula: 'Mg → H₂', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c, c - 190], [c, c + 70]], p.line, 14); H.line([[c - 90, c + 74], [c + 90, c + 74]], p.line, 16); H.line([[c - 160, c - 140], [c + 160, c - 140]], p.line, 14); for (const s of [-1, 1]) { H.line([[c + s * 160, c - 140], [c + s * 160 - 52, c - 30], [c + s * 160 + 52, c - 30], [c + s * 160, c - 140]], p.neg, 7); H.sphere(c + s * 160 - 22, c - 54, 22, s); H.sphere(c + s * 160 + 22, c - 54, 22, -s); }
  }
});
