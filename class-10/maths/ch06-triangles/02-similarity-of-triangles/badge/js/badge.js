BADGE.create({
  title: "SHADOW SURVEYOR", class: 10, subject: 'Maths', chapter: 6, topic: 2, backLines: ["Equal angles,","equal ratios"],
  formula: "ABC ~ DEF", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 78, c - 44], [c + 2, c - 44], [c - 78, c - 150], [c - 78, c - 44]], p.line, 11); H.line([[c + 28, c - 44], [c + 72, c - 44], [c + 28, c - 102], [c + 28, c - 44]], '#8a99a8', 9); H.ball(c - 78, c - 150, 12, 'pos'); H.ball(c + 28, c - 102, 10, 'pos'); H.ball(c + 2, c - 44, 11, 'neg'); H.ball(c + 72, c - 44, 9, 'neg');
    ctx.restore();
  }
});
