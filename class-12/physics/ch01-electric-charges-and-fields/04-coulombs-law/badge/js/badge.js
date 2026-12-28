/* Emblem: two like charges pushing each other apart, with the distance between them. */
BADGE.create({
  title: "FORCE FINDER", class: 12, subject: 'Physics', chapter: 1, topic: 4, backLines: ["Coulomb’s","Law"],
  formula: "F = kq₁q₂/r²", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 70;
    H.sphere(c - 95, y, 50, 1); H.sphere(c + 95, y, 50, 1); H.arrow(c - 150, y, c - 255, y, p.line, 15); H.arrow(c + 150, y, c + 255, y, p.line, 15);
    H.line([[c - 95, y + 80], [c + 95, y + 80]], p.white, 7); H.line([[c - 95, y + 62], [c - 95, y + 98]], p.white, 7); H.line([[c + 95, y + 62], [c + 95, y + 98]], p.white, 7); H.text('r', c, y + 118, 56, p.white, true);
  }
});
