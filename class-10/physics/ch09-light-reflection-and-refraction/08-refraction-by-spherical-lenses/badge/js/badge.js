BADGE.create({
  title: "FOCUS FINDER", class: 10, subject: 'Physics', chapter: 9, topic: 8, backLines: ["Spherical Lenses","and their Focus"],
  formula: "convex +f, concave −f", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    for (const y of [-52, 0, 52]) H.line([[c - 120, c - 100 + y], [c - 20, c - 100 + y], [c + 100, c - 100 - y * .06]], '#ffb02e', 8); H.line([[c - 20, c - 188], [c + 2, c - 145], [c + 8, c - 100], [c + 2, c - 55], [c - 20, c - 12], [c - 42, c - 55], [c - 48, c - 100], [c - 42, c - 145], [c - 20, c - 188]], p.line, 9); H.ball(c + 100, c - 100, 15, 'pos');
    ctx.restore();
  }
});
