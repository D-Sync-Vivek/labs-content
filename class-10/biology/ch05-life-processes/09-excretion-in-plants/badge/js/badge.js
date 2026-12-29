BADGE.create({
  title: "GREEN WASTE DETECTIVE", class: 10, subject: 'Biology', chapter: 5, topic: 9, backLines: ["No kidneys,","many ways out"],
  formula: "O₂, CO₂, H₂O out", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 18], [c, c - 96]], p.line, 11); H.line([[c, c - 96], [c - 50, c - 104], [c - 74, c - 146], [c - 30, c - 142], [c, c - 96]], p.line, 10); H.line([[c, c - 72], [c + 50, c - 80], [c + 74, c - 122], [c + 30, c - 118], [c, c - 72]], p.line, 10); H.ball(c - 26, c - 172, 11, 'neg'); H.ball(c + 2, c - 150, 9, 'neg'); H.ball(c + 34, c - 156, 11, 'pos'); H.line([[c - 46, c - 18], [c + 46, c - 18]], '#8a99a8', 9);
    ctx.restore();
  }
});
