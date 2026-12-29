BADGE.create({
  title: "BRANCH BOSS", class: 10, subject: 'Physics', chapter: 11, topic: 6, backLines: ["Series: add R","Parallel: add 1/R"],
  formula: "1/R = 1/R₁ + 1/R₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 88, c - 84], [c - 48, c - 84]], p.line, 9); H.line([[c + 48, c - 84], [c + 88, c - 84]], p.line, 9); H.line([[c - 48, c - 126], [c - 48, c - 42], [c + 48, c - 42], [c + 48, c - 126], [c - 48, c - 126]], p.line, 9); H.ball(c, c - 126, 20, 'pos'); H.ball(c, c - 42, 20, 'neg'); H.ball(c - 48, c - 84, 9, 'gold'); H.ball(c + 48, c - 84, 9, 'gold');
    ctx.restore();
  }
});
