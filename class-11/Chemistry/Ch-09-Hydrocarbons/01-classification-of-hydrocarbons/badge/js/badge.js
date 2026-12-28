BADGE.create({
  title: "FAMILY FINDER", class: 11, subject: 'Chemistry', chapter: 9, topic: 1, backLines: ["Hydrocarbon","Families"],
  formula: "CₙH₂ₙ₊₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 40, c - 6], [c - 34, c - 146], [c + 34, c - 146], [c + 40, c - 6], [c - 40, c - 6]], p.line, 9); for (const y of [-116, -84, -52]) { H.line([[c - 36, c + y], [c + 36, c + y]], p.line, 6); H.line([[c + 37, c + y], [c + 92, c + y]], p.line, 6); } H.ball(c + 100, c - 116, 11, 'e'); H.ball(c + 100, c - 84, 13, 'pos'); H.ball(c + 100, c - 52, 15, 'neg'); H.line([[c - 96, c - 30], [c - 40, c - 30]], p.line, 9);
    ctx.restore();
  }
});
