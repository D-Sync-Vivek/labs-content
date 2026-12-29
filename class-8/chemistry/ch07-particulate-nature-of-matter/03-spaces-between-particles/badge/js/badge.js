/* Emblem: air particles in a closed syringe that come closer when the plunger moves in. */
BADGE.create({
  title: "GAP FINDER", class: 8, subject: 'Chemistry', chapter: 7, topic: 3, backLines: ["Spaces Between","Particles"],
  formula: "Far Apart → Closer", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x0 = c - 215, x1 = c + 130, y0 = c - 125, y1 = c + 75, xp = c + 40;
    H.line([[x1, y0], [x0, y0], [x0, y1], [x1, y1]], p.white, 14); H.line([[xp, y0 + 16], [xp, y1 - 16]], p.pos, 34); H.line([[xp + 14, c - 25], [c + 215, c - 25]], p.white, 20); H.line([[c + 215, c - 85], [c + 215, c + 35]], p.white, 22);
    [[-170, -80], [-95, -95], [-30, -70], [-150, -5], [-75, -20], [-20, 15], [-175, 40], [-100, 45]].forEach(q => H.sphere(c + q[0], c + q[1], 21, 0)); H.arrow(c + 200, c - 165, c + 60, c - 165, p.line, 18);
  }
});
