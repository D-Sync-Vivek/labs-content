BADGE.create({
  title: "MILLET MASTER", class: 6, subject: 'Biology', chapter: 3, topic: 7, backLines: ["Small Grains,","Big Help"],
  formula: "less water, good food", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c + 20], [c, c - 120]], p.line, 9); for (let i = 0; i < 5; i++) { const y = c - 116 + i * 20, w = 15 + (i % 2) * 3; H.ball(c - w, y, 13, i % 2 ? 'pos' : 'neg'); H.ball(c + w, y, 13, i % 2 ? 'neg' : 'pos'); } H.ball(c, c - 132, 13, 'pos'); H.line([[c, c + 14], [c - 40, c - 12], [c - 78, c - 8]], p.line, 8); H.line([[c, c + 2], [c + 40, c - 24], [c + 78, c - 20]], p.line, 8);
    ctx.restore();
  }
});
