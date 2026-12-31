BADGE.create({
  title: "VERTEX FINDER", class: 6, subject: 'Maths', chapter: 2, topic: 2, backLines: ["Vertex letter","in the middle"],
  formula: "∠AOB = ∠BOA", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 66, c - 40], [c + 78, c - 40]], p.line, 11); H.line([[c - 66, c - 40], [c + 44, c - 142]], p.line, 11); H.line([[c - 12, c - 40], [c - 15, c - 60], [c - 26, c - 77]], '#8fc8ff', 8); H.ball(c - 66, c - 40, 15, 'pos'); H.ball(c + 78, c - 40, 10, 'neg'); H.ball(c + 44, c - 142, 10, 'neg');
    ctx.restore();
  }
});
