BADGE.create({
  title: 'REACTION SPEED', class: 12, subject: 'Chemistry', chapter: 3, topic: 2, backLines: ['Factors Influencing', 'Reaction Rate'],
  formula: '+10 °C ≈ 2 × rate', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a flask on a flame, with powder falling in */
    H.line([[c - 38, y - 130], [c - 38, y - 40], [c - 118, y + 78], [c + 118, y + 78], [c + 38, y - 40], [c + 38, y - 130]], p.line, 12); H.line([[c - 54, y - 132], [c + 54, y - 132]], p.line, 12); H.line([[c - 78, y + 22], [c + 78, y + 22]], p.pos, 10);
    H.sphere(c - 46, y + 48, 14, -1); H.sphere(c + 4, y + 54, 14, 1); H.sphere(c + 50, y + 46, 14, -1); H.sphere(c - 8, y - 12, 10, 1); H.sphere(c + 14, y - 62, 10, 1); H.sphere(c - 10, y - 98, 10, 1);
    for (const d of [-62, 0, 62]) H.line([[c + d - 20, y + 146], [c + d - 12, y + 116], [c + d, y + 98], [c + d + 12, y + 116], [c + d + 20, y + 146]], p.neg, 9);
  }
});
