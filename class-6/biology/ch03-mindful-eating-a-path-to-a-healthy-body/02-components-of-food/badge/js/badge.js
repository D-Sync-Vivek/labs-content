BADGE.create({
  title: "NUTRIENT FINDER", class: 6, subject: 'Biology', chapter: 3, topic: 2, backLines: ["Energy, Building,","Protection"],
  formula: "food = nutrients", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 92, c + 14], [c + 92, c + 14]], p.line, 8); [[-62, 58], [0, 104], [62, 34]].forEach(([x, h], i) => { H.line([[c + x - 20, c + 10], [c + x - 20, c + 10 - h], [c + x + 20, c + 10 - h], [c + x + 20, c + 10]], p.line, 8); H.ball(c + x, c - 16 - h, 13, i === 1 ? 'pos' : 'neg'); });
    ctx.restore();
  }
});
