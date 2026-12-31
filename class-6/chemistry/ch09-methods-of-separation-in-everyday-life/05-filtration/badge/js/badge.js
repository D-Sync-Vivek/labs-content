BADGE.create({
  title: "FILTER MASTER", class: 6, subject: 'Chemistry', chapter: 9, topic: 5, backLines: ["Clear Water,","Clever Holes"],
  formula: "water runs, mud stays", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 82, c - 104], [c - 10, c - 22], [c - 10, c + 4]], p.line, 10); H.line([[c + 82, c - 104], [c + 10, c - 22], [c + 10, c + 4]], p.line, 10); H.line([[c - 54, c - 88], [c, c - 32], [c + 54, c - 88]], p.line, 5); [[-26, -78], [0, -72], [26, -78], [-12, -58], [12, -58]].forEach(q => H.ball(c + q[0], c + q[1], 10, 'neg')); [[0, 18]].forEach(q => H.ball(c + q[0], c + q[1], 9, 'pos'));
    ctx.restore();
  }
});
