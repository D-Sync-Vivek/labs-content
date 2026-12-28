BADGE.create({
  title: "MIRROR ENGINEER", class: 10, subject: 'Physics', chapter: 9, topic: 4, backLines: ["Uses of","spherical mirrors"],
  formula: "Lamp at F", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = []; for (let i = -10; i <= 10; i++) A.push([c - 96 + i * i * .5, c - 56 + i * 8.4]); H.line(A, p.line, 13); [-60, -24, 24, 60].forEach(y => H.line([[c - 58, c - 56], [c - 84 + Math.abs(y) * .3, c - 56 + y], [c + 118, c - 56 + y]], '#ffd35a', 6)); H.ball(c - 50, c - 56, 17, 'pos');
    ctx.restore();
  }
});
