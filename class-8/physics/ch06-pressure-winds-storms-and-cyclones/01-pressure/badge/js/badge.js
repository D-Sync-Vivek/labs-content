/* Emblem: a nail whose point goes deep into a soft block, and the wide force arrow above it. */
BADGE.create({
  title: "PRESSURE PRO", class: 8, subject: 'Physics', chapter: 6, topic: 1, backLines: ["Pressure"],
  formula: "Force ÷ Area", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 30, rect = (a, b, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(a, b, w, h); };
    ctx.fillStyle = p.pos; ctx.beginPath(); ctx.moveTo(c - 215, y); ctx.lineTo(c - 24, y); ctx.lineTo(c, y + 100); ctx.lineTo(c + 24, y); ctx.lineTo(c + 215, y); ctx.lineTo(c + 215, y + 125); ctx.lineTo(c - 215, y + 125); ctx.closePath(); ctx.fill();
    rect(c - 75, y - 130, 150, 26, p.white); rect(c - 17, y - 110, 34, 125, p.white); ctx.fillStyle = p.white; ctx.beginPath(); ctx.moveTo(c - 17, y + 12); ctx.lineTo(c + 17, y + 12); ctx.lineTo(c, y + 88); ctx.closePath(); ctx.fill();
    H.arrow(c, y - 285, c, y - 148, p.line, 26);
  }
});
