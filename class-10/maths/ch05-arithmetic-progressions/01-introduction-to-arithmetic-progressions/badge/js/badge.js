BADGE.create({
  title: "STEP DETECTIVE", class: 10, subject: 'Maths', chapter: 5, topic: 1, backLines: ["Same step","every time"],
  formula: "a, a + d, a + 2d, …", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 78, c - 24], [c - 46, c - 24], [c - 46, c - 56], [c - 14, c - 56], [c - 14, c - 88], [c + 18, c - 88], [c + 18, c - 120], [c + 50, c - 120], [c + 50, c - 148], [c + 78, c - 148]], p.line, 11); [[-62, -40], [-30, -72], [2, -104], [34, -136]].forEach((q, i) => H.ball(c + q[0], c + q[1], 12, i % 2 ? 'neg' : 'pos'));
    ctx.restore();
  }
});
