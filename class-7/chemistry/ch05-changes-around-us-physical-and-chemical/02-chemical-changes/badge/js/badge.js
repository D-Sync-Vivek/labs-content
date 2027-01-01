/* Badge: Reaction Detective — conical flask with effervescent CO₂ bubbles & reaction star (Class 7 Chemistry · Ch 5 Topic 2). */
BADGE.create({
  title: 'REACTION DETECTIVE',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 2,
  backLines: ['New Substances', '& Reactions'],
  formula: 'CuSO₄ + Fe → FeSO₄ + Cu',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 28;

    // Conical Erlenmeyer flask silhouette
    ctx.beginPath();
    ctx.moveTo(C - 34, cy - 108);
    ctx.lineTo(C + 34, cy - 108);
    ctx.lineTo(C + 34, cy - 42);
    ctx.lineTo(C + 124, cy + 92);
    ctx.quadraticCurveTo(C + 132, cy + 112, C + 106, cy + 112);
    ctx.lineTo(C - 106, cy + 112);
    ctx.quadraticCurveTo(C - 132, cy + 112, C - 124, cy + 92);
    ctx.lineTo(C - 34, cy - 42);
    ctx.closePath();

    // Fill lower reactive liquid zone inside flask
    ctx.save();
    ctx.clip();
    ctx.fillStyle = p.neg;
    ctx.fillRect(C - 140, cy + 14, 280, 110);
    // Reaction colour shift wave along top of liquid
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.moveTo(C - 140, cy + 28);
    ctx.quadraticCurveTo(C - 40, cy - 2, C + 20, cy + 24);
    ctx.quadraticCurveTo(C + 80, cy + 48, C + 140, cy + 14);
    ctx.lineTo(C + 140, cy + 120);
    ctx.lineTo(C - 140, cy + 120);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crisp metallic flask outline
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Flask mouth rim
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(C - 46, cy - 108);
    ctx.lineTo(C + 46, cy - 108);
    ctx.stroke();

    // Rising CO₂ gas bubbles inside & above flask
    [
      [C - 26, cy + 46, 14],
      [C + 22, cy + 28, 12],
      [C - 4,  cy - 18, 15],
      [C + 14, cy - 66, 11],
      [C - 14, cy - 144, 16],
      [C + 26, cy - 168, 12]
    ].forEach(function (b) {
      ctx.fillStyle = p.line;
      ctx.beginPath();
      ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2);
      ctx.fill();
    });
  },
});
