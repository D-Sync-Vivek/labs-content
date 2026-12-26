BADGE.create({
  title: "HYBRID FINDER", class: 11, subject: 'Chemistry', chapter: 4, topic: 5, backLines: ["Resonance","Hybrid"],
  formula: "4 ÷ 3 = 1.33", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line(Array.from({ length: 7 }, (_, i) => [c + 92 * Math.sin(i * Math.PI / 3), c - 72 - 92 * Math.cos(i * Math.PI / 3)]), p.line, 13); H.ring(c, c - 72, 52, p.line, 9);
    ctx.restore();
  }
});
