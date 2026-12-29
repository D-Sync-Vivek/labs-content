BADGE.create({
  title: "LIGHT SPEED JUDGE", class: 10, subject: 'Physics', chapter: 9, topic: 7, backLines: ["Refractive Index","n = c / v"],
  formula: "n = c / v", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 100, c - 100], [c + 100, c - 100]], p.line, 9); H.line([[c, c - 180], [c, c - 20]], '#8a99a8', 5); H.line([[c - 78, c - 172], [c, c - 100], [c + 34, c - 22]], '#ffb02e', 13); H.ring(c, c - 100, 92, p.line, 7); H.ball(c - 78, c - 172, 15, 'pos'); H.ball(c + 34, c - 22, 15, 'neg');
    ctx.restore();
  }
});
