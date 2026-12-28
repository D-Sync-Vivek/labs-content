/* Emblem: field lines stopping at a metal cage with calm inside. */
BADGE.create({
  title: "METAL SHIELD", class: 12, subject: 'Physics', chapter: 2, topic: 5, backLines: ["Electrostatics of","Conductors"],
  formula: "V = constant", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45; for (const d of [-120, -45, 45, 120]) { H.arrow(c - 215, y + d, c - 108, y + d, p.neg, 10); H.arrow(c + 108, y + d, c + 215, y + d, p.neg, 10); }
    H.line([[c - 100, y - 145], [c + 100, y - 145], [c + 100, y + 145], [c - 100, y + 145], [c - 100, y - 145]], p.line, 15); for (const d of [-90, 0, 90]) { H.sphere(c - 100, y + d, 19, -1); H.sphere(c + 100, y + d, 19, 1); } H.line([[c - 38, y + 5], [c - 8, y + 38], [c + 45, y - 32]], p.white, 16);
  }
});
