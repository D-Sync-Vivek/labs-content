BADGE.create({
  title: "SEGMENT SLICER", class: 10, subject: 'Maths', chapter: 11, topic: 3, backLines: ["Area of","a segment"],
  formula: "sector − triangle", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const Y = c - 62, A = (a, b, R) => Array.from({ length: 31 }, (_, i) => { const t = (a + (b - a) * i / 30) * Math.PI / 180; return [c + R * Math.cos(t), Y - R * Math.sin(t)]; }); H.line(A(145, 395, 68), '#8a99a8', 6); H.line(A(35, 145, 68), p.line, 14); H.line([[c - 56, Y - 39], [c + 56, Y - 39]], p.line, 11); H.line([[c - 56, Y - 39], [c, Y], [c + 56, Y - 39]], '#8fc8ff', 6); H.ball(c, Y, 11, 'neg'); H.ball(c - 56, Y - 39, 12, 'pos'); H.ball(c + 56, Y - 39, 12, 'pos');
    ctx.restore();
  }
});
