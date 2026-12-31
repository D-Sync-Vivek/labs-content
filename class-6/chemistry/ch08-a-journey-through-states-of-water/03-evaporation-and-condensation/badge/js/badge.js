BADGE.create({
  title: "VAPOUR CATCHER", class: 6, subject: 'Chemistry', chapter: 8, topic: 3, backLines: ["Into the Air","And Back as Drops"],
  formula: "liquid ⇄ vapour", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 70, c - 38], [c + 70, c - 38]], p.line, 10); for (const x of [-44, 0]) { H.line([[c + x, c - 50], [c + x - 9, c - 72], [c + x + 9, c - 92], [c + x, c - 118]], p.line, 7); H.line([[c + x - 12, c - 106], [c + x, c - 122], [c + x + 12, c - 106]], p.line, 7); } H.ball(c + 44, c - 112, 10, 'neg'); H.ball(c + 60, c - 86, 9, 'neg'); H.ball(c + 40, c - 62, 12, 'neg'); H.ball(c - 22, c - 38, 9, 'pos'); H.ball(c + 26, c - 38, 9, 'pos');
    ctx.restore();
  }
});
