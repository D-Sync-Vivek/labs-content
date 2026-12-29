BADGE.create({
  title: "FORM FINDER", class: 10, subject: 'Maths', chapter: 4, topic: 1, backLines: ["Standard Form of","a Quadratic Equation"],
  formula: "ax² + bx + c = 0", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const R = (x, y, w, h, k) => H.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y], [x + w, y]], k, 11); R(c - 108, c - 152, 96, 96, '#5fc8ff'); R(c + 14, c - 152, 32, 96, '#7fe0a8'); R(c + 74, c - 88, 32, 32, '#ffb02e');
    ctx.restore();
  }
});
