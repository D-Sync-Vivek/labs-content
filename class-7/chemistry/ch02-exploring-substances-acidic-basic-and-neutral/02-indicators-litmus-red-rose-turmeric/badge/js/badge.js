/* Badge: Indicator Explorer — litmus strips & turmeric drop (Class 7 Chemistry · Ch 2 Topic 2). */
BADGE.create({
  title: 'NATURAL INDICATORS',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 2,
  topic: 2,
  backLines: ['Litmus, Rose', '& Turmeric'],
  formula: 'Litmus · Rose · Haldi',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 36;
    // Left blue litmus strip turning crimson at tip
    ctx.fillStyle = p.neg;
    ctx.fillRect(C - 145, cy - 135, 76, 155);
    ctx.fillStyle = p.pos;
    ctx.fillRect(C - 145, cy + 20, 76, 85);

    // Right red litmus strip turning blue at tip
    ctx.fillStyle = p.pos;
    ctx.fillRect(C + 69, cy - 135, 76, 155);
    ctx.fillStyle = p.neg;
    ctx.fillRect(C + 69, cy + 20, 76, 85);

    // Centre golden indicator droplet
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(C, cy - 125);
    ctx.quadraticCurveTo(C + 66, cy - 20, C + 54, cy + 45);
    ctx.arc(C, cy + 45, 54, 0, Math.PI);
    ctx.quadraticCurveTo(C - 66, cy - 20, C, cy - 125);
    ctx.closePath();
    ctx.fill();

    // Borders for crisp metallic map
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 8;
    ctx.strokeRect(C - 145, cy - 135, 76, 240);
    ctx.strokeRect(C + 69, cy - 135, 76, 240);
  },
});
