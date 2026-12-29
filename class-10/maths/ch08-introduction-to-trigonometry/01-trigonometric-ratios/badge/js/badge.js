BADGE.create({
  title: "RATIO ARCHITECT", class: 10, subject: 'Maths', chapter: 8, topic: 1, backLines: ["Trigonometric","ratios"],
  formula: "tan A = sin A / cos A", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 82, c - 34], [c + 66, c - 34], [c + 66, c - 146], [c - 82, c - 34]], p.line, 11); H.line([[c + 44, c - 34], [c + 44, c - 56], [c + 66, c - 56]], '#8fc8ff', 7); H.line(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * .647; return [c - 82 + 48 * Math.cos(t), c - 34 - 48 * Math.sin(t)]; }), '#7fe0a8', 8); H.ball(c - 82, c - 34, 15, 'pos'); H.ball(c + 66, c - 34, 12, 'neg'); H.ball(c + 66, c - 146, 12, 'neg');
    ctx.restore();
  }
});
