BADGE.create({
  title: "SHAPE PREDICTOR", class: 11, subject: 'Chemistry', chapter: 4, topic: 7, backLines: ["VSEPR","Theory"],
  formula: "109.5°", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 74], [c, c - 146]], p.line, 11); H.line([[c, c - 74], [c - 84, c - 20]], p.line, 11); H.line([[c, c - 74], [c + 84, c - 20]], p.line, 11); H.line([[c, c - 74], [c + 14, c + 14]], p.line, 11); H.ball(c, c - 74, 40, 'neg'); H.ball(c, c - 148, 25, 'pos'); H.ball(c - 86, c - 18, 25, 'pos'); H.ball(c + 86, c - 18, 25, 'pos'); H.ball(c + 14, c + 16, 25, 'pos');
    ctx.restore();
  }
});
