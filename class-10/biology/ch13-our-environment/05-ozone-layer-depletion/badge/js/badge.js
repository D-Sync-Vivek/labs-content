BADGE.create({
  title: "OZONE GUARDIAN", class: 10, subject: 'Biology', chapter: 13, topic: 5, backLines: ["Ozone layer","depletion"],
  formula: "O + O₂ → O₃", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = (R, a, b) => Array.from({ length: 31 }, (_, i) => { const t = (a + (b - a) * i / 30) * Math.PI / 180; return [c + R * Math.cos(t), c - 44 - R * Math.sin(t)]; }); H.ball(c, c - 58, 24, 'pos'); H.line(A(66, 8, 172), p.line, 12); [[-46, -140], [0, -156], [46, -140]].forEach(([x, y]) => H.line([[c + x * 1.25, c + y - 8], [c + x * .98, c + y + 22]], '#f0a020', 7));
    ctx.restore();
  }
});
