/* Emblem: a candle under rising warm air, and cool air that streams in from the side. */
BADGE.create({
  title: "WIND MAKER", class: 8, subject: 'Physics', chapter: 6, topic: 4, backLines: ["How Winds Form"],
  formula: "Warm Air Rises", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, x = c + 95, y = c + 110; ctx.fillStyle = p.white; ctx.fillRect(x - 30, y - 95, 60, 95); ctx.fillStyle = p.line; ctx.beginPath(); ctx.moveTo(x, y - 205); ctx.quadraticCurveTo(x + 46, y - 130, x, y - 100); ctx.quadraticCurveTo(x - 46, y - 130, x, y - 205); ctx.fill();
    for (const d of [-52, 52]) H.arrow(x + d, y - 175, x + d, y - 330, p.pos, 20); H.arrow(x, y - 235, x, y - 370, p.pos, 20);
    for (const [d, w] of [[-95, 175], [-45, 205]]) { const pts = []; for (let i = 0; i <= 16; i++) pts.push([c - 235 + w * i / 16, y + d + 11 * Math.sin(i * .8)]); H.line(pts, p.neg, 18); H.arrow(c - 235 + w - 8, y + d, c - 235 + w + 52, y + d, p.neg, 18); }
    H.line([[c - 235, y + 10], [c + 235, y + 10]], p.line, 12);
  }
});
