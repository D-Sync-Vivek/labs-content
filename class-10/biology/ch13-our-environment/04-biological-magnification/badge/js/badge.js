BADGE.create({
  title: "POISON DETECTIVE", class: 10, subject: 'Biology', chapter: 13, topic: 4, backLines: ["Biological","magnification"],
  formula: "TOP = MOST POISON", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [[-60, 1], [-20, 2], [20, 4], [60, 7]].forEach(([x, n], i) => { H.line([[c + x - 15, c - 30], [c + x + 15, c - 30]], p.line, 6); for (let k = 0; k < n; k++) H.ball(c + x, c - 42 - k * 15, 7, i === 3 ? 'neg' : 'pos'); });
    ctx.restore();
  }
});
