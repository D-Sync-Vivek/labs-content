BADGE.create({
  title: "SIGN FINDER", class: 6, subject: 'Biology', chapter: 10, topic: 2, backLines: ["Seven Signs","of Life"],
  formula: "stimulus → response", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 46, c + 12], [c - 38, c + 34], [c + 38, c + 34], [c + 46, c + 12]], p.color ? '#c8602f' : p.line, 10); H.line([[c - 58, c + 10], [c + 58, c + 10]], p.color ? '#c8602f' : p.line, 11); H.line([[c + 6, c + 6], [c + 4, c - 24], [c - 8, c - 52], [c - 30, c - 78]], p.color ? '#2f965c' : p.line, 9); const G = p.color ? '#3fa85c' : p.line; [[c + 4, c - 18, 1], [c - 4, c - 42, -1], [c - 16, c - 62, 1]].forEach(q => { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(q[2] > 0 ? -.35 : Math.PI + .25); ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(20, -20, 46, 0); ctx.quadraticCurveTo(20, 16, 0, 0); ctx.fill(); ctx.restore(); }); ctx.fillStyle = p.color ? '#f0b41c' : p.line; ctx.beginPath(); ctx.arc(c - 72, c - 92, 17, 0, 7); ctx.fill(); [0, 1, 2, 3, 4, 5].forEach(i => { const a = i * Math.PI / 3 + .2; H.line([[c - 72 + 24 * Math.cos(a), c - 92 + 24 * Math.sin(a)], [c - 72 + 34 * Math.cos(a), c - 92 + 34 * Math.sin(a)]], p.color ? '#f0a81c' : p.line, 6); });
    ctx.restore();
  }
});
