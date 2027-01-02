BADGE.create({
  title: "FIBRE FRIEND", class: 6, subject: 'Biology', chapter: 3, topic: 3, backLines: ["Fibre and Water,","a Good Team"],
  formula: "fibre + water", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ball(c - 52, c - 58, 34, 'neg'); H.line([[c - 52, c - 92], [c - 44, c - 118]], p.line, 8); [-68, -52, -36].forEach(x => H.line([[c + x, c - 76], [c + x + 6, c - 62], [c + x - 6, c - 50], [c + x, c - 38]], p.line, 5)); H.line([[c + 22, c - 104], [c + 32, c + 4], [c + 80, c + 4], [c + 90, c - 104]], p.line, 8); H.line([[c + 27, c - 62], [c + 85, c - 62]], p.line, 7);
    ctx.restore();
  }
});
