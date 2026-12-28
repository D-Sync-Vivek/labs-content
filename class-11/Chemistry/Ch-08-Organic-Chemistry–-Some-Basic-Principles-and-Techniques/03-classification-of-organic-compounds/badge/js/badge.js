BADGE.create({
  title: "MOLECULE SORTER", class: 11, subject: 'Chemistry', chapter: 8, topic: 3, backLines: ["Classification of","Organic Compounds"],
  formula: "–OH –CHO –COOH", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const X = (x, y, r, a) => { const L = []; for (let i = 0; i <= 6; i++) L.push([x + r * Math.cos(a + i * Math.PI / 3), y + r * Math.sin(a + i * Math.PI / 3)]); return L; }; H.line(X(c - 74, c - 78, 44, .5236), p.line, 9); H.ring(c - 74, c - 78, 24, p.line, 6); H.line([[c + 14, c - 54], [c + 52, c - 86], [c + 90, c - 54]], p.line, 9); H.ball(c + 110, c - 92, 18, 'pos'); H.line([[c + 90, c - 54], [c + 104, c - 80]], p.line, 9);
    ctx.restore();
  }
});
