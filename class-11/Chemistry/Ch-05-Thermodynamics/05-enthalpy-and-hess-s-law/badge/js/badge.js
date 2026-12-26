BADGE.create({
  title: "HESS HIKER", class: 11, subject: 'Chemistry', chapter: 5, topic: 5, backLines: ["Enthalpy and","Hess's Law"],
  formula: "ΔH = ΔH₁ + ΔH₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 126, c - 138], [c - 20, c - 138]], p.line, 12); H.line([[c + 6, c - 92], [c + 116, c - 92]], p.line, 12); H.line([[c - 126, c - 22], [c + 116, c - 22]], p.line, 12); H.line([[c - 92, c - 128], [c - 92, c - 38]], '#ff8a4a', 12); H.line([[c - 110, c - 56], [c - 92, c - 34], [c - 74, c - 56]], '#ff8a4a', 12); H.line([[c + 56, c - 82], [c + 56, c - 38]], '#5fb0ff', 12); H.line([[c + 38, c - 56], [c + 56, c - 34], [c + 74, c - 56]], '#5fb0ff', 12);
    ctx.restore();
  }
});
