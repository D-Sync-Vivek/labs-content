/* Emblem: a concave mirror turns light from its focus into a straight beam. */
BADGE.create({
  title: "MIRROR CHOOSER", class: 8, subject: 'Physics', chapter: 10, topic: 4, backLines: ["Uses of Mirrors"],
  formula: "Right shape, right job", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55, vx = c - 185, f = 105, at = h => vx + h * h / (4 * f), pts = []; for (let h = -200; h <= 200; h += 10) pts.push([at(h), y + h]);
    for (const h of [-150, -80, 80, 150]) { H.line([[vx + f, y], [at(h), y + h]], p.line, 9); H.arrow(at(h), y + h, c + 205, y + h, p.line, 11); }
    H.line(pts, p.white, 24); H.sphere(vx + f, y, 26, 0);
  }
});
