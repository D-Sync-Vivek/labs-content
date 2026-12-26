BADGE.create({
  title: "PATH FINDER", class: 11, subject: 'Chemistry', chapter: 5, topic: 2, backLines: ["State","Functions"],
  formula: "ΔU = U₂−U₁", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 126, c - 14], [c - 6, c - 146], [c + 114, c - 14], [c - 126, c - 14]], p.line, 12); H.line([[c - 90, c - 26], [c + 66, c - 44], [c - 54, c - 66], [c + 36, c - 86], [c - 24, c - 106], [c - 6, c - 126]], p.line, 7); H.ball(c - 6, c - 140, 14, 'pos'); H.ball(c - 100, c - 26, 14, 'neg');
    ctx.restore();
  }
});
