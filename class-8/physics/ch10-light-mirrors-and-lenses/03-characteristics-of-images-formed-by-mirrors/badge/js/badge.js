/* Emblem: a candle and its smaller, upside-down image in front of a concave mirror. */
BADGE.create({
  title: "IMAGE JUDGE", class: 8, subject: 'Physics', chapter: 10, topic: 3, backLines: ["Images Formed","by Mirrors"],
  formula: "Upright or inverted?", particles: 'proton',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, candle = (x, k, d) => { ctx.fillStyle = p.white; ctx.fillRect(x - 26 * k, d > 0 ? y - 10 * k : y - 130 * k, 52 * k, 140 * k); ctx.fillStyle = p.line; ctx.fillRect(x - 60 * k, y + d * 130 * k - 12 * k, 120 * k, 24 * k); ctx.fillStyle = p.pos; ctx.beginPath(); ctx.moveTo(x, y - d * 135 * k); ctx.quadraticCurveTo(x + 62 * k, y - d * 45 * k, x, y - d * 28 * k); ctx.quadraticCurveTo(x - 62 * k, y - d * 45 * k, x, y - d * 135 * k); ctx.fill(); };
    const arc = []; for (let h = -190; h <= 190; h += 10) arc.push([c + 215 - h * h / 900, y + h]); H.line(arc, p.line, 24); candle(c - 160, 1.05, 1); candle(c + 45, .7, -1);
  }
});
