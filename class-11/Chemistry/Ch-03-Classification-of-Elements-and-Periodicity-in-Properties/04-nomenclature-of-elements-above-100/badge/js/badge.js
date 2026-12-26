BADGE.create({
  title: 'ELEMENT NAMER', class: 11, subject: 'Chemistry', chapter: 3, topic: 4, backLines: ['Naming New', 'Elements'],
  formula: 'un + bi + nil', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const card = (x, t) => { H.line([[x - 52, c - 160], [x + 52, c - 160], [x + 52, c - 40], [x - 52, c - 40], [x - 52, c - 160]], p.line, 10); }; card(c - 130); card(c); card(c + 130); H.line([[c - 130, c - 128], [c - 130, c - 72]], p.line, 12); H.line([[c - 20, c - 122], [c + 18, c - 122], [c + 18, c - 100], [c - 18, c - 74], [c + 20, c - 74]], p.line, 11); H.line([[c + 110, c - 126], [c + 150, c - 126], [c + 150, c - 74], [c + 110, c - 74], [c + 110, c - 126]], p.line, 11);
  }
});
