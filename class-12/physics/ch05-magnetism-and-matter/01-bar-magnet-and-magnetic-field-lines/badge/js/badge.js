/* Emblem: a bar magnet with field lines that close through it. */
BADGE.create({
  title: "MAGNET EXPLORER", class: 12, subject: 'Physics', chapter: 5, topic: 1, backLines: ["Bar Magnet and", "Magnetic Field Lines"],
  formula: "m = qm L", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 20, el = (a, b, s) => { const L = []; for (let i = 0; i <= 44; i++) { const t = -.32 + (Math.PI + .64) * i / 44; L.push([c + a * Math.cos(t), y - s * (b * Math.sin(t) + b * .32)]); } return L; };
    for (const s of [1, -1]) for (const [a, b] of [[150, 74], [205, 128]]) { const L = el(a, b, s); H.line(L, p.neg, 10); const m = L[22]; H.arrow(m[0] + 26, m[1], m[0] - 26, m[1], p.neg, 10); }
    H.line([[c - 128, y], [c, y]], p.neg, 58); H.line([[c, y], [c + 128, y]], p.pos, 58); H.arrow(c - 92, y, c + 92, y, p.line, 11);
  }
});
