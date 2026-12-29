BADGE.create({
  title: "MEAN MACHINE", class: 10, subject: 'Maths', chapter: 13, topic: 1, backLines: ["Mean of","Grouped Data"],
  formula: "Mean = Σfx / Σf", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 110, c - 50], [c + 110, c - 50]], p.line, 13); H.line([[c, c - 44], [c - 34, c + 8], [c + 34, c + 8], [c, c - 44]], p.line, 11); [[-84, 1], [-42, 2], [0, 3], [42, 2], [84, 1]].forEach(q => { for (let i = 0; i < q[1]; i++) H.ball(c + q[0], c - 73 - i * 33, 15, q[0] < 0 ? 'neg' : q[0] > 0 ? 'pos' : 'n'); });
    ctx.restore();
  }
});
