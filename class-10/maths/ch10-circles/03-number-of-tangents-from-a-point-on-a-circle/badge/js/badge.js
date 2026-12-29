BADGE.create({
  title: "TWO-TANGENT SCOUT", class: 10, subject: 'Maths', chapter: 10, topic: 3, backLines: ["Number of","tangents"],
  formula: "0, 1 or 2", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const R = 34, x = c - 36, y = c - 88, X = c + 62, d = X - x, a = Math.acos(R / d), tx = x + R * Math.cos(a), ty = R * Math.sin(a), k = 1.45; H.ring(x, y, R, '#8a99a8', 8); for (const s of [-1, 1]) H.line([[X, y], [X + (tx - X) * k, y + s * ty * k]], p.line, 7); H.ball(X, y, 12, 'pos'); H.ball(x, y, 8, 'neg');
    ctx.restore();
  }
});
