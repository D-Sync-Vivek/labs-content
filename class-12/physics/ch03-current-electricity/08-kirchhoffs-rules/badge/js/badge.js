/* Emblem: a circuit with two loops, two batteries and a shared middle branch. */
BADGE.create({
  title: "LOOP WALKER", class: 12, subject: 'Physics', chapter: 3, topic: 8, backLines: ["Kirchhoff's","Rules"],
  formula: "I₁ + I₂ = I₃", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, W = p.line, L = c - 200, R = c + 200, T = y - 105, D = y + 105; H.line([[L, y - 22], [L, T], [R, T], [R, y - 22]], W, 13); H.line([[L, y + 22], [L, D], [R, D], [R, y + 22]], W, 13);
    for (const x of [L, R]) { H.line([[x - 42, y - 20], [x + 42, y - 20]], p.pos, 17); H.line([[x - 22, y + 20], [x + 22, y + 20]], p.neg, 17); }
    H.line([[c, T], [c, y - 58], [c - 26, y - 46], [c + 26, y - 23], [c - 26, y], [c + 26, y + 23], [c - 26, y + 46], [c, y + 58], [c, D]], p.white, 13);
    H.arrow(c - 150, T + 45, c - 55, T + 45, W, 12); H.arrow(c + 150, T + 45, c + 55, T + 45, W, 12); H.sphere(c, T, 25, 1); H.sphere(c, D, 25, -1);
  }
});
