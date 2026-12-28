BADGE.create({
  title: "BORDER GUARD", class: 11, subject: 'Chemistry', chapter: 5, topic: 1, backLines: ["Thermodynamic","Systems"],
  formula: "system + rest = all", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 70, c - 134], [c - 70, c - 18], [c + 70, c - 18], [c + 70, c - 134], [c - 70, c - 134]], p.line, 14); H.ball(c - 26, c - 58, 22, 'pos'); H.ball(c + 26, c - 92, 22, 'neg'); H.line([[c + 84, c - 76], [c + 132, c - 76]], p.line, 10); H.line([[c + 114, c - 94], [c + 134, c - 76], [c + 114, c - 58]], p.line, 10);
    ctx.restore();
  }
});
