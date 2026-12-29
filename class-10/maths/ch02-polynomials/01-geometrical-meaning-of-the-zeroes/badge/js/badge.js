BADGE.create({
  title: "ZERO SPOTTER", class: 10, subject: 'Maths', chapter: 2, topic: 1, backLines: ["Where the graph","meets the x-axis"],
  formula: "p(x) = 0", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 88, c - 62], [c + 88, c - 62]], '#8a99a8', 8); H.line(Array.from({ length: 25 }, (_, i) => { const t = -1 + i / 12; return [c + 74 * t, c - 26 - 118 * t * t]; }), p.line, 11); H.ball(c - 41, c - 62, 16, 'pos'); H.ball(c + 41, c - 62, 16, 'pos');
    ctx.restore();
  }
});
