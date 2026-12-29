/* Emblem: a candle, a convex lens and the upside-down image. */
BADGE.create({
  title: "PICTURE MAKER", class: 8, subject: 'Physics', chapter: 10, topic: 6, backLines: ["Images Formed","by Lenses"],
  formula: "Sharp, but upside down", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55, x = c - 10, candle = (cx, k) => { ctx.fillStyle = p.white; ctx.fillRect(cx - 24 * Math.abs(k), Math.min(y, y + 100 * k), 48 * Math.abs(k), 100 * Math.abs(k)); ctx.fillStyle = p.line; ctx.beginPath(); ctx.moveTo(cx, y - 125 * k); ctx.quadraticCurveTo(cx + 62 * k, y - 20 * k, cx, y - 8 * k); ctx.quadraticCurveTo(cx - 62 * k, y - 20 * k, cx, y - 125 * k); ctx.fill(); };
    H.line([[c - 215, y - 120], [x, y - 120], [c + 190, y + 100]], p.line, 9); H.line([[c - 215, y - 120], [c + 190, y + 100]], p.line, 9);
    ctx.fillStyle = p.neg; ctx.beginPath(); ctx.moveTo(x, y - 200); ctx.quadraticCurveTo(x + 80, y, x, y + 200); ctx.quadraticCurveTo(x - 80, y, x, y - 200); ctx.fill(); ctx.strokeStyle = p.white; ctx.lineWidth = 9; ctx.stroke();
    candle(c - 215, 1); candle(c + 190, -.82);
  }
});
