/* Emblem: a charge inside a closed dashed surface with lines passing out. */
BADGE.create({
  title: "GAUSS GURU", class: 12, subject: 'Physics', chapter: 1, topic: 10, backLines: ["Gauss’s Law and","Its Applications"],
  formula: "Φ = q/ε₀", particles: 'proton',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55, q = [];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; H.arrow(c + 58 * Math.cos(a), y + 58 * Math.sin(a), c + 195 * Math.cos(a), y + 195 * Math.sin(a), p.line, 11); }
    for (let i = 0; i <= 60; i++) q.push([c + 130 * Math.cos(i / 60 * 6.2832), y + 130 * Math.sin(i / 60 * 6.2832)]); H.line(q, p.white, 8, [24, 17]); H.sphere(c, y, 50, 1);
  }
});
