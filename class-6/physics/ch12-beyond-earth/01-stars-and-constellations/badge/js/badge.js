BADGE.create({
  title: "STAR GUIDE", class: 6, subject: 'Physics', chapter: 12, topic: 1, backLines: ["Seven Stars","Show the Way"],
  formula: "pointer stars × 5", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const P = [[33, 0], [60, 15], [90, -22], [74, -44], [82, -76], [86, -102], [113, -131], [-113, -71]].map(q => [c + q[0], c + q[1]]), L = i => i.map(k => P[k]); H.line(L([3, 0, 1, 2, 3]), p.line, 7); H.line(L([3, 4, 5, 6]), p.line, 7); [1, 2, 3, 4].forEach(i => { const t = q => [0, 1].map(k => P[0][k] + (P[7][k] - P[0][k]) * q); H.line([t(i * .2 - .06), t(i * .2 + .04)], p.line, 5); }); P.slice(0, 7).forEach((q, i) => H.ball(q[0], q[1], i < 2 ? 12 : 10, i < 2 ? 'pos' : 'line')); H.ball(P[7][0], P[7][1], 14, 'neg'); H.ring(P[7][0], P[7][1], 23);
    ctx.restore();
  }
});
