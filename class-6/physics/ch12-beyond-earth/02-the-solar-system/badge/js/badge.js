BADGE.create({
  title: "PLANET PILOT", class: 6, subject: 'Physics', chapter: 12, topic: 2, backLines: ["One Star,","Eight Planets"],
  formula: "1 Sun, 8 planets", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    const E = (a, b) => { const L = []; for (let t = 0; t <= 360; t += 8) L.push([c + a * Math.cos(t * Math.PI / 180), c - 78 + b * Math.sin(t * Math.PI / 180)]); H.line(L, '#8a99a8', 5); }; E(74, 34); E(138, 68); H.ball(c, c - 78, 36, 'line'); H.ball(c + 62, c - 96, 14, 'neg'); H.ball(c - 114, c - 40, 23, 'pos'); H.ball(c + 62, c - 17, 12, 'neg');
    ctx.restore();
  }
});
