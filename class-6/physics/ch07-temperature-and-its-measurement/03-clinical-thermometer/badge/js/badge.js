BADGE.create({
  title: "FEVER DETECTIVE", class: 6, subject: 'Physics', chapter: 7, topic: 3, backLines: ["Flick, Wait,","Read Level"],
  formula: "35 °C to 42 °C", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 18, c - 128], [c - 18, c - 22]], p.line, 7); H.line([[c + 18, c - 128], [c + 18, c - 22]], p.line, 7); H.line([[c - 18, c - 128], [c - 9, c - 139], [c + 9, c - 139], [c + 18, c - 128]], p.line, 7); H.line([[c, c - 92], [c, c - 14]], p.pos, 13); H.ball(c, c - 4, 21, 'pos'); [-118, -104, -90, -76, -62, -48].forEach((y, i) => H.line([[c + 28, c + y], [c + (i % 3 ? 42 : 56), c + y]], p.line, 6)); H.ring(c - 58, c - 74, 17, p.line, 7); H.line([[c - 58, c - 74], [c - 58, c - 85]], p.line, 6); H.line([[c - 58, c - 74], [c - 50, c - 74]], p.line, 6);
    ctx.restore();
  }
});
