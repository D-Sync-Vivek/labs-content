BADGE.create({
  title: "COMET WATCHER", class: 6, subject: 'Physics', chapter: 12, topic: 3, backLines: ["The tail points","away from the Sun"],
  formula: "Halley: 76 years", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c + 28, c - 98], [c - 80, c - 40]], '#9fd0f0', 10); H.line([[c + 32, c - 88], [c - 62, c - 20]], '#9fd0f0', 10); H.line([[c + 22, c - 106], [c - 84, c - 68]], '#9fd0f0', 10); H.ball(c + 36, c - 98, 28, 'neg'); H.ball(c + 80, c - 134, 20, 'line'); H.ball(c + 34, c - 30, 10, 'pos'); H.ball(c + 62, c - 48, 6, 'pos');
    ctx.restore();
  }
});
