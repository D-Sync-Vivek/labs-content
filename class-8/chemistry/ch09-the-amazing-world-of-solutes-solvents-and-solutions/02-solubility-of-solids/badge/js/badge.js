/* Emblem: a beaker with a solution, crystals at the bottom and a rising solubility curve. */
BADGE.create({
  title: "SATURATION STAR", class: 8, subject: 'Chemistry', chapter: 9, topic: 2, backLines: ["Solubility", "of Solids"],
  formula: "g in 100 g Water", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x0 = c - 150, x1 = c + 90, y0 = c - 70, y1 = c + 130;
    const cube = (x, y, r, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (p.color) { const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, p.line); g.addColorStop(1, '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = p.line; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore(); };
    const dot = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.line([[x0 - 20, y0], [x0, y0], [x0, y1], [x1, y1], [x1, y0], [x1 + 20, y0]], p.white, 15); H.line([[x0 + 12, c - 22], [x1 - 12, c - 22]], p.line, 8);
    [[-112, 104, .1], [-66, 108, .5], [-22, 104, -.2], [24, 108, .3], [62, 102, -.4], [-88, 64, .7], [-38, 66, 0], [10, 66, .6]].forEach(q => cube(c + q[0], c + q[1], 19, q[2]));
    [[-100, 14], [-40, 22], [20, 12], [58, 40]].forEach(q => dot(c + q[0], c + q[1], 10, p.pos));
    H.line(Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [c - 60 + 235 * u, c - 95 - 130 * u * u]; }), p.pos, 18);
    dot(c + 175, c - 225, 17, p.white);
  }
});
