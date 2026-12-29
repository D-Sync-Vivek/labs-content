BADGE.create({
  title: "TANGENT TWIN", class: 10, subject: 'Maths', chapter: 10, topic: 4, backLines: ["Two equal","tangents"],
  formula: "PA = PB", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 100, 44, '#8fc8ff', 9); const y = c - 10, d = 90, t = Math.acos(44 / d), X = 44 * Math.sin(t), Y = c - 100 + 44 * Math.cos(t); H.line([[c, y], [c - X, Y]], p.line, 10); H.line([[c, y], [c + X, Y]], p.line, 10); H.ball(c - X, Y, 12, 'pos'); H.ball(c + X, Y, 12, 'pos'); H.ball(c, y, 14, 'neg'); H.ball(c, c - 100, 7, 'neg');
    ctx.restore();
  }
});
