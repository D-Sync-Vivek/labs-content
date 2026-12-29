BADGE.create({
  title: "FOOD WEB RANGER", class: 10, subject: 'Biology', chapter: 13, topic: 2, backLines: ["Food chains and","food webs"],
  formula: "FOOD → EATER", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [[-66, -26, 66, -26], [-66, -26, 0, -78], [66, -26, 0, -78], [0, -78, -52, -134], [0, -78, 52, -134]].forEach(q => H.line([[c + q[0], c + q[1]], [c + q[2], c + q[3]]], p.line, 7)); [[-66, -26, 'pos'], [66, -26, 'pos'], [0, -78, 'line'], [-52, -134, 'neg'], [52, -134, 'neg']].forEach(q => H.ball(c + q[0], c + q[1], 17, q[2]));
    ctx.restore();
  }
});
