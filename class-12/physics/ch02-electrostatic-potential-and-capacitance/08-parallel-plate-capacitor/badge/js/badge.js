/* Emblem: a slab sliding between two charged plates. */
BADGE.create({
  title: "PLATE BUILDER", class: 12, subject: 'Physics', chapter: 2, topic: 8, backLines: ["Parallel Plate","Capacitor"],
  formula: "C = Kε₀A/d", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45; H.line([[c - 165, y - 95], [c + 165, y - 95]], p.pos, 26); H.line([[c - 165, y + 95], [c + 165, y + 95]], p.neg, 26); H.line([[c + 5, y], [c + 145, y]], p.line, 104); H.arrow(c + 235, y, c + 170, y, p.white, 14);
    for (const x of [-130, -45, 40, 125]) { H.sphere(c + x, y - 95, 21, 1); H.sphere(c + x, y + 95, 21, -1); }
  }
});
