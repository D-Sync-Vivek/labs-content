BADGE.create({
  title: "ENTROPY EXPLORER", class: 11, subject: 'Chemistry', chapter: 5, topic: 9, backLines: ["Entropy and the","Second Law"],
  formula: "ΔS(total) > 0", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 134, c - 138], [c - 134, c - 16], [c + 134, c - 16], [c + 134, c - 138], [c - 134, c - 138]], p.line, 10); [[-104, -112], [-74, -112], [-104, -80], [-74, -80], [-104, -48], [-74, -48]].forEach(q => H.ball(c + q[0], c + q[1], 12, 'pos')); [[10, -104], [58, -44], [104, -112], [28, -62], [108, -48], [62, -90]].forEach(q => H.ball(c + q[0], c + q[1], 12, 'neg')); H.line([[c - 40, c - 78], [c - 12, c - 78]], p.line, 9);
    ctx.restore();
  }
});
