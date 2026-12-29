/* Emblem: a glass with two different plates, + and −, that lights a lamp. */
BADGE.create({
  title: "CELL MAKER", class: 8, subject: 'Physics', chapter: 4, topic: 5, backLines: ["How Batteries","Generate Electricity"],
  formula: "Zinc | Lemon | Copper", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20; ctx.fillStyle = p.neg; ctx.fillRect(c - 130, y + 20, 260, 115); H.line([[c - 138, y - 60], [c - 138, y + 142], [c + 138, y + 142], [c + 138, y - 60]], p.white, 14);
    H.line([[c - 62, y - 70], [c - 62, y + 95]], p.white, 36); H.line([[c + 62, y - 70], [c + 62, y + 95]], p.line, 36); H.line([[c - 62, y - 75], [c - 62, y - 150], [c - 34, y - 150]], p.white, 11); H.line([[c + 62, y - 75], [c + 62, y - 150], [c + 34, y - 150]], p.line, 11); H.sphere(c, y - 160, 36, 0);
    for (let i = 0; i < 5; i++) { const a = -Math.PI * (.14 + .18 * i); H.line([[c + 54 * Math.cos(a), y - 160 + 54 * Math.sin(a)], [c + 80 * Math.cos(a), y - 160 + 80 * Math.sin(a)]], p.line, 9); } H.sphere(c - 195, y + 30, 32, -1); H.sphere(c + 195, y + 30, 32, 1);
  }
});
