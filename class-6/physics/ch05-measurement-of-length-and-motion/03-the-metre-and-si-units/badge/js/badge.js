BADGE.create({
  title: "METRE MASTER", class: 6, subject: 'Physics', chapter: 5, topic: 3, backLines: ["One Metre","for All"],
  formula: "1 m = 100 cm", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 100, c - 30], [c + 100, c - 30], [c + 100, c - 84], [c - 100, c - 84], [c - 100, c - 30]], p.line, 8); [-80, -60, -40, -20, 0, 20, 40, 60, 80].forEach((x, i) => H.line([[c + x, c - 84], [c + x, c - (i === 4 ? 48 : 64)]], p.line, 6)); H.ball(c - 100, c - 108, 9, 'neg'); H.ball(c + 100, c - 108, 9, 'neg'); H.line([[c - 84, c - 108], [c + 84, c - 108]], p.line, 5);
    ctx.restore();
  }
});
