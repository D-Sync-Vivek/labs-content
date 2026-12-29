BADGE.create({
  title: "HEAT MASTER", class: 10, subject: 'Physics', chapter: 11, topic: 7, backLines: ["Double the current:","four times the heat"],
  formula: "H = I² R t", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 84, c - 60], [c - 56, c - 60]], p.line, 9); H.line([[c + 56, c - 60], [c + 84, c - 60]], p.line, 9); [-42, -14, 14, 42].forEach(x => H.ring(c + x, c - 60, 19, p.line, 8)); [-36, 0, 36].forEach(x => H.line([[c + x, c - 98], [c + x + 9, c - 112], [c + x - 9, c - 128], [c + x, c - 144]], p.line, 7)); H.ball(c - 86, c - 60, 11, 'pos'); H.ball(c + 86, c - 60, 11, 'neg');
    ctx.restore();
  }
});
