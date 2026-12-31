BADGE.create({
  title: "FREEZE MASTER", class: 6, subject: 'Chemistry', chapter: 8, topic: 2, backLines: ["It Melts, It Freezes:","Still the Same Water"],
  formula: "ice ⇄ water at 0 °C", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a), y = Math.sin(a), cy = c - 78; H.line([[c, cy], [c + 56 * x, cy + 56 * y]], p.line, 9); H.line([[c + 34 * x - 14 * y, cy + 34 * y + 14 * x], [c + 26 * x, cy + 26 * y], [c + 34 * x + 14 * y, cy + 34 * y - 14 * x]], p.line, 6); H.ball(c + 58 * x, cy + 58 * y, 7, i % 2 ? 'neg' : 'pos'); } H.ball(c, c - 78, 12, 'neg');
    ctx.restore();
  }
});
