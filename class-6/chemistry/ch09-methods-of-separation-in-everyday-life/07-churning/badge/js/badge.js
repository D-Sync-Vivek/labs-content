BADGE.create({
  title: "BUTTER MAKER", class: 6, subject: 'Chemistry', chapter: 9, topic: 7, backLines: ["Pull the Rope,","Butter Floats"],
  formula: "curd → butter", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 74, c - 76], [c - 86, c - 40], [c - 56, c + 2], [c + 56, c + 2], [c + 86, c - 40], [c + 74, c - 76]], p.line, 9); H.line([[c - 78, c - 58], [c + 78, c - 58]], p.line, 6); H.line([[c, c - 146], [c, c - 28]], p.line, 9); H.line([[c - 26, c - 26], [c + 26, c - 26]], p.line, 12); H.line([[c - 92, c - 112], [c, c - 104], [c + 92, c - 112]], p.line, 6); [-54, -28, 28, 54].forEach(x => H.ball(c + x, c - 64, 12, 'pos')); H.ball(c - 92, c - 112, 9, 'neg'); H.ball(c + 92, c - 112, 9, 'neg');
    ctx.restore();
  }
});
