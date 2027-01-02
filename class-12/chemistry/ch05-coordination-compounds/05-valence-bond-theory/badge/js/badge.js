/* Emblem: five boxes with electrons, and a pair coming in. */
BADGE.create({
  title: "BOX PLANNER", class: 12, subject: 'Chemistry', chapter: 5, topic: 5, backLines: ["Valence Bond", "Theory"],
  formula: "d²sp³", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, w = 74, box = (x, y) => H.line([[x - w / 2, y - w / 2], [x + w / 2, y - w / 2], [x + w / 2, y + w / 2], [x - w / 2, y + w / 2], [x - w / 2, y - w / 2]], p.line, 8), arr = (x, y, d, col) => { H.line([[x, y + d * 24], [x, y - d * 22]], col, 8); H.line([[x - 10, y - d * 8], [x, y - d * 24], [x + 10, y - d * 8]], col, 8); };
    for (let i = 0; i < 5; i++) box(c + (i - 2) * 84, c + 62); for (let i = 0; i < 3; i++) { arr(c + (i - 2) * 84 - 15, c + 62, 1, p.pos); arr(c + (i - 2) * 84 + 15, c + 62, -1, p.neg); }
    for (const i of [1, 2]) { const x = c + i * 84; H.sphere(x - 16, c - 66, 17, -1); H.sphere(x + 16, c - 66, 17, -1); H.line([[x, c - 36], [x, c + 4]], p.neg, 6); H.line([[x - 11, c - 8], [x, c + 6], [x + 11, c - 8]], p.neg, 6); }
  }
});
