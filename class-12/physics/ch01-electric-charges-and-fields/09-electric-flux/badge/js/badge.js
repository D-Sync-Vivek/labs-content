/* Emblem: field lines passing through a tilted frame. */
BADGE.create({
  title: "FLUX DETECTIVE", class: 12, subject: 'Physics', chapter: 1, topic: 9, backLines: ["Electric","Flux"],
  formula: "Φ = EA cos θ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 50;
    for (const d of [-150, -75, 0, 75, 150]) H.arrow(c - 215, y + d, c + 220, y + d, Math.abs(d) < 100 ? p.line : p.neg, Math.abs(d) < 100 ? 12 : 7);
    H.line([[c - 55, y - 105], [c + 35, y - 140], [c + 55, y + 105], [c - 35, y + 140], [c - 55, y - 105]], p.pos, 15);
  }
});
