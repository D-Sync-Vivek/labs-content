BADGE.create({
  title: "CARBON BUILDER", class: 11, subject: 'Chemistry', chapter: 8, topic: 1, backLines: ["Tetravalence","and Shapes"],
  formula: "sp³ sp² sp", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [[0, -62], [-70, 34], [70, 34], [0, 22]].forEach(q => H.line([[c, c - 78], [c + q[0], c - 78 + q[1]]], p.line, 9)); H.ball(c, c - 140, 17, 'e'); H.ball(c - 72, c - 42, 17, 'e'); H.ball(c + 72, c - 42, 17, 'e'); H.ball(c, c - 38, 17, 'e'); H.ball(c, c - 80, 30, 'neg');
    ctx.restore();
  }
});
