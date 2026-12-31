/* Emblem: a coil round a core whose tiny magnets all point the same way. */
BADGE.create({
  title: "CORE DESIGNER", class: 12, subject: 'Physics', chapter: 5, topic: 5, backLines: ["Magnetisation and", "Magnetic Intensity"],
  formula: "B = μ₀(H + M)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30; H.line([[c - 190, y - 62], [c + 190, y - 62], [c + 190, y + 62], [c - 190, y + 62], [c - 190, y - 62]], p.neg, 10);
    for (const r of [-28, 28]) for (const x of [-125, 0, 125]) H.arrow(c + x - 42, y + r, c + x + 42, y + r, p.pos, 13);
    for (let i = -3; i <= 3; i++) { const L = []; for (let k = 0; k <= 30; k++) { const a = -Math.PI / 2 + Math.PI * k / 30; L.push([c + i * 56 + 24 * Math.cos(a), y + 108 * Math.sin(a)]); } H.line(L, p.line, 10); }
  }
});
