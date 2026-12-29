BADGE.create({
  title: "COIL COMMANDER", class: 10, subject: 'Physics', chapter: 12, topic: 4, backLines: ["Solenoid","Electromagnet"],
  formula: "Uniform field inside", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [-1, 1].forEach(s => { const B = []; for (let i = 0; i <= 20; i++) { const u = i / 20 * 2 - 1; B.push([c + u * 100, c - 56 + s * (92 - 40 * u * u)]); } H.line(B, '#8fc8ff', 6); }); [-20, 0, 20].forEach(d => H.line([[c - 104, c - 56 + d], [c + 98, c - 56 + d]], '#8fc8ff', 5)); for (let k = 0; k < 6; k++) { const A = [], x = c - 60 + k * 24; for (let i = 0; i <= 36; i++) { const t = i / 36 * 2 * Math.PI; A.push([x + Math.cos(t) * 11, c - 56 + Math.sin(t) * 40]); } H.line(A, '#e08a4a', 8); } H.line([[c + 84, c - 72], [c + 108, c - 56], [c + 84, c - 40]], '#8fc8ff', 8);
    ctx.restore();
  }
});
