BADGE.create({
  title: "ENERGY AND BALANCE", class: 11, subject: 'Chemistry', chapter: 6, topic: 6, backLines: ["K, Q and the","Gibbs Energy"],
  formula: "ΔG = RT ln(Q ÷ K)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 118, c - 34], [c + 118, c - 118]], p.line, 12); H.line([[c, c - 76], [c - 34, c - 16], [c + 34, c - 16], [c, c - 76]], p.line, 9); H.ball(c - 88, c - 72, 23, 'pos'); H.ball(c + 84, c - 134, 15, 'neg');
    ctx.restore();
  }
});
