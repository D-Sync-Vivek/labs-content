BADGE.create({
  title: "DIPOLE DETECTIVE", class: 11, subject: 'Chemistry', chapter: 4, topic: 6, backLines: ["Dipole","Moment"],
  formula: "μ = Q × r", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 60, c - 74], [c + 60, c - 74]], p.line, 14); H.ball(c - 76, c - 74, 40, 'pos'); H.ball(c + 72, c - 74, 58, 'neg'); H.line([[c - 80, c + 6], [c + 84, c + 6]], p.line, 9); H.line([[c + 56, c - 12], [c + 86, c + 6], [c + 56, c + 24]], p.line, 9);
    ctx.restore();
  }
});
