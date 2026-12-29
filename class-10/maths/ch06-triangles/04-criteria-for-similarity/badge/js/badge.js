BADGE.create({
  title: "CRITERIA CAPTAIN", class: 10, subject: 'Maths', chapter: 6, topic: 4, backLines: ["Three ways","to be similar"],
  formula: "AAA · SSS · SAS", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 80, c - 44], [c + 78, c - 44], [c - 18, c - 156], [c - 80, c - 44]], p.line, 11); H.line([[c - 1, c - 44], [c - 49, c - 100]], '#8a99a8', 9); H.ball(c - 80, c - 44, 13, 'pos'); H.ball(c - 1, c - 44, 10, 'neg'); H.ball(c + 78, c - 44, 11, 'neg'); H.ball(c - 49, c - 100, 10, 'line'); H.ball(c - 18, c - 156, 11, 'line');
    ctx.restore();
  }
});
