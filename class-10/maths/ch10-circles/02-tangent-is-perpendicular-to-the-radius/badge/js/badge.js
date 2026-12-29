BADGE.create({
  title: "RIGHT-ANGLE RANGER", class: 10, subject: 'Maths', chapter: 10, topic: 2, backLines: ["Tangent and","radius"],
  formula: "OP ⊥ tangent", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 94, 42, '#8a99a8', 8); H.line([[c - 78, c - 48], [c + 78, c - 48]], p.line, 10); H.line([[c, c - 94], [c, c - 52]], p.line, 8); H.line([[c, c - 74], [c + 26, c - 74], [c + 26, c - 48]], p.line, 5); H.ball(c, c - 94, 9, 'neg'); H.ball(c, c - 48, 9, 'pos');
    ctx.restore();
  }
});
