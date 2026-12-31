BADGE.create({
  title: "THERMOMETER PRO", class: 6, subject: 'Physics', chapter: 7, topic: 4, backLines: ["Bulb in Water,","Eye Level"],
  formula: "−10 °C to 110 °C", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 72, c - 98], [c - 72, c - 16], [c + 72, c - 16], [c + 72, c - 98]], p.line, 9); H.line([[c - 62, c - 76], [c - 20, c - 76]], p.line, 6); H.line([[c + 20, c - 76], [c + 62, c - 76]], p.line, 6); H.line([[c, c - 150], [c, c - 48]], p.line, 17); H.ball(c, c - 44, 19, 'pos'); [-140, -124, -108].forEach(y => H.line([[c + 14, c + y], [c + 32, c + y]], p.line, 5));
    ctx.restore();
  }
});
