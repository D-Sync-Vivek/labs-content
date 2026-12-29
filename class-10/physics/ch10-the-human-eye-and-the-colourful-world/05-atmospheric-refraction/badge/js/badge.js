BADGE.create({
  title: "STAR WATCHER", class: 10, subject: 'Physics', chapter: 10, topic: 5, backLines: ["Atmospheric","Refraction"],
  formula: "2 min + 2 min = 4 min", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 118, c - 34], [c + 118, c - 34]], p.line, 9); H.ring(c + 44, c - 78, 27, '#f6a821', 9); const q = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 15 : 38; q.push([c - 56 + R * Math.cos(a), c - 100 + R * Math.sin(a)]); } H.line(q, p.line, 8); H.ball(c + 44, c - 78, 14, 'pos');
    ctx.restore();
  }
});
