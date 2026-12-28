BADGE.create({
  title: "NAME GIVER", class: 11, subject: 'Chemistry', chapter: 8, topic: 4, backLines: ["IUPAC","Nomenclature"],
  formula: "2-methyl…ane", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    H.ball = (x, y, r, k) => { const b = k === 'pos' ? p.pos : k === 'neg' ? p.neg : p.line; if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, b); g.addColorStop(1, k === 'pos' ? '#6e0a1e' : k === 'neg' ? '#0b3a7a' : '#a37406'); ctx.fillStyle = g; } else ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    H.ring = (x, y, r, col, w) => { ctx.strokeStyle = col || p.line; ctx.lineWidth = w || 8; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
    ctx.save(); ctx.translate(c, c - 55); ctx.scale(1.65, 1.65); ctx.translate(-c, 78 - c);
    H.line([[c - 122, c - 44], [c - 74, c - 76], [c - 26, c - 44], [c + 22, c - 76], [c + 70, c - 44]], p.line, 11); H.line([[c - 74, c - 76], [c - 74, c - 130]], '#ffd35a', 11); H.ball(c - 74, c - 136, 16, 'e'); H.line([[c + 86, c - 134], [c + 106, c - 146], [c + 106, c - 88]], '#ffb03a', 9);
    ctx.restore();
  }
});
