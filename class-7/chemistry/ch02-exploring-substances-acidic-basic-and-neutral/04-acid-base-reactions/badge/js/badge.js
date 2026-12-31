/* Badge: Neutralisation Pro — conical reaction flask + thermometer/heat emblem (Class 7 Chemistry · Ch 2 Topic 4). */
BADGE.create({
  title: 'ACID-BASE REACTIONS',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 2,
  topic: 4,
  backLines: ['Acid–Base', 'Reactions'],
  formula: 'Acid + Base → Salt',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 28;
    var fx = C - 48;

    // Conical reaction flask liquid (left half acid crimson, right half base blue blending into neutralisation)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(fx - 64, cy + 16);
    ctx.lineTo(fx + 64, cy + 16);
    ctx.lineTo(fx + 102, cy + 88);
    ctx.quadraticCurveTo(fx + 112, cy + 112, fx + 84, cy + 112);
    ctx.lineTo(fx - 84, cy + 112);
    ctx.quadraticCurveTo(fx - 112, cy + 112, fx - 102, cy + 88);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = p.pos;
    ctx.fillRect(fx - 120, cy + 12, 120, 110);
    ctx.fillStyle = p.neg;
    ctx.fillRect(fx, cy + 12, 120, 110);
    ctx.restore();

    // Conical flask outline
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 13;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx - 40, cy - 155);
    ctx.lineTo(fx + 40, cy - 155);
    ctx.moveTo(fx - 28, cy - 155);
    ctx.lineTo(fx - 28, cy - 72);
    ctx.lineTo(fx - 112, cy + 90);
    ctx.quadraticCurveTo(fx - 126, cy + 120, fx - 92, cy + 120);
    ctx.lineTo(fx + 92, cy + 120);
    ctx.quadraticCurveTo(fx + 126, cy + 120, fx + 112, cy + 90);
    ctx.lineTo(fx + 28, cy - 72);
    ctx.lineTo(fx + 28, cy - 155);
    ctx.stroke();

    // Laboratory thermometer on right side showing exothermic heat rise
    var tx = C + 118;
    // Outer thermometer stem & bulb outline
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(tx, cy - 128, 22, Math.PI, 0);
    ctx.lineTo(tx + 22, cy + 44);
    ctx.arc(tx, cy + 78, 40, -Math.PI * 0.32, Math.PI * 1.32);
    ctx.closePath();
    ctx.fillStyle = p.enamel;
    ctx.fill();
    ctx.stroke();

    // Red mercury/alcohol bulb & risen column inside thermometer
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.arc(tx, cy + 78, 27, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = p.pos;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, cy + 62);
    ctx.lineTo(tx, cy - 88);
    ctx.stroke();

    // Thermometer degree tick marks
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 7;
    [-92, -56, -20, 16].forEach(function (dy) {
      ctx.beginPath();
      ctx.moveTo(tx + 28, cy + dy);
      ctx.lineTo(tx + 46, cy + dy);
      ctx.stroke();
    });

    // Floating H+ / OH- neutralisation drop markers above flask
    H.sphere(fx - 20, cy - 190, 16, 1);
    H.sphere(fx + 24, cy - 180, 15, -1);
    H.sphere(fx, cy + 64, 17, 0);
  }
});
