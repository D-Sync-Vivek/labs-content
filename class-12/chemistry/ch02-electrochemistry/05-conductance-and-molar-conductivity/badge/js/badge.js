BADGE.create({
  title: 'CONDUCTIVITY', class: 12, subject: 'Chemistry', chapter: 2, topic: 5, backLines: ['Conductance and', 'Molar Conductivity'],
  formula: 'κ = G × l ÷ A', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* two plates in a liquid with ions crossing between them */
    H.line([[c - 150, y - 90], [c - 150, y + 140], [c + 150, y + 140], [c + 150, y - 90]], p.line, 11); H.line([[c - 85, y - 140], [c - 85, y + 95]], p.neg, 22); H.line([[c + 85, y - 140], [c + 85, y + 95]], p.pos, 22); H.line([[c - 85, y - 150], [c + 85, y - 150]], p.line, 9);
    H.sphere(c - 32, y - 30, 21, 1); H.sphere(c + 30, y + 30, 21, -1); H.sphere(c - 28, y + 90, 21, 1); H.sphere(c + 32, y - 85, 21, -1);
  }
});
