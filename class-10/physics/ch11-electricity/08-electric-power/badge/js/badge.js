BADGE.create({
  title: "WATT WIZARD", class: 10, subject: 'Physics', chapter: 11, topic: 8, backLines: ["Power: P = V × I","Energy: E = P × t"],
  formula: "P = V I = V² / R", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c, c - 108, 34, p.line, 9); H.line([[c - 12, c - 104], [c - 6, c - 116], [c, c - 104], [c + 6, c - 116], [c + 12, c - 104]], p.line, 6); H.line([[c - 15, c - 66], [c + 15, c - 66]], p.line, 9); H.line([[c - 11, c - 54], [c + 11, c - 54]], p.line, 9); [[-1, 0], [1, 0], [-.76, -.62], [.76, -.62], [-.76, .5], [.76, .5]].forEach(q => H.line([[c + q[0] * 50, c - 108 + q[1] * 50], [c + q[0] * 70, c - 108 + q[1] * 70]], p.line, 7));
    ctx.restore();
  }
});
