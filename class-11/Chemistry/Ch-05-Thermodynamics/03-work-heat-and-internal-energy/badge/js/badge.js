BADGE.create({
  title: "PISTON MASTER", class: 11, subject: 'Chemistry', chapter: 5, topic: 3, backLines: ["Work, Heat","and Energy"],
  formula: "w = −p ΔV", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 78, c - 140], [c - 78, c - 14], [c + 78, c - 14], [c + 78, c - 140]], p.line, 14); H.line([[c - 66, c - 88], [c + 66, c - 88]], p.line, 18); H.line([[c, c - 92], [c, c - 150]], p.line, 12); H.ball(c - 36, c - 44, 14, 'pos'); H.ball(c + 4, c - 56, 14, 'neg'); H.ball(c + 42, c - 38, 14, 'pos');
    ctx.restore();
  }
});
