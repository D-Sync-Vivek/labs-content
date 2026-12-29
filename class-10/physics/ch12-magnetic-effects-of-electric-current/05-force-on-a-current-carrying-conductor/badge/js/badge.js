BADGE.create({
  title: "LEFT-HAND RANGER", class: 10, subject: 'Physics', chapter: 12, topic: 5, backLines: ["Force on a wire","Left-hand rule"],
  formula: "Force, field, current", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const x = c - 18, y = c - 58; H.arrow(x, y, x, y - 128, '#6fe0a0', 15); H.arrow(x, y, x + 132, y, '#8fc8ff', 15); H.arrow(x, y, x - 84, y + 58, '#ffb84a', 15); H.ball(x, y, 14, 'line'); H.text('F', x + 36, y - 104, 46, '#6fe0a0'); H.text('B', x + 104, y - 38, 46, '#8fc8ff'); H.text('I', x - 88, y + 14, 46, '#ffb84a');
    ctx.restore();
  }
});
