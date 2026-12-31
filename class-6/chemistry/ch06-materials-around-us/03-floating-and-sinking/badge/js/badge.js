BADGE.create({
  title: "BOAT BUILDER", class: 6, subject: 'Chemistry', chapter: 6, topic: 3, backLines: ["Light for its Size:","It Floats"],
  formula: "heavy for its size?", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 86, c - 96], [c - 56, c - 40], [c + 56, c - 40], [c + 86, c - 96], [c - 86, c - 96]], p.line, 14); [-34, 0, 34].forEach((x, i) => H.ball(c + x, c - 112, 15, i === 1 ? 'pos' : 'neg')); H.line([[c - 96, c - 58], [c - 78, c - 66]], '#5ab8f0', 9); H.line([[c + 78, c - 66], [c + 96, c - 58]], '#5ab8f0', 9); H.line([[c - 70, c - 12], [c - 35, c - 22], [c, c - 12], [c + 35, c - 22], [c + 70, c - 12]], '#5ab8f0', 10);
    ctx.restore();
  }
});
