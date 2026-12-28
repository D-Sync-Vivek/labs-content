BADGE.create({
  title: "BUFFER BUILDER", class: 11, subject: 'Chemistry', chapter: 6, topic: 11, backLines: ["Buffer","Solutions"],
  formula: "pH = pKa + log(b ÷ a)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 148], [c + 84, c - 122], [c + 76, c - 62], [c, c - 18], [c - 76, c - 62], [c - 84, c - 122], [c, c - 148]], p.line, 12); H.line([[c - 40, c - 84], [c - 10, c - 56], [c + 44, c - 108]], '#4dd884', 13); H.ball(c - 124, c - 86, 15, 'pos'); H.ball(c + 124, c - 86, 15, 'neg');
    ctx.restore();
  }
});
