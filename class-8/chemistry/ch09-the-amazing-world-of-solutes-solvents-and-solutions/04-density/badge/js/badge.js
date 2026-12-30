/* Emblem: a tall jar with three layers of liquid: few particles in the top layer, many close together in the bottom layer. */
BADGE.create({
  title: "DENSITY DETECTIVE", class: 8, subject: 'Chemistry', chapter: 9, topic: 4, backLines: ["Density"],
  formula: "Mass ÷ Volume", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x0 = c - 105, x1 = c + 105, y0 = c - 165, y1 = c + 135;
    const ball = (x, y, r, col, low) => { if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, low); ctx.fillStyle = g; } else ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.line([[x0 - 22, y0], [x0, y0], [x0, y1], [x1, y1], [x1, y0], [x1 + 22, y0]], p.white, 15); for (const y of [c - 112, c - 28, c + 48]) H.line([[x0 + 12, y], [x1 - 12, y]], p.line, 7);
    [[-55, -70], [50, -70]].forEach(q => ball(c + q[0], c + q[1], 15, p.line, '#a37406')); [[-68, 10], [-22, 10], [24, 10], [70, 10]].forEach(q => ball(c + q[0], c + q[1], 15, p.line, '#a37406'));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) ball(c - 80 + i * 32, c + 74 + j * 34, 15, p.pos, '#6e0a1e');
  }
});
