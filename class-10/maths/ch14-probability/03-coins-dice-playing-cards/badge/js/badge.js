BADGE.create({
  title: "PACK MASTER", class: 10, subject: 'Maths', chapter: 14, topic: 3, backLines: ["Coins, Dice","and Cards"],
  formula: "2 × 2,  6 × 6,  52", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 82, c - 138], [c - 12, c - 138], [c - 12, c - 62], [c - 82, c - 62], [c - 82, c - 138]], p.line, 9); H.ball(c - 66, c - 122, 8, 'pos'); H.ball(c - 28, c - 122, 8, 'pos'); H.ball(c - 47, c - 100, 8, 'pos'); H.ball(c - 66, c - 78, 8, 'pos'); H.ball(c - 28, c - 78, 8, 'pos'); H.ring(c + 42, c - 72, 34, p.line, 9); H.ball(c + 42, c - 72, 15, 'neg');
    ctx.restore();
  }
});
