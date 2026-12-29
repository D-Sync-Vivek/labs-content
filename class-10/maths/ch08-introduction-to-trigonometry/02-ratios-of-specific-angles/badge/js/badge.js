BADGE.create({
  title: "KEEPER OF EXACT VALUES", class: 10, subject: 'Maths', chapter: 8, topic: 2, backLines: ["Ratios of","special angles"],
  formula: "sin 60° = √3/2", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 80, c - 30], [c + 80, c - 30], [c, c - 168], [c - 80, c - 30]], p.line, 11); H.line([[c, c - 30], [c, c - 168]], '#ffd35a', 9); H.line([[c, c - 52], [c + 22, c - 52], [c + 22, c - 30]], '#8fc8ff', 7); H.line(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * 1.047; return [c - 80 + 42 * Math.cos(t), c - 30 - 42 * Math.sin(t)]; }), '#7fe0a8', 8); H.ball(c - 80, c - 30, 14, 'pos'); H.ball(c + 80, c - 30, 14, 'neg'); H.ball(c, c - 168, 14, 'pos');
    ctx.restore();
  }
});
