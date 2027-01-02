/* Emblem: field lines that go through a tilted loop. */
BADGE.create({
  title: "FLUX MASTER", class: 12, subject: 'Physics', chapter: 6, topic: 2, backLines: ["Magnetic", "Flux"],
  formula: "Φ = BA cos θ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 30, L = []; for (const k of [-2, -1, 0, 1, 2]) H.arrow(c - 215, y + k * 44, c + 215, y + k * 44, p.neg, 9);
    for (let i = 0; i <= 56; i++) { const a = i / 56 * 2 * Math.PI; L.push([c + 58 * Math.cos(a) + 24 * Math.sin(a), y + 128 * Math.sin(a)]); } H.line(L, p.line, 15); H.arrow(c, y, c + 128, y - 74, p.pos, 15);
  }
});
