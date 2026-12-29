BADGE.create({
  title: "PAIR MATCHER", class: 10, subject: 'Maths', chapter: 3, topic: 1, backLines: ["One pair (x, y),","two true equations"],
  formula: "ax + by = c", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c - 30, c - 82, 50, p.line, 9); H.ring(c + 30, c - 82, 50, p.line, 9); H.ball(c, c - 82, 17, 'pos'); H.ball(c - 56, c - 82, 9, 'neg'); H.ball(c + 56, c - 82, 9, 'neg');
    ctx.restore();
  }
});
