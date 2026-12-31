BADGE.create({
  title: "SIEVE STAR", class: 6, subject: 'Chemistry', chapter: 9, topic: 3, backLines: ["Small Falls,","Large Stays"],
  formula: "size and holes", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 92, c - 86], [c - 78, c - 48], [c + 78, c - 48], [c + 92, c - 86]], p.line, 10); [-52, -26, 0, 26, 52].forEach(x => H.line([[c + x, c - 56], [c + x, c - 40]], p.line, 6)); [[-48, -78], [0, -80], [48, -78]].forEach(q => H.ball(c + q[0], c + q[1], 19, 'pos')); [[-39, -22], [-13, -8], [13, -20], [39, -6], [-26, 8], [26, 10]].forEach(q => H.ball(c + q[0], c + q[1], 7, 'neg'));
    ctx.restore();
  }
});
