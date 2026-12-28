BADGE.create({
  title: "RING MASTER", class: 11, subject: 'Chemistry', chapter: 9, topic: 5, backLines: ["Aromatic","Rings"],
  formula: "C₆H₆", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const q = [0, 1, 2, 3, 4, 5, 6].map(i => [c + 66 * Math.sin(i * Math.PI / 3), c - 78 - 66 * Math.cos(i * Math.PI / 3)]); H.line(q, p.line, 10); H.ring(c, c - 78, 36, p.line, 7); q.slice(0, 6).forEach((a, i) => H.ball(a[0], a[1], 15, i ? 'neg' : 'pos'));
    ctx.restore();
  }
});
