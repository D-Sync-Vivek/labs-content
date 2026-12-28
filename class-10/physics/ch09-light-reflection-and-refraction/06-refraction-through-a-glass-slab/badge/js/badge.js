BADGE.create({
  title: "LIGHT BENDER", class: 10, subject: 'Physics', chapter: 9, topic: 6, backLines: ["Refraction through","a glass slab"],
  formula: "e = i", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 120, c - 86], [c + 120, c - 86], [c + 120, c - 6], [c - 120, c - 6], [c - 120, c - 86]], p.line, 10); H.line([[c - 96, c - 150], [c - 32, c - 86], [c + 4, c - 6], [c + 54, c + 44]], p.pos, 11); [-126, -108, -66, -48].forEach(y => H.ball(c - 32, c + y, 4, 'neg'));
    ctx.restore();
  }
});
