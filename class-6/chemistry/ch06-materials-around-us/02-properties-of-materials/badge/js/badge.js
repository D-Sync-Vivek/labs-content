BADGE.create({
  title: "MATERIAL DETECTIVE", class: 6, subject: 'Chemistry', chapter: 6, topic: 2, backLines: ["Shine, Scratch,","Stir and See"],
  formula: "clear · blur · dark", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 70, c - 120], [c - 70, c - 30], [c + 10, c - 30], [c + 10, c - 120], [c - 70, c - 120]], p.line, 12); H.line([[c - 50, c - 62], [c - 14, c - 100]], '#8fd0f0', 9); H.line([[c + 14, c - 46], [c + 62, c + 2]], p.line, 17); H.ball(c - 30, c - 58, 12, 'neg'); H.ball(c + 52, c - 104, 18, 'pos');
    ctx.restore();
  }
});
