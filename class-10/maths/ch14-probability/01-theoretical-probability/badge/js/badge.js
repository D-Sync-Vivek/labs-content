BADGE.create({
  title: "FAIR CHANCE FINDER", class: 10, subject: 'Maths', chapter: 14, topic: 1, backLines: ["Theoretical","Probability"],
  formula: "P(E) = favourable/all", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 86, 60, p.line, 9); H.ball(c, c - 116, 19, 'pos'); H.ball(c - 31, c - 82, 19, 'neg'); H.ball(c + 31, c - 82, 19, 'neg'); H.ball(c, c - 56, 19, 'neg');
    ctx.restore();
  }
});
