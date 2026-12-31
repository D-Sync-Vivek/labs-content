BADGE.create({
  title: "MOON WALKER", class: 6, subject: 'Physics', chapter: 12, topic: 4, backLines: ["One Side Lit,","Always"],
  formula: "jump × 6", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 58, 62, p.line, 7); for (let y = -56; y <= 56; y += 8) { const w = Math.sqrt(59 * 59 - y * y); H.line([[c + 1, c - 58 + y], [c + w, c - 58 + y]], p.line, 9); } H.ball(c + 26, c - 82, 11, 'neg'); H.ball(c + 36, c - 42, 8, 'neg'); H.ball(c + 14, c - 28, 6, 'neg');
    ctx.restore();
  }
});
