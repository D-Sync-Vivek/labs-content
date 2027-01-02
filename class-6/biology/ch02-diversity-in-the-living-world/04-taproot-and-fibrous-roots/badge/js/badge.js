BADGE.create({
  title: "ROOT EXPLORER", class: 6, subject: 'Biology', chapter: 2, topic: 4, backLines: ["One Main Root,","or a Bunch?"],
  formula: "taproot or fibrous", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 138, c - 92], [c - 12, c - 92]], p.line, 6); H.line([[c + 12, c - 92], [c + 138, c - 92]], p.line, 6); H.line([[c - 75, c - 92], [c - 75, c - 134]], p.line, 7); H.line([[c - 75, c - 118], [c - 104, c - 136]], p.line, 6); H.line([[c - 75, c - 108], [c - 46, c - 128]], p.line, 6); H.line([[c - 75, c - 92], [c - 77, c - 30], [c - 74, c + 22]], p.line, 11); [[-70, -108, -50], [-52, -44, -34], [-34, -104, -16], [-16, -50, 0]].forEach(q => H.line([[c - 76, c + q[0]], [c + q[1], c + q[2]]], p.line, 5)); [[38, -138], [75, -142], [112, -138]].forEach(q => H.line([[c + 75, c - 92], [c + q[0], c + q[1]]], p.line, 6)); [[24, -14], [44, 6], [64, 16], [86, 16], [106, 6], [126, -14]].forEach(q => H.line([[c + 75, c - 92], [c + 75 + (q[0] - 75) * .62, c - 56], [c + q[0], c + q[1]]], p.line, 5));
    ctx.restore();
  }
});
