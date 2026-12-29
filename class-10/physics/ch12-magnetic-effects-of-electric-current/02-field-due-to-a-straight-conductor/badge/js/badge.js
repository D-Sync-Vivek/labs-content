BADGE.create({
  title: "THUMB RULER", class: 10, subject: 'Physics', chapter: 12, topic: 2, backLines: ["Straight wire","Right-hand rule"],
  formula: "B = μ₀I / 2πr", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [34, 62, 92].forEach((q, i) => { const A = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * 2 * Math.PI; A.push([c + Math.cos(t) * q, c - 56 + Math.sin(t) * q * .42]); } H.line(A, ['#ffd35a', '#8fc8ff', '#5f9be0'][i], 6); }); H.line([[c, c - 10], [c, c - 126]], '#e08a4a', 13); H.line([[c - 17, c - 116], [c, c - 142], [c + 17, c - 116]], '#ffd35a', 10); H.ball(c + 62, c - 56, 11, 'pos'); H.ball(c - 62, c - 56, 11, 'neg');
    ctx.restore();
  }
});
