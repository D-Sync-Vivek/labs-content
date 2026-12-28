BADGE.create({
  title: "BALANCE WATCHER", class: 11, subject: 'Chemistry', chapter: 6, topic: 1, backLines: ["Physical","Equilibrium"],
  formula: "H₂O(l) ⇌ H₂O(g)", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 86, c - 148], [c - 86, c - 20], [c + 86, c - 20], [c + 86, c - 148]], p.line, 11); H.line([[c - 86, c - 66], [c + 86, c - 66]], p.line, 8); [[-54, -40], [-18, -44], [18, -40], [54, -44]].forEach(q => H.ball(c + q[0], c + q[1], 13, 'neg')); [[-46, -112], [44, -120]].forEach(q => H.ball(c + q[0], c + q[1], 13, 'pos')); H.line([[c - 12, c - 84], [c - 12, c - 130]], p.line, 7); H.line([[c + 12, c - 130], [c + 12, c - 84]], p.line, 7);
    ctx.restore();
  }
});
