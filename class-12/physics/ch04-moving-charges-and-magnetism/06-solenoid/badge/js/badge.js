/* Emblem: a coil with straight field lines through it. */
BADGE.create({
  title: "COIL MASTER", class: 12, subject: 'Physics', chapter: 4, topic: 6, backLines: ["The", "Solenoid"],
  formula: "B = μ₀ n I", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, el = (x, a, b) => { const q = []; for (let i = 0; i <= 24; i++) { const k = a + (b - a) * i / 24; q.push([x + 30 * Math.cos(k), y + 105 * Math.sin(k)]); } return q; };
    for (let i = 0; i < 6; i++) H.line(el(c - 125 + i * 50, Math.PI / 2, Math.PI * 1.5), p.line, 11);
    for (const d of [-48, 0, 48]) H.arrow(c - 215, y + d, c + 225, y + d, p.neg, 13);
    for (let i = 0; i < 6; i++) H.line(el(c - 125 + i * 50, -Math.PI / 2, Math.PI / 2), p.line, 17);
  }
});
