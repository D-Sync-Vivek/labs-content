BADGE.create({
  title: "THALI EXPLORER", class: 6, subject: 'Biology', chapter: 3, topic: 1, backLines: ["Field to","Thali"],
  formula: "crop → dish", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 74, 60, p.line, 9); H.ring(c, c - 74, 46, p.line, 4); H.ball(c - 20, c - 64, 15, 'neg'); H.ball(c + 20, c - 64, 15, 'pos'); H.ball(c, c - 96, 13, 'neg'); H.line([[c - 88, c - 8], [c - 88, c - 104]], p.line, 6); [-104, -86, -68].forEach(y => { H.ball(c - 97, c + y, 7, 'pos'); H.ball(c - 79, c + y, 7, 'pos'); }); H.line([[c + 88, c - 8], [c + 88, c - 104]], p.line, 6); [-104, -86, -68].forEach(y => { H.ball(c + 97, c + y, 7, 'pos'); H.ball(c + 79, c + y, 7, 'pos'); });
    ctx.restore();
  }
});
