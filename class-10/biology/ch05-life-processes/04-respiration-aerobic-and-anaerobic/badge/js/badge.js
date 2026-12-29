BADGE.create({
  title: "ENERGY DETECTIVE", class: 10, subject: 'Biology', chapter: 5, topic: 4, backLines: ["Energy","from Glucose"],
  formula: "glucose → ATP", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const X = [0, 1, 2, 3, 4, 5].map(i => [c - 40 + 34 * Math.cos(i * 1.0472 + .52), c - 86 + 34 * Math.sin(i * 1.0472 + .52)]); H.line([...X, X[0]], p.line, 8); X.forEach(q => H.ball(q[0], q[1], 11, 'pos')); H.line([[c + 44, c - 150], [c + 18, c - 82], [c + 52, c - 86], [c + 30, c - 18]], p.line, 13); H.ball(c + 74, c - 60, 11, 'neg'); H.ball(c + 76, c - 112, 11, 'neg');
    ctx.restore();
  }
});
