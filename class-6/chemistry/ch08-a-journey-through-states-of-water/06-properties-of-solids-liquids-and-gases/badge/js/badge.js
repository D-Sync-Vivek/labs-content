BADGE.create({
  title: "SHAPE SHIFTER", class: 6, subject: 'Chemistry', chapter: 8, topic: 6, backLines: ["Stay, Flow","or Fill It All"],
  formula: "solid, liquid, gas", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 88, c - 62], [c - 46, c - 62], [c - 46, c - 22], [c - 88, c - 22], [c - 88, c - 62]], p.line, 9); H.line([[c - 26, c - 82], [c - 26, c - 20], [c + 26, c - 20], [c + 26, c - 82]], p.line, 9); H.line([[c - 20, c - 48], [c + 20, c - 48]], p.line, 7); [[-10, -34], [10, -34]].forEach(q => H.ball(c + q[0], c + q[1], 7, 'neg')); H.ring(c + 68, c - 50, 26, p.line, 9); H.line([[c + 68, c - 24], [c + 64, c - 14]], p.line, 6); H.ball(c - 67, c - 42, 9, 'pos'); H.line([[c - 60, c - 112], [c, c - 132], [c + 60, c - 112]], p.line, 9); H.ball(c, c - 108, 9, 'pos');
    ctx.restore();
  }
});
