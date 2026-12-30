/* Emblem: a magnifying glass over a water molecule. */
BADGE.create({
  title: "PURITY DETECTIVE", class: 8, subject: 'Chemistry', chapter: 8, topic: 2, backLines: ["Pure substances", "and their types"],
  formula: "Look Inside!", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 28, y = c - 30, R = 142, ball = (u, v, r, col, low) => { if (p.color) { const g = ctx.createRadialGradient(u - r * .35, v - r * .4, r * .1, u, v, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, low); ctx.fillStyle = g; } else ctx.fillStyle = col; ctx.beginPath(); ctx.arc(u, v, r, 0, Math.PI * 2); ctx.fill(); };
    H.line([[x + R * .74, y + R * .74], [c + 150, c + 148]], p.pos, 44);
    H.line(Array.from({ length: 61 }, (_, i) => [x + R * Math.cos(i / 60 * 2 * Math.PI), y + R * Math.sin(i / 60 * 2 * Math.PI)]), p.white, 20);
    ball(x - 62, y + 48, 38, p.line, '#a37406'); ball(x + 62, y + 48, 38, p.line, '#a37406'); ball(x, y - 16, 62, p.pos, '#6e0a1e');
  }
});
