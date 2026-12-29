/* Emblem: one large grain on its zigzag way, pushed by the small particles around it. */
BADGE.create({
  title: "MOTION TRACKER", class: 8, subject: 'Chemistry', chapter: 7, topic: 4, backLines: ["Movement of","Particles"],
  formula: "Shake · Slide · Fly", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, W = [[-205, 85], [-130, -20], [-75, 70], [-25, -75], [40, 25], [95, -45]];
    H.line(W.map(q => [c + q[0], c + q[1]]), p.line, 14); H.sphere(c - 205, c + 85, 16, 0); H.sphere(c + 105, c - 55, 58, 0);
    [[190, -130], [205, 5], [130, 65], [20, -145], [90, -165], [-120, -120], [-200, -60], [-30, 130], [60, 125], [-130, 145]].forEach(q => H.sphere(c + q[0], c + q[1], 20, 0));
    H.arrow(c + 262, c - 178, c + 205, c - 142, p.line, 12);
  }
});
