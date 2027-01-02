/* Emblem: a magnet that comes closer, and a coil that pushes it back. */
BADGE.create({
  title: "LENZ DETECTIVE", class: 12, subject: 'Physics', chapter: 6, topic: 4, backLines: ["Lenz's Law and", "Conservation of Energy"],
  formula: "against the change", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30; for (let k = 0; k < 3; k++) { const L = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * Math.PI; L.push([c + 110 + k * 28 + 32 * Math.cos(a), y + 118 * Math.sin(a)]); } H.line(L, p.line, 12); }
    H.line([[c - 170, y], [c - 90, y]], p.neg, 60); H.line([[c - 90, y], [c - 10, y]], p.pos, 60); H.arrow(c - 180, y - 84, c - 40, y - 84, p.line, 13); H.arrow(c - 40, y + 84, c - 180, y + 84, p.pos, 17);
  }
});
