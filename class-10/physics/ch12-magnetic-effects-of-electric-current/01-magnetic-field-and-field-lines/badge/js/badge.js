BADGE.create({
  title: "FIELD MAPPER", class: 10, subject: 'Physics', chapter: 12, topic: 1, backLines: ["Magnetic field","and field lines"],
  formula: "N → S", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    [52, 92].forEach((h, k) => [-1, 1].forEach(s => { const A = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI; A.push([c + Math.cos(t) * (60 + k * 22), c - 56 + s * (14 + Math.sin(t) * h)]); } H.line(A, k ? '#8fc8ff' : '#ffd35a', 6); })); H.line([[c - 74, c - 56], [c, c - 56]], '#2f7be0', 36); H.line([[c, c - 56], [c + 74, c - 56]], '#e0304a', 36);
    ctx.restore();
  }
});
