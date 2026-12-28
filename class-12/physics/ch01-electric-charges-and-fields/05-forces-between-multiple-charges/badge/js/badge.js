/* Emblem: two force arrows and their total along the diagonal. */
BADGE.create({
  title: "VECTOR MASTER", class: 12, subject: 'Physics', chapter: 1, topic: 5, backLines: ["Forces Between","Multiple Charges"],
  formula: "F = F₁ + F₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 105, y = c + 55;
    H.line([[c + 95, y], [c + 185, y - 175]], p.white, 6, [16, 14]); H.line([[x + 90, y - 175], [c + 185, y - 175]], p.white, 6, [16, 14]);
    H.arrow(x, y, c + 95, y, p.pos, 15); H.arrow(x, y, x + 90, y - 175, p.neg, 15); H.arrow(x, y, c + 185, y - 175, p.line, 19); H.sphere(x, y, 34, 0);
  }
});
