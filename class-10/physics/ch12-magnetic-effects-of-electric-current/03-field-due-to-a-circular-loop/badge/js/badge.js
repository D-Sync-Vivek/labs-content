BADGE.create({
  title: "LOOP NAVIGATOR", class: 10, subject: 'Physics', chapter: 12, topic: 3, backLines: ["Circular loop","N and S faces"],
  formula: "B = μ₀NI / 2R", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = []; for (let i = 0; i <= 44; i++) { const t = i / 44 * 2 * Math.PI; A.push([c + Math.cos(t) * 34, c - 56 + Math.sin(t) * 78]); } H.line([[c - 104, c - 56], [c + 92, c - 56]], '#8fc8ff', 8); [-1, 1].forEach(s => { const B = []; for (let i = 0; i <= 20; i++) { const u = i / 20 * 2 - 1; B.push([c + u * 92, c - 56 + s * (26 + 34 * u * u)]); } H.line(B, '#8fc8ff', 6); }); H.line(A, '#e08a4a', 13); H.line([[c + 80, c - 72], [c + 106, c - 56], [c + 80, c - 40]], '#8fc8ff', 8); H.ball(c + 34, c - 56, 10, 'pos'); H.ball(c - 34, c - 56, 10, 'neg');
    ctx.restore();
  }
});
