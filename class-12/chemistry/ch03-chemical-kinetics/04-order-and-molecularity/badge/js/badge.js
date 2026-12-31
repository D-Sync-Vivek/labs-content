BADGE.create({
  title: 'ORDER & MOLECULARITY', class: 12, subject: 'Chemistry', chapter: 3, topic: 4, backLines: ['Order and Molecularity', 'of a Reaction'],
  formula: 'r = k[A]ˣ[B]ʸ', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a slow narrow funnel over a wide one, and two molecules meeting */
    H.line([[c - 160, y - 140], [c - 92, y - 62], [c - 92, y - 22]], p.line, 11); H.line([[c + 4, y - 140], [c - 64, y - 62], [c - 64, y - 22]], p.line, 11); H.line([[c - 78, y - 20], [c - 78, y + 28]], p.pos, 10);
    H.line([[c - 160, y + 20], [c - 100, y + 92], [c - 100, y + 135]], p.line, 11); H.line([[c + 4, y + 20], [c - 56, y + 92], [c - 56, y + 135]], p.line, 11); H.line([[c - 78, y + 98], [c - 78, y + 146]], p.pos, 24);
    H.sphere(c + 62, y - 66, 30, 1); H.sphere(c + 146, y - 66, 30, -1); H.line([[c + 104, y - 26], [c + 104, y + 22]], p.line, 9); H.line([[c + 88, y + 6], [c + 104, y + 26], [c + 120, y + 6]], p.line, 9); H.sphere(c + 80, y + 76, 30, 1); H.sphere(c + 128, y + 76, 30, -1);
  }
});
