/* Emblem: two coils on one iron frame. */
BADGE.create({
  title: "VOLTAGE WIZARD", class: 12, subject: 'Physics', chapter: 7, topic: 6, backLines: ["Transformers"],
  formula: "Vs/Vp = Ns/Np", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 42, W = 118, h = 104; H.line([[c - W, y - h], [c + W, y - h], [c + W, y + h], [c - W, y + h], [c - W, y - h]], p.line, 24);
    for (let i = 0; i < 6; i++) H.line([[c - W - 44, y - 66 + i * 26], [c - W + 44, y - 74 + i * 26]], p.pos, 12); for (let i = 0; i < 3; i++) H.line([[c + W - 44, y - 34 + i * 32], [c + W + 44, y - 42 + i * 32]], p.neg, 12);
  }
});
