BADGE.create({
  title: "ENERGY ACCOUNTANT", class: 11, subject: 'Chemistry', chapter: 5, topic: 4, backLines: ["First Law of","Thermodynamics"],
  formula: "ΔU = q + w", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 78, 54, p.line, 14); H.line([[c - 136, c - 100], [c - 74, c - 100]], '#ff8a4a', 14); H.line([[c - 94, c - 120], [c - 70, c - 100], [c - 94, c - 80]], '#ff8a4a', 14); H.line([[c + 136, c - 58], [c + 74, c - 58]], '#5fb0ff', 14); H.line([[c + 94, c - 78], [c + 70, c - 58], [c + 94, c - 38]], '#5fb0ff', 14); H.ball(c, c - 78, 22, 'pos');
    ctx.restore();
  }
});
