/* Emblem: field lines that crowd into a ball of iron. */
BADGE.create({
  title: "MATERIAL MASTER", class: 12, subject: 'Physics', chapter: 5, topic: 6, backLines: ["Dia-, Para- and", "Ferromagnetism"],
  formula: "μr = 1 + χ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30; for (const k of [-3, -2, -1, 0, 1, 2, 3]) { const L = []; for (let i = 0; i <= 40; i++) { const u = -1 + i / 20, g = Math.exp(-u * u * 3.2); L.push([c + 235 * u, y + k * (52 - 27 * g)]); } H.line(L, p.neg, 8); const e = L[37], f = L[40]; H.arrow(e[0] - 14, e[1], f[0], f[1], p.neg, 8); }
    const R = []; for (let i = 0; i <= 48; i++) R.push([c + 92 * Math.cos(i / 48 * 2 * Math.PI), y + 92 * Math.sin(i / 48 * 2 * Math.PI)]); H.line(R, p.line, 13);
  }
});
