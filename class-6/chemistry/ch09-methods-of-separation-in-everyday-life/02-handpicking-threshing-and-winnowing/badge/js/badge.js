BADGE.create({
  title: "WINNOWING WIZARD", class: 6, subject: 'Chemistry', chapter: 9, topic: 2, backLines: ["Husk, Fly Away!","Grain, Stay Here!"],
  formula: "husk ≠ grain", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 34], [c, c - 104]], p.line, 9); [[-1, -52], [1, -52], [-1, -76], [1, -76], [-1, -100], [1, -100]].forEach(q => H.line([[c, c + q[1]], [c + q[0] * 24, c + q[1] - 18]], p.line, 11)); H.line([[c, c - 104], [c, c - 130]], p.line, 11); [[-92, -98, -52], [-96, -74, -56], [-92, -50, -52]].forEach(q => H.line([[c + q[0], c + q[1]], [c + q[2], c + q[1]]], p.line, 6)); [[62, -96], [86, -78], [66, -56]].forEach(q => H.ball(c + q[0], c + q[1], 7, 'neg'));
    ctx.restore();
  }
});
