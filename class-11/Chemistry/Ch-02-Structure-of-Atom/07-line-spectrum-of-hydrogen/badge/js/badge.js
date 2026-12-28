BADGE.create({
  title: 'LIGHT DETECTIVE', class: 11, subject: 'Chemistry', chapter: 2, topic: 7, backLines: ['Line Spectrum of', 'Hydrogen'],
  formula: 'ν̄ = R(1/n₁² − 1/n₂²)', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.line([[c - 210, c - 190], [c + 210, c - 190], [c + 210, c + 20], [c - 210, c + 20], [c - 210, c - 190]], p.line, 12); H.line([[c - 160, c - 176], [c - 160, c + 6]], p.violet || p.blue, 9); H.line([[c - 118, c - 176], [c - 118, c + 6]], p.blue, 11); H.line([[c - 30, c - 176], [c - 30, c + 6]], p.blue, 14); H.line([[c + 150, c - 176], [c + 150, c + 6]], p.red, 20);
  }
});
