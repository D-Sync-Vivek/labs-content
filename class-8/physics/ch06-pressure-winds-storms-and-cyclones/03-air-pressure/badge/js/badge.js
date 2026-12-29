/* Emblem: a tin that caves in while arrows of air press on it from all sides. */
BADGE.create({
  title: "AIR WEIGHER", class: 8, subject: 'Physics', chapter: 6, topic: 3, backLines: ["Air Pressure"],
  formula: "10 N on 1 cm²", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60; ctx.fillStyle = p.pos; ctx.beginPath(); ctx.moveTo(c - 88, y - 125); ctx.lineTo(c + 88, y - 125); ctx.lineTo(c + 38, y - 40); ctx.lineTo(c + 58, y + 25); ctx.lineTo(c + 84, y + 135); ctx.lineTo(c - 88, y + 135); ctx.lineTo(c - 42, y + 45); ctx.lineTo(c - 60, y - 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.white; ctx.fillRect(c - 30, y - 160, 60, 36);
    for (const h of [-60, 15, 90]) { H.arrow(c - 250 + Math.abs(h - 15) * .3, y + h, c - 92, y + h, p.neg, 20); H.arrow(c + 250 - Math.abs(h - 15) * .3, y + h, c + 92, y + h, p.neg, 20); }
  }
});
