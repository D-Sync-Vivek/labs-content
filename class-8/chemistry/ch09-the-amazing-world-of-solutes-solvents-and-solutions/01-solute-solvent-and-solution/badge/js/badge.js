/* Emblem: a beaker with a stirring rod; a cube of solute breaks up into particles that spread in the solvent. */
BADGE.create({
  title: "SOLUTION MAKER", class: 8, subject: 'Chemistry', chapter: 9, topic: 1, backLines: ["Solute and Solvent"],
  formula: "Dissolve • Weigh • Mix", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x0 = c - 125, x1 = c + 125, y0 = c - 95, y1 = c + 125;
    const ball = (x, y, r, col, low) => { if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, low); ctx.fillStyle = g; } else ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    if (p.color) { ctx.fillStyle = 'rgba(120,190,255,.22)'; ctx.fillRect(x0 + 8, c - 50, 234, 168); }
    H.line([[c + 150, c - 205], [c + 34, c + 62]], p.pos, 15); H.line([[x0 - 24, y0], [x0, y0], [x0, y1], [x1, y1], [x1, y0], [x1 + 24, y0]], p.white, 15); H.line([[x0 + 12, c - 50], [x1 - 12, c - 50]], p.line, 8);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i + j < 4) ball(c - 88 + i * 31, c + 98 - j * 31, 15, p.pos, '#6e0a1e');
    [[-86, -14], [-34, -10], [96, -14], [90, 30], [22, 96], [94, 92], [-6, 34]].forEach(q => ball(c + q[0], c + q[1], 15, p.line, '#a37406')); [[-60, 8], [22, -18], [60, 70], [58, 6]].forEach(q => ball(c + q[0], c + q[1], 15, p.pos, '#6e0a1e'));
  }
});
