/* Emblem: an oil lamp under the full Moon and a crescent. */
BADGE.create({
  title: "FESTIVAL FINDER", class: 8, subject: 'Physics', chapter: 11, topic: 3, backLines: ["Festivals and", "Astronomy"],
  formula: "Sun + Moon", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 40; ctx.fillStyle = p.white; ctx.beginPath(); ctx.arc(c - 150, c - 150, 62, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(c + 150, c - 150, 62, -Math.PI / 2, Math.PI / 2); ctx.ellipse(c + 150, c - 150, 30, 62, 0, Math.PI / 2, -Math.PI / 2, true); ctx.fill();
    ctx.fillStyle = p.pos; ctx.beginPath(); ctx.moveTo(c - 165, y); ctx.quadraticCurveTo(c - 120, y + 105, c, y + 105); ctx.quadraticCurveTo(c + 120, y + 105, c + 165, y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = p.line; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(c, y, 165, 28, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = p.line; ctx.beginPath(); ctx.moveTo(c, y - 200); ctx.bezierCurveTo(c + 85, y - 95, c + 60, y - 8, c, y - 8); ctx.bezierCurveTo(c - 60, y - 8, c - 85, y - 95, c, y - 200); ctx.fill(); ctx.fillStyle = p.white; ctx.beginPath(); ctx.ellipse(c, y - 48, 22, 38, 0, 0, 7); ctx.fill();
  }
});
