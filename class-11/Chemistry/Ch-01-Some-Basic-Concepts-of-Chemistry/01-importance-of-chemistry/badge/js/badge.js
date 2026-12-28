BADGE.create({
  title: 'CHEMISTRY AT WORK', class: 11, subject: 'Chemistry', chapter: 1, topic: 1, backLines: ['Importance of', 'Chemistry'],
  formula: 'N · P · K', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 38, c - 190], [c - 38, c - 110], [c - 120, c + 40], [c + 120, c + 40], [c + 38, c - 110], [c + 38, c - 190]], p.line, 14); H.line([[c - 60, c - 190], [c + 60, c - 190]], p.line, 14); H.line([[c - 82, c - 30], [c + 82, c - 30]], p.neg, 10); H.sphere(c - 40, c + 4, 20, -1); H.sphere(c + 18, c - 2, 24, 1); H.sphere(c + 62, c + 12, 16, -1);
  }
});
