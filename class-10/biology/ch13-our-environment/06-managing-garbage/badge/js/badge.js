BADGE.create({
  title: "WASTE WIZARD", class: 10, subject: 'Biology', chapter: 13, topic: 6, backLines: ["Managing","garbage"],
  formula: "USE IT AGAIN", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const T = (a, b) => H.line([a, b], p.line, 11), Q = [[c, c - 150], [c + 58, c - 50], [c - 58, c - 50]], m = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; for (let i = 0; i < 3; i++) { const a = Q[i], b = Q[(i + 1) % 3]; T(m(a, b, .16), m(a, b, .8)); H.ball(m(a, b, .84)[0], m(a, b, .84)[1], 12, i === 1 ? 'neg' : 'pos'); }
    ctx.restore();
  }
});
