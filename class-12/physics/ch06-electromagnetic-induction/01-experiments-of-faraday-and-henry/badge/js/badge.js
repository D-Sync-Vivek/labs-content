/* Emblem: a magnet that moves towards a coil. */
BADGE.create({
  title: "SPARK FINDER", class: 12, subject: 'Physics', chapter: 6, topic: 1, backLines: ["Experiments of", "Faraday and Henry"],
  formula: "change → I", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30; for (let k = 0; k < 4; k++) { const L = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * Math.PI; L.push([c + 92 + k * 30 + 34 * Math.cos(a), y + 122 * Math.sin(a)]); } H.line(L, p.line, 12); }
    H.line([[c - 205, y], [c - 110, y]], p.neg, 62); H.line([[c - 110, y], [c - 15, y]], p.pos, 62); H.arrow(c - 200, y - 88, c - 40, y - 88, p.line, 15);
  }
});
