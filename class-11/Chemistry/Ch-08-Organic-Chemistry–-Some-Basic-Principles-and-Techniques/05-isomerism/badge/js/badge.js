BADGE.create({
  title: "ISOMER HUNTER", class: 11, subject: 'Chemistry', chapter: 8, topic: 5, backLines: ["Isomerism",""],
  formula: "C₄H₁₀ = 2 ×", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 136, c - 52], [c - 104, c - 84], [c - 72, c - 52], [c - 40, c - 84]], p.line, 10); H.line([[c + 34, c - 50], [c + 76, c - 76], [c + 118, c - 50]], '#ffb03a', 10); H.line([[c + 76, c - 76], [c + 76, c - 128]], '#ffb03a', 10); H.line([[c - 16, c - 72], [c + 14, c - 72]], p.line, 7); H.line([[c - 16, c - 56], [c + 14, c - 56]], p.line, 7);
    ctx.restore();
  }
});
