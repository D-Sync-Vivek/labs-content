BADGE.create({
  title: "MATERIAL SPOTTER", class: 6, subject: 'Chemistry', chapter: 6, topic: 1, backLines: ["One Object,","Many Materials"],
  formula: "object → materials", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ring(c - 58, c - 74, 34); H.ring(c + 58, c - 74, 34); H.line([[c - 58, c - 74], [c - 24, c - 118], [c + 38, c - 118], [c + 58, c - 74]], p.line, 9); H.line([[c - 24, c - 118], [c - 4, c - 74], [c + 38, c - 118]], p.line, 9); H.line([[c - 58, c - 74], [c - 4, c - 74]], p.line, 9); H.line([[c - 40, c - 128], [c - 12, c - 128]], p.line, 10); H.ball(c - 58, c - 74, 9, 'pos'); H.ball(c + 58, c - 74, 9, 'pos'); H.ball(c - 4, c - 74, 10, 'neg');
    ctx.restore();
  }
});
