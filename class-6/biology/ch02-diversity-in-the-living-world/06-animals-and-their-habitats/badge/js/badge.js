BADGE.create({
  title: "HABITAT HERO", class: 6, subject: 'Biology', chapter: 2, topic: 6, backLines: ["Food, Water, Air","and Shelter"],
  formula: "watch and be quiet", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 88, c + 12], [c + 88, c + 12]], p.line, 8); H.line([[c - 60, c + 26], [c - 40, c + 20], [c - 20, c + 26], [c, c + 20], [c + 20, c + 26], [c + 40, c + 20], [c + 60, c + 26]], p.color ? '#2f8ee0' : p.line, 7); H.line([[c, c + 10], [c, c - 34]], p.line, 9); ctx.fillStyle = p.color ? '#d8943a' : p.line; ctx.fillRect(c - 32, c - 82, 64, 52); ctx.fillStyle = p.color ? '#c8321e' : p.line; ctx.beginPath(); ctx.moveTo(c - 46, c - 80); ctx.lineTo(c, c - 114); ctx.lineTo(c + 46, c - 80); ctx.closePath(); ctx.fill(); H.ball(c, c - 56, 12, 'neg'); [-62, -54, 54, 62].forEach((x, i) => H.line([[c + x, c + 10], [c + x + (i % 2 ? 8 : -8), c - 20]], p.color ? '#2f965c' : p.line, 7));
    ctx.restore();
  }
});
