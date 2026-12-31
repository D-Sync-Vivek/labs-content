BADGE.create({
  title: "ANGLE DETECTIVE", class: 6, subject: 'Maths', chapter: 2, topic: 5, backLines: ["Five types","of angles"],
  formula: "both sides = 360°", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const P = (a, R) => [c + R * Math.cos(a * Math.PI / 180), c - 78 - R * Math.sin(a * Math.PI / 180)], A = []; for (let a = 60; a <= 360; a += 6) A.push(P(a, 40)); H.line(A, '#8a99a8', 9); H.line([P(0, 82), [c, c - 78], P(60, 82)], p.line, 11); H.ball(c, c - 78, 14, 'pos'); H.ball(...P(0, 82), 10, 'neg'); H.ball(...P(60, 82), 10, 'neg');
    ctx.restore();
  }
});
