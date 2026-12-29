BADGE.create({
  title: "ARC ACE", class: 10, subject: 'Maths', chapter: 11, topic: 1, backLines: ["Length of","an arc"],
  formula: "arc = θ/360 × 2πr", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = (a, b, R, col, w) => H.line(Array.from({ length: 31 }, (_, i) => { const t = (a + (b - a) * i / 30) * Math.PI / 180; return [c + R * Math.cos(t), c - 82 - R * Math.sin(t)]; }), col, w); A(150, 390, 62, '#8a99a8', 7); A(30, 150, 62, p.line, 14); H.line([[c + 54, c - 113], [c, c - 82], [c - 54, c - 113]], '#8fc8ff', 7); H.ball(c, c - 82, 12, 'neg'); H.ball(c + 54, c - 113, 13, 'pos'); H.ball(c - 54, c - 113, 13, 'pos');
    ctx.restore();
  }
});
