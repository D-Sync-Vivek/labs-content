BADGE.create({
  title: "VALLEY GUARDIAN", class: 6, subject: 'Biology', chapter: 2, topic: 8, backLines: ["Room for People,","Plants, Animals"],
  formula: "food + shelter", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const g = p.color ? '#3f9a4a' : p.line, d = p.color ? '#7a4a28' : p.line, el = (x, y, a, b, t, co) => { ctx.fillStyle = co; ctx.beginPath(); ctx.ellipse(x, y, a, b, t || 0, 0, Math.PI * 2); ctx.fill(); }; H.line([[c, c + 18], [c, c - 50]], d, 13); el(c, c - 88, 34, 28, 0, g); el(c - 32, c - 62, 28, 22, 0, g); el(c + 32, c - 62, 28, 22, 0, g); const h = p.color ? '#e0a060' : p.line; H.line([[c - 78, c - 34], [c - 60, c + 4], [c - 22, c + 24], [c + 22, c + 24], [c + 60, c + 4], [c + 78, c - 34]], h, 13);
    ctx.restore();
  }
});
