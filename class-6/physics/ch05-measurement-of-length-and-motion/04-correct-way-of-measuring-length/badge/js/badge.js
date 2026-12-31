BADGE.create({
  title: "SCALE MASTER", class: 6, subject: 'Physics', chapter: 5, topic: 4, backLines: ["Start at Zero,","Look from Above"],
  formula: "end − start = length", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 92, c - 62], [c + 92, c - 62], [c + 92, c - 20], [c - 92, c - 20], [c - 92, c - 62]], p.line, 7); for (let i = 0; i < 9; i++) H.line([[c - 76 + i * 19, c - 62], [c - 76 + i * 19, c - (i % 4 ? 48 : 36)]], p.line, 6); H.line([[c - 76, c - 84], [c + 44, c - 84]], p.neg, 13); H.line([[c + 44, c - 92], [c + 72, c - 84], [c + 44, c - 76]], p.line, 6); H.ball(c + 72, c - 128, 13, 'pos'); H.line([[c + 72, c - 112], [c + 72, c - 92]], p.line, 5);
    ctx.restore();
  }
});
