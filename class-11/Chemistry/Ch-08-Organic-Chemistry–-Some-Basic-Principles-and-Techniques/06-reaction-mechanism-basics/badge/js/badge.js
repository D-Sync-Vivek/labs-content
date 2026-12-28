BADGE.create({
  title: "ELECTRON DETECTIVE", class: 11, subject: 'Chemistry', chapter: 8, topic: 6, backLines: ["Reaction","Mechanism"],
  formula: "Nu⁻ → C⁺", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.ball(c - 98, c - 58, 26, 'neg'); H.ball(c + 92, c - 58, 26, 'pos'); H.ball(c - 74, c - 92, 11, 'e'); H.ball(c - 54, c - 100, 11, 'e'); const L = []; for (let i = 0; i <= 14; i++) { const t = i / 14; L.push([c - 40 + 104 * t, c - 100 - 38 * Math.sin(Math.PI * t) + 12 * t]); } H.line(L, '#ffd35a', 9); H.line([[c + 42, c - 104], [c + 66, c - 86], [c + 68, c - 116]], '#ffd35a', 9);
    ctx.restore();
  }
});
