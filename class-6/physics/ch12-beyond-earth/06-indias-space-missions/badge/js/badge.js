BADGE.create({
  title: "MOON LANDER", class: 6, subject: 'Physics', chapter: 12, topic: 6, backLines: ["Slow Down,","Touch Softly"],
  formula: "soft: below 2 m/s", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c + 62, c - 122, 17, p.line, 7); H.line([[c - 34, c - 92], [c + 34, c - 92], [c + 42, c - 48], [c - 42, c - 48], [c - 34, c - 92]], p.line, 8); H.line([[c - 38, c - 52], [c - 74, c - 8]], p.line, 8); H.line([[c + 38, c - 52], [c + 74, c - 8]], p.line, 8); H.line([[c - 90, c - 6], [c - 58, c - 6]], p.line, 9); H.line([[c + 58, c - 6], [c + 90, c - 6]], p.line, 9); H.line([[c - 10, c - 40], [c, c - 14], [c + 10, c - 40]], p.line, 7); H.ball(c - 14, c - 70, 9, 'pos'); H.ball(c + 14, c - 70, 9, 'neg');
    ctx.restore();
  }
});
