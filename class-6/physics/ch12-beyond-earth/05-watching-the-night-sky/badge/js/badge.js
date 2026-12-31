BADGE.create({
  title: "STAR KEEPER", class: 6, subject: 'Physics', chapter: 12, topic: 5, backLines: ["Light Down,","Stars Back"],
  formula: "good light, dark sky", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 62, c + 14], [c - 62, c - 96]], p.line, 9); H.line([[c - 62, c - 96], [c - 14, c - 96]], p.line, 9); H.line([[c - 44, c - 66], [c - 14, c - 92], [c + 16, c - 66]], p.neg, 13); H.ball(c - 14, c - 62, 11, 'pos'); H.line([[c - 38, c - 44], [c - 60, c + 10]], p.pos, 7); H.line([[c - 14, c - 40], [c - 14, c + 10]], p.pos, 7); H.line([[c + 10, c - 44], [c + 32, c + 10]], p.pos, 7); [[56, -104, 15], [84, -56, 11], [28, -128, 9]].forEach(([x, y, q]) => { H.line([[c + x - q, c + y], [c + x + q, c + y]], p.line, 6); H.line([[c + x, c + y - q], [c + x, c + y + q]], p.line, 6); H.ball(c + x, c + y, q * .48, 'line'); });
    ctx.restore();
  }
});
