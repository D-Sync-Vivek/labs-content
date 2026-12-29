BADGE.create({
  title: "SUM BUILDER", class: 10, subject: 'Maths', chapter: 5, topic: 3, backLines: ["Two stairs make","one rectangle"],
  formula: "S = n/2 × (a + l)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) { const up = k > i; H.ball(c - 60 + i * 30, c - 24 - k * 24, 11, up ? 'neg' : 'pos'); } H.line([[c - 80, c - 6], [c + 80, c - 6], [c + 80, c - 162], [c - 80, c - 162], [c - 80, c - 6]], p.line, 7);
    ctx.restore();
  }
});
