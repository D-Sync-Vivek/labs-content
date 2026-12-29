/* Emblem: a coil on an iron nail that holds a paper clip. */
BADGE.create({
  title: "COIL COMMANDER", class: 8, subject: 'Physics', chapter: 4, topic: 2, backLines: ["Electromagnets and","Their Uses"],
  formula: "Coil + Iron + Current", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 95; H.line([[c - 215, y], [c + 190, y]], p.white, 34); H.line([[c - 215, y - 48], [c - 215, y + 48]], p.white, 26);
    for (let i = 0; i < 7; i++) { const x = c - 150 + i * 42; H.line([[x, y + 56], [x + 22, y - 56]], p.line, 17); }
    H.line([[c - 150, y + 56], [c - 190, y + 125]], p.line, 13); H.line([[c + 124, y - 56], [c + 165, y - 125]], p.line, 13);
    const x = c + 190, t = y + 28; H.line([[x - 22, t + 40], [x - 22, t + 118], [x, t + 138], [x + 22, t + 118], [x + 22, t + 12], [x - 6, t - 8], [x - 36, t + 12], [x - 36, t + 132], [x - 8, t + 162]], p.pos, 11);
  }
});
