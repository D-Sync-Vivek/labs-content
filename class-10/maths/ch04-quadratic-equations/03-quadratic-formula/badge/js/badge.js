BADGE.create({
  title: "FORMULA PILOT", class: 10, subject: 'Maths', chapter: 4, topic: 3, backLines: ["The Quadratic","Formula"],
  formula: "(−b ± √(b² − 4ac))/2a", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 84, c - 60], [c + 84, c - 60]], p.line, 11); H.line([[c, c - 60], [c, c - 146]], '#8a99a8', 9); H.line([[c - 50, c - 116], [c + 50, c - 116]], '#5fc8ff', 9); H.ball(c - 58, c - 86, 20, 'neg'); H.ball(c + 58, c - 86, 20, 'pos');
    ctx.restore();
  }
});
