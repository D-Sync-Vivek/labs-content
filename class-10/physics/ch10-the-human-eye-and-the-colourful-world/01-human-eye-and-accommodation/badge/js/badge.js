BADGE.create({
  title: "EYE EXPLORER", class: 10, subject: 'Physics', chapter: 10, topic: 1, backLines: ["The Human Eye","Near and Far"],
  formula: "near point: 25 cm", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const U = [], D = []; for (let i = 0; i <= 24; i++) { const x = -120 + 10 * i, y = 62 * (1 - (x / 120) * (x / 120)); U.push([c + x, c - 104 - y]); D.push([c + x, c - 104 + y]); } H.line(U, p.line, 12); H.line(D, p.line, 12); H.ring(c, c - 104, 40, '#5fc8ff', 11); H.ball(c, c - 104, 19, '#ffb02e');
    ctx.restore();
  }
});
