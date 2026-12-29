BADGE.create({
  title: "RAINBOW MAKER", class: 10, subject: 'Physics', chapter: 10, topic: 4, backLines: ["Dispersion of","White Light"],
  formula: "V I B G Y O R", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 20, c - 146], [c - 86, c - 34], [c + 46, c - 34], [c - 20, c - 146]], p.line, 11); H.line([[c - 128, c - 66], [c - 50, c - 94]], p.line, 8); [['#e53935', -78], ['#f6a821', -62], ['#3fae4a', -46], ['#2f7fe0', -30], ['#7a3fd0', -14]].forEach(([q, y]) => H.line([[c + 14, c - 92], [c + 124, c + y]], q, 7));
    ctx.restore();
  }
});
