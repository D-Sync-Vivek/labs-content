BADGE.create({
  title: "BELL RINGER", class: 10, subject: 'Maths', chapter: 1, topic: 2, backLines: ["Common factor,","common multiple"],
  formula: "HCF × LCM = a × b", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c - 34, c - 78, 62, '#d23a50', 9); H.ring(c + 34, c - 78, 62, '#2b78dc', 9); H.ball(c, c - 98, 15, 'gold'); H.ball(c, c - 58, 15, 'gold'); H.ball(c - 64, c - 78, 15, 'pos'); H.ball(c + 64, c - 98, 15, 'neg'); H.ball(c + 64, c - 58, 15, 'neg');
    ctx.restore();
  }
});
