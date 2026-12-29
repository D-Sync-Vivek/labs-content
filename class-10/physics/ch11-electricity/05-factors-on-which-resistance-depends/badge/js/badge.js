BADGE.create({
  title: "WIRE DESIGNER", class: 10, subject: 'Physics', chapter: 11, topic: 5, backLines: ["Long and thin","resists most"],
  formula: "R = ρ l / A", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 80, c - 84], [c - 50, c - 84], [c - 38, c - 116], [c - 14, c - 52], [c + 10, c - 116], [c + 34, c - 52], [c + 46, c - 84], [c + 80, c - 84]], p.line, 10); H.ball(c - 82, c - 84, 13, 'pos'); H.ball(c + 82, c - 84, 13, 'neg'); H.line([[c - 60, c - 20], [c + 60, c - 20]], p.line, 5);
    ctx.restore();
  }
});
