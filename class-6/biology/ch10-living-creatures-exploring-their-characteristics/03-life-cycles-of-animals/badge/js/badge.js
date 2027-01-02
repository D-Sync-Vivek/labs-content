BADGE.create({
  title: "LIFE CIRCLE EXPERT", class: 6, subject: 'Biology', chapter: 10, topic: 3, backLines: ["Round and Round","Goes Life"],
  formula: "egg, larva, pupa", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const A = (a, b) => { const q = []; for (let i = 0; i <= 14; i++) { const w = a + (b - a) * i / 14; q.push([c + 96 * Math.cos(w), c - 55 + 78 * Math.sin(w)]); } H.line(q, p.line, 7); const e = q[14], w = b + Math.PI / 2; H.line([[e[0] - 20 * Math.cos(w - .6), e[1] - 20 * Math.sin(w - .6)], e, [e[0] - 20 * Math.cos(w + .6), e[1] - 20 * Math.sin(w + .6)]], p.line, 7); }; A(-1.2, -.35); A(.42, 1.1); A(2.05, 2.75); A(3.5, 4.35); const g = p.color ? '#58a838' : p.line, o = p.color ? '#e8821c' : p.line; H.ball(c, c - 133, 13, 'pos'); H.ball(c + 84, c - 55, 11, 'neg'); H.ball(c + 102, c - 59, 11, 'neg'); H.ball(c + 120, c - 55, 11, 'neg'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c, c + 22, 12, 19, 0, 0, 7); ctx.fill(); ctx.fillStyle = o; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(c - 104 + k * 15, c - 66, 16, 12, k * -.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(c - 104 + k * 11, c - 46, 11, 9, k * .6, 0, 7); ctx.fill(); } H.line([[c - 104, c - 76], [c - 104, c - 38]], p.line, 5);
    ctx.restore();
  }
});
