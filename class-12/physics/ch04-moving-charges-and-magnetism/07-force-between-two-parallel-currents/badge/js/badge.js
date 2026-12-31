/* Emblem: two wires with currents in the same direction and the forces that pull them together. */
BADGE.create({
  title: "WIRE WHISPERER", class: 12, subject: 'Physics', chapter: 4, topic: 7, backLines: ["Two Parallel", "Currents"],
  formula: "F/l = μ₀I₁I₂/2πd", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C; for (const s of [-1, 1]) { const q = []; for (let i = 0; i <= 30; i++) { const u = i / 30; q.push([c + s * (135 - 38 * Math.sin(Math.PI * u)), c + 105 - 285 * u]); } H.line(q, p.line, 18); H.arrow(c + s * 135, c - 150, c + s * 135, c - 215, p.line, 18); }
    H.arrow(c - 88, c - 38, c - 14, c - 38, p.pos, 17); H.arrow(c + 88, c - 38, c + 14, c - 38, p.pos, 17);
  }
});
