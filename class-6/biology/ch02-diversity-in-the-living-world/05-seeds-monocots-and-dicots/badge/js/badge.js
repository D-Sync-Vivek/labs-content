BADGE.create({
  title: "SEED OPENER", class: 6, subject: 'Biology', chapter: 2, topic: 5, backLines: ["Two Halves,","or One Piece?"],
  formula: "monocot or dicot", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 62, c - 118], [c - 108, c - 104], [c - 128, c - 62], [c - 112, c - 14], [c - 62, c + 4], [c - 58, c - 58], [c - 62, c - 118]], p.line, 9); H.line([[c - 38, c - 118], [c + 8, c - 104], [c + 28, c - 62], [c + 12, c - 14], [c - 38, c + 4], [c - 42, c - 58], [c - 38, c - 118]], p.line, 9); H.line([[c - 62, c - 58], [c - 84, c - 70]], p.line, 7); H.line([[c - 62, c - 58], [c - 86, c - 48]], p.line, 7); H.line([[c + 98, c + 4], [c + 66, c - 74], [c + 74, c - 112], [c + 122, c - 112], [c + 130, c - 74], [c + 98, c + 4]], p.line, 9); H.line([[c + 98, c - 14], [c + 98, c - 62]], p.line, 9);
    ctx.restore();
  }
});
