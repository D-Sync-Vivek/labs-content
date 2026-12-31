/* Emblem: a loop seen from above between two poles, with the two forces that twist it. */
BADGE.create({
  title: "MOTOR MAKER", class: 12, subject: 'Physics', chapter: 4, topic: 8, backLines: ["Torque on a", "Current Loop"],
  formula: "τ = m B sin θ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 40, dx = 96, dy = 96; H.line([[c - 205, y - 110], [c - 205, y + 110]], p.pos, 34); H.line([[c + 205, y - 110], [c + 205, y + 110]], p.neg, 34);
    for (const k of [-46, 0, 46]) H.line([[c - 160, y + k], [c + 160, y + k]], p.neg, 5); H.line([[c - dx, y + dy], [c + dx, y - dy]], p.line, 18); H.arrow(c + dx, y - dy, c + dx, y + 40, p.pos, 15); H.arrow(c - dx, y + dy, c - dx, y - 40, p.pos, 15); H.sphere(c + dx, y - dy, 24, 1); H.sphere(c - dx, y + dy, 24, -1);
  }
});
