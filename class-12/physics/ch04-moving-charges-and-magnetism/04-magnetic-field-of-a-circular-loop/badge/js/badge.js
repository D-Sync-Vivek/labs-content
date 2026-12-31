/* Emblem: a round coil seen at an angle, with the field arrow through its centre. */
BADGE.create({
  title: "COIL CAPTAIN", class: 12, subject: 'Physics', chapter: 4, topic: 4, backLines: ["Field of a", "Circular Loop"],
  formula: "B = μ₀NI/2R", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 35, arc = (dx, a, b) => { const q = []; for (let i = 0; i <= 40; i++) { const k = a + (b - a) * i / 40; q.push([c + dx + 70 * Math.cos(k), y + 165 * Math.sin(k)]); } return q; };
    for (const dx of [-26, 0, 26]) H.line(arc(dx, Math.PI / 2, Math.PI * 1.5), p.line, 13);
    H.arrow(c - 215, y, c + 215, y, p.neg, 20);
    for (const dx of [-26, 0, 26]) H.line(arc(dx, -Math.PI / 2, Math.PI / 2), p.line, 13);
    H.arrow(c + 88, y - 60, c + 88, y + 50, p.pos, 14); /* current on the near side: down, for a field to the right */
  }
});
