BADGE.create({
  title: "WISE CHOOSER", class: 6, subject: 'Chemistry', chapter: 6, topic: 5, backLines: ["First the Job,","Then the Material"],
  formula: "job → material", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 88, c - 76], [c - 72, c - 112], [c - 38, c - 136], [c, c - 144], [c + 38, c - 136], [c + 72, c - 112], [c + 88, c - 76]], p.line, 11); H.line([[c - 88, c - 76], [c - 44, c - 90], [c, c - 76], [c + 44, c - 90], [c + 88, c - 76]], p.line, 9); H.line([[c, c - 144], [c, c - 32], [c + 14, c - 18], [c + 28, c - 32]], p.line, 9); [[-62, -44], [-34, -58], [48, -56], [74, -40]].forEach(q => H.ball(c + q[0], c + q[1], 8, 'neg'));
    ctx.restore();
  }
});
