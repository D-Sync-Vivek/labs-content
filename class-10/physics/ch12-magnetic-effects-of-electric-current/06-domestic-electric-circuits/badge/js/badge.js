BADGE.create({
  title: "HOME GUARDIAN", class: 10, subject: 'Physics', chapter: 12, topic: 6, backLines: ["Switch: live wire","Metal body: earth"],
  formula: "I = I₁ + I₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 62, c - 92], [c, c - 146], [c + 62, c - 92]], p.line, 10); H.line([[c - 46, c - 100], [c - 46, c - 54], [c + 46, c - 54], [c + 46, c - 100]], p.line, 9); H.line([[c + 8, c - 122], [c - 13, c - 92], [c + 11, c - 92], [c - 8, c - 64]], p.line, 8);
    ctx.restore();
  }
});
