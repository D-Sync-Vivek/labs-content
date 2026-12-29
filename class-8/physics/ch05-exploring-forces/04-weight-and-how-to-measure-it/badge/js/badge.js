/* Emblem: a spring that a hanging weight pulls down, next to its scale. */
BADGE.create({
  title: "WEIGHT WATCHER", class: 8, subject: 'Physics', chapter: 5, topic: 4, backLines: ["Weight and How","to Measure It"],
  formula: "Weight in N", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 30, t = c - 235, pts = [[x, t], [x, t + 25]]; for (let i = 0; i < 9; i++) pts.push([x + (i % 2 ? 48 : -48), t + 38 + i * 20]); pts.push([x, t + 212], [x, t + 260]);
    H.line([[x - 110, t], [x + 110, t]], p.white, 18); H.line(pts, p.line, 13); H.sphere(x, t + 312, 58, 0); H.arrow(x, t + 372, x, t + 455, p.pos, 22);
    for (let i = 0; i < 7; i++) H.line([[x + 120, t + 60 + i * 42], [x + (i % 2 ? 150 : 175), t + 60 + i * 42]], p.white, 9); H.arrow(x + 70, t + 235, x + 112, t + 235, p.pos, 10);
  }
});
