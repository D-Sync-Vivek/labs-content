BADGE.create({
  title: "SAFETY SCOUT", class: 11, subject: 'Chemistry', chapter: 9, topic: 6, backLines: ["Toxicity","and Safety"],
  formula: "C₂₀H₁₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const h = (x, y) => { const q = [0, 1, 2, 3, 4, 5, 6].map(i => [c + x + 32 * Math.sin(i * Math.PI / 3), c + y - 32 * Math.cos(i * Math.PI / 3)]); H.line(q, p.line, 7); }; const d = 55.4; h(-d, -54); h(0, -54); h(d, -54); h(-d / 2, -102); h(d / 2, -102); H.ball(c - d / 2, c - 102, 11, 'pos'); H.ball(c + d, c - 54, 11, 'e'); H.ball(c - d, c - 54, 11, 'neg');
    ctx.restore();
  }
});
