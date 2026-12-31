/* Emblem: an electron zigzags between ions and slowly drifts to the right. */
BADGE.create({
  title: "DRIFT RACER", class: 12, subject: 'Physics', chapter: 3, topic: 2, backLines: ["Drift Velocity","and Mobility"],
  formula: "I = neAv", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 62;
    for (const [a, b] of [[-190, -78], [-20, -92], [150, -72], [-105, 48], [70, 52]]) H.sphere(c + a, y + b, 34, 1);
    H.line([[c - 215, y + 30], [c - 128, y - 20], [c - 95, y - 104], [c - 42, y + 12], [c + 28, y - 18], [c + 72, y - 92], [c + 118, y + 6], [c + 186, y + 18]], p.white, 13);
    H.sphere(c + 190, y + 18, 32, -1);
    H.arrow(c - 200, y + 132, c + 205, y + 132, p.line, 20);
  }
});
