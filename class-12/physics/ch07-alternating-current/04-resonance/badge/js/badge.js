/* Emblem: a sharp and a flat resonance curve. */
BADGE.create({
  title: "RESONANCE HUNTER", class: 12, subject: 'Physics', chapter: 7, topic: 4, backLines: ["Resonance in an", "LCR Circuit"],
  formula: "ω0 = 1/√(LC)", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 62, cv = (w, h) => { const L = []; for (let i = 0; i <= 100; i++) { const u = (i - 50) / 50; L.push([c + 205 * u, y - h / Math.sqrt(1 + (u / w) ** 2)]); } return L; };
    H.line([[c - 215, y], [c + 215, y]], p.line, 8); H.line([[c - 215, y], [c - 215, y - 245]], p.line, 8); H.line(cv(.5, 105), p.neg, 12); H.line(cv(.1, 235), p.pos, 14);
  }
});
