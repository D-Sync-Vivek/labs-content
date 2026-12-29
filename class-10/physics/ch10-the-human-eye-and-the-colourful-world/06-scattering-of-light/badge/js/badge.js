BADGE.create({
  title: "SKY PAINTER", class: 10, subject: 'Physics', chapter: 10, topic: 6, backLines: ["Scattering","of Light"],
  formula: "small → blue", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 122, c - 74], [c - 30, c - 74]], p.line, 10); const n = 8; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n + .2; H.line([[c + 34 * Math.cos(a), c - 74 + 34 * Math.sin(a)], [c + 66 * Math.cos(a), c - 74 + 66 * Math.sin(a)]], '#3f8dff', 8); } H.line([[c + 78, c - 74], [c + 122, c - 74]], '#e2553d', 10); H.ball(c, c - 74, 18, 'pos');
    ctx.restore();
  }
});
