BADGE.create({
  title: "CIRCUIT READER", class: 10, subject: 'Physics', chapter: 11, topic: 3, backLines: ["Follow the path","from + to −"],
  formula: "+ → key → bulb → −", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 12, c - 140], [c - 76, c - 140], [c - 76, c - 28], [c - 30, c - 28]], p.line, 9); H.line([[c + 12, c - 140], [c + 76, c - 140], [c + 76, c - 28], [c + 30, c - 28]], p.line, 9); H.line([[c - 12, c - 122], [c - 12, c - 158]], p.line, 14); H.line([[c + 12, c - 106], [c + 12, c - 174]], p.line, 7); H.ring(c, c - 28, 30, p.line, 8); H.ball(c, c - 28, 15, 'gold');
    ctx.restore();
  }
});
