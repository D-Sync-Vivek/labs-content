BADGE.create({
  title: "PROTRACTOR PRO", class: 6, subject: 'Maths', chapter: 2, topic: 4, backLines: ["Measuring","angles"],
  formula: "half turn = 180°", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = []; for (let a = 0; a <= 180; a += 6) A.push([c + 84 * Math.cos(a * Math.PI / 180), c - 40 - 84 * Math.sin(a * Math.PI / 180)]); H.line([...A, A[0]], p.line, 8); for (let a = 30; a < 180; a += 30) { const x = Math.cos(a * Math.PI / 180), y = Math.sin(a * Math.PI / 180); H.line([[c + 80 * x, c - 40 - 80 * y], [c + 64 * x, c - 40 - 64 * y]], '#8a99a8', 6); } H.line([[c, c - 40], [c + 58, c - 40]], p.line, 6); H.line([[c, c - 40], [c + 29, c - 90]], p.line, 6); H.ball(c, c - 40, 12, 'pos');
    ctx.restore();
  }
});
