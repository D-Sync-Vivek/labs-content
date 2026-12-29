BADGE.create({
  title: "HORMONE GARDENER", class: 10, subject: 'Biology', chapter: 6, topic: 5, backLines: ["Small Dose,","Big Effect"],
  formula: "auxin → longer cells", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 30, c - 18], [c - 32, c - 60], [c - 18, c - 98], [c + 16, c - 124]], '#4c9a34', 15); H.line([[c - 60, c - 14], [c + 4, c - 14]], '#b5653a', 14); H.ball(c - 40, c - 66, 8, 'pos'); H.ball(c - 32, c - 92, 8, 'pos'); H.ball(c - 14, c - 114, 8, 'pos'); H.ball(c + 54, c - 142, 18); H.line([[c + 40, c - 112], [c + 34, c - 100]], p.line, 6); H.line([[c + 64, c - 112], [c + 68, c - 98]], p.line, 6);
    ctx.restore();
  }
});
