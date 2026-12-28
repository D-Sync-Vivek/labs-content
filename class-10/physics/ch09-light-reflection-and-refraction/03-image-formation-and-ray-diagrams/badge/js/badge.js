BADGE.create({
  title: "MIRROR MAPPER", class: 10, subject: 'Physics', chapter: 9, topic: 3, backLines: ["Image formation","and ray diagrams"],
  formula: "R = 2f", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = []; for (let i = -10; i <= 10; i++) A.push([c + 92 - i * i * .42, c - 50 + i * 9]); H.line(A, p.line, 13); H.line([[c - 120, c - 50], [c + 92, c - 50]], '#8a99a8', 5); H.line([[c - 110, c - 100], [c + 80, c - 100], [c - 40, c - 10]], p.neg, 8); H.ball(c + 18, c - 50, 12, 'pos'); H.ball(c - 56, c - 50, 12, 'neg');
    ctx.restore();
  }
});
