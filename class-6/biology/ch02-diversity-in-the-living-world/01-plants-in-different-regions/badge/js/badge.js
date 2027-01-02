BADGE.create({
  title: "REGION RANGER", class: 6, subject: 'Biology', chapter: 2, topic: 1, backLines: ["Every Region Has","Its Own Plants"],
  formula: "look, draw, count", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const tri = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x - w, y); ctx.closePath(); ctx.fill(); }; H.line([[c - 88, c + 14], [c + 88, c + 14]], p.line, 8); H.line([[c - 48, c + 12], [c - 48, c - 4]], p.line, 8); tri(c - 48, c - 4, 32, 36, p.color ? '#1f7a4a' : p.line); tri(c - 48, c - 30, 25, 34, p.color ? '#2f965c' : p.line); tri(c - 48, c - 56, 17, 32, p.color ? '#48b474' : p.line); H.line([[c + 40, c + 12], [c + 44, c - 24], [c + 54, c - 58]], p.line, 9); [[-42, -8], [-34, -32], [-6, -44], [24, -36], [38, -10]].forEach(q => H.line([[c + 54, c - 60], [c + 54 + q[0] * .6, c - 64 + q[1] * .9], [c + 54 + q[0], c - 54 + q[1] * .55]], p.color ? '#2f965c' : p.line, 8)); H.ball(c + 47, c - 52, 7, 'neg'); H.ball(c + 60, c - 50, 7, 'neg');
    ctx.restore();
  }
});
