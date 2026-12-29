/* Emblem: the same particles three times: in order, sliding, far apart. */
BADGE.create({
  title: "STATE CHANGER", class: 8, subject: 'Chemistry', chapter: 7, topic: 2, backLines: ["What Decides the", "State of Matter"],
  formula: "Pull against motion", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) H.sphere(c - 232 + i * 46, y - 46 + j * 46, 21, 0);
    H.arrow(c - 100, y, c - 66, y, p.white, 14);
    for (const [a, b] of [[-26, 48], [22, 42], [66, 50], [-4, 0], [46, -2], [16, -46], [72, -36]]) H.sphere(c + a, y + b, 21, 0);
    H.arrow(c + 104, y, c + 138, y, p.white, 14);
    for (const [a, b] of [[172, -62], [236, -14], [176, 58]]) H.sphere(c + a, y + b, 21, 0);
  }
});
