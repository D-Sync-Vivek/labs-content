BADGE.create({
  title: "GLAND TRACKER", class: 10, subject: 'Biology', chapter: 6, topic: 6, backLines: ["Hormones","Rule the Body"],
  formula: "gland → blood → organ", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 78, 46, p.line, 10); H.line([[c, c - 32], [c, c + 10]], p.line, 11); H.ball(c - 26, c - 92, 13, 'pos'); H.ball(c + 6, c - 104, 13, 'pos'); H.ball(c + 30, c - 70, 13, 'neg'); H.ball(c - 10, c - 56, 13, 'neg'); H.line([[c - 54, c + 10], [c + 54, c + 10]], '#8a99a8', 9);
    ctx.restore();
  }
});
