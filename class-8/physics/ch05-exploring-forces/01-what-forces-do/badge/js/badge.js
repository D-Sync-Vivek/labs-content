/* Emblem: a moving ball that a push turns into a new direction. */
BADGE.create({
  title: "FORCE STARTER", class: 8, subject: 'Physics', chapter: 5, topic: 1, backLines: ["What Forces Do"],
  formula: "Push → Change", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 10, y = c - 20;
    H.line([[c - 230, y], [x - 60, y]], p.white, 12); H.line([[x + 60, y], [c + 220, y]], p.white, 8, [18, 22]);
    H.arrow(x, y + 195, x, y + 70, p.pos, 24); H.arrow(x + 40, y - 42, x + 185, y - 190, p.line, 20); H.sphere(x, y, 48, 0);
  }
});
