BADGE.create({
  title: "BODY HEAT EXPERT", class: 6, subject: 'Physics', chapter: 7, topic: 6, backLines: ["Body","Temperature"],
  formula: "37.0 °C = 98.6 °F", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 92, c - 40], [c + 92, c - 40]], p.line, 7); [-80, -40, 0, 40, 80].forEach(x => H.line([[c + x, c - 40], [c + x, c - 28]], p.line, 6)); [[-60, 1], [-20, 2], [20, 3], [60, 1]].forEach(([x, n]) => { for (let i = 0; i < n; i++) H.ball(c + x, c - 58 - i * 32, 14, x === 20 ? 'neg' : 'pos'); });
    ctx.restore();
  }
});
