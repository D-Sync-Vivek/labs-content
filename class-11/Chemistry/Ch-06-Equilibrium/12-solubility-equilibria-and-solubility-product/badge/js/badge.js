BADGE.create({
  title: "GOLDEN RAIN MAKER", class: 11, subject: 'Chemistry', chapter: 6, topic: 12, backLines: ["Solubility","Product"],
  formula: "Ksp = [Ag⁺][Cl⁻]", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 92, c - 148], [c - 92, c - 18], [c + 92, c - 18], [c + 92, c - 148]], p.line, 11); [[-60, -34], [-20, -34], [20, -34], [60, -34], [-40, -58], [0, -58], [40, -58]].forEach(q => H.ball(c + q[0], c + q[1], 12, 'e')); H.ball(c - 46, c - 112, 14, 'pos'); H.ball(c + 6, c - 124, 14, 'neg'); H.ball(c + 52, c - 104, 14, 'pos');
    ctx.restore();
  }
});
