BADGE.create({
  title: "VARIATION TRACKER", class: 10, subject: 'Biology', chapter: 8, topic: 1, backLines: ["Small Errors","Big Chances"],
  formula: "1 → 2 → 4 → 8 cells", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c, c - 34], [c, c - 68]], p.line, 10); H.line([[c - 46, c - 68], [c + 46, c - 68]], p.line, 10); H.line([[c - 46, c - 68], [c - 46, c - 100]], p.line, 10); H.line([[c + 46, c - 68], [c + 46, c - 100]], p.line, 10); H.line([[c - 76, c - 100], [c - 16, c - 100]], p.line, 8); H.line([[c + 16, c - 100], [c + 76, c - 100]], p.line, 8); H.ball(c, c - 20, 15); H.ball(c - 76, c - 120, 13); H.ball(c - 16, c - 120, 13, 'pos'); H.ball(c + 16, c - 120, 13); H.ball(c + 76, c - 120, 13, 'neg');
    ctx.restore();
  }
});
