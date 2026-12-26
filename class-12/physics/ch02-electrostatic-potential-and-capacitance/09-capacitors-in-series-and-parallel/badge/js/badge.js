/* Emblem: two capacitors side by side in one circuit. */
BADGE.create({
  title: "CIRCUIT COMBINER", class: 12, subject: 'Physics', chapter: 2, topic: 9, backLines: ["Combination","of Capacitors"],
  formula: "C = C₁ + C₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, W = p.line; H.line([[c - 240, y], [c - 150, y]], W, 13); H.line([[c + 150, y], [c + 240, y]], W, 13); H.line([[c - 150, y - 85], [c - 150, y + 85]], W, 13); H.line([[c + 150, y - 85], [c + 150, y + 85]], W, 13);
    for (const d of [-85, 85]) { H.line([[c - 150, y + d], [c - 28, y + d]], W, 13); H.line([[c + 28, y + d], [c + 150, y + d]], W, 13); H.line([[c - 24, y + d - 58], [c - 24, y + d + 58]], p.pos, 20); H.line([[c + 24, y + d - 58], [c + 24, y + d + 58]], p.neg, 20); H.sphere(c - 82, y + d, 22, 1); H.sphere(c + 82, y + d, 22, -1); }
  }
});
