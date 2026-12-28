BADGE.create({
  title: "ALKANE ACE", class: 11, subject: 'Chemistry', chapter: 9, topic: 2, backLines: ["Alkanes","Shape and Fire"],
  formula: "CₙH₂ₙ₊₂", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 108, c - 52], [c - 54, c - 98], [c, c - 52], [c + 54, c - 98], [c + 108, c - 52]], p.line, 11); [[-108, -52], [-54, -98], [0, -52], [54, -98], [108, -52]].forEach(([x, y], i) => H.ball(c + x, c + y, 19, i % 2 ? 'pos' : 'neg'));
    ctx.restore();
  }
});
