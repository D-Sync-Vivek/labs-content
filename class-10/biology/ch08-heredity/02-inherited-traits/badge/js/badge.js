BADGE.create({
  title: "TRAIT READER", class: 10, subject: 'Biology', chapter: 8, topic: 2, backLines: ["Genes Travel","Scars Do Not"],
  formula: "F + f → Ff, free", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ball(c - 68, c - 128, 19); H.ball(c + 68, c - 128, 19, 'pos'); H.line([[c - 68, c - 110], [c, c - 70]], p.line, 10); H.line([[c + 68, c - 110], [c, c - 70]], p.line, 10); H.ball(c, c - 54, 22, 'neg'); H.ring(c, c - 54, 42, p.line, 8);
    ctx.restore();
  }
});
