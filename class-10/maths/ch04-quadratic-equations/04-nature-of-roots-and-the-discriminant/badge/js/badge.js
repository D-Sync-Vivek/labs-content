BADGE.create({
  title: "ROOT JUDGE", class: 10, subject: 'Maths', chapter: 4, topic: 4, backLines: ["Nature of Roots and","the Discriminant"],
  formula: "D = b² − 4ac", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 84, c - 72], [c + 84, c - 102]], p.line, 12); H.line([[c, c - 87], [c - 30, c - 30], [c + 30, c - 30], [c, c - 87]], '#8a99a8', 10); H.ball(c - 58, c - 103, 24, 'neg'); H.ball(c + 58, c - 120, 17, 'pos');
    ctx.restore();
  }
});
