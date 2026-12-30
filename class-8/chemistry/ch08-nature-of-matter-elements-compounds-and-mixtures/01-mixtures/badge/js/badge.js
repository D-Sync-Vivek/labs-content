/* Emblem: a jar with two kinds of particles that are spread evenly, and a spoon. */
BADGE.create({
  title: "MIX MASTER", class: 8, subject: 'Chemistry', chapter: 8, topic: 1, backLines: ["Mixtures"],
  formula: "Mix ⇄ Take Apart", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x0 = c - 135, x1 = c + 135, y0 = c - 105, y1 = c + 120;
    const ball = (x, y, r, col, low) => { if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, low); ctx.fillStyle = g; } else ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.line([[c + 205, c - 215], [c + 62, c + 48]], p.pos, 20); H.line([[x0 - 22, y0], [x0, y0], [x0, y1], [x1, y1], [x1, y0], [x1 + 22, y0]], p.white, 15); H.line([[x0 + 12, c - 62], [x1 - 12, c - 62]], p.line, 8);
    [[-92, -22, 0], [-32, -28, 1], [28, -20, 0], [92, -26, 1], [-96, 36, 1], [-38, 30, 0], [94, 34, 0], [-90, 90, 0], [-30, 88, 1], [32, 92, 0], [92, 90, 1]].forEach(q => ball(c + q[0], c + q[1], 23, q[2] ? p.pos : p.line, q[2] ? '#6e0a1e' : '#a37406'));
  }
});
