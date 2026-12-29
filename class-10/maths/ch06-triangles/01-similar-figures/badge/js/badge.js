BADGE.create({
  title: "SHAPE KEEPER", class: 10, subject: 'Maths', chapter: 6, topic: 1, backLines: ["Same shape,","any size"],
  formula: "new ÷ old = k", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const S = (x, y, k, col, w) => H.line([[c + x, c + y], [c + x + 60 * k, c + y], [c + x + 48 * k, c + y - 44 * k], [c + x + 14 * k, c + y - 56 * k], [c + x, c + y]], col, w); S(-84, -34, .85, '#8a99a8', 8); S(-16, -34, 1.7, p.line, 11); H.ball(c - 84, c - 34, 9, 'neg'); H.ball(c - 16, c - 34, 9, 'neg'); H.ball(c - 33, c - 34, 9, 'pos'); H.ball(c + 86, c - 34, 9, 'pos');
    ctx.restore();
  }
});
