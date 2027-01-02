/* Badge: Flame Scholar — Fire Triangle & 3-layer candle flame (Class 7 Chemistry · Ch 5 Topic 4). */
BADGE.create({
  title: 'FLAME SCHOLAR',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 4,
  backLines: ['Fire Triangle &', 'Flame Zones'],
  formula: 'Fuel + O₂ + Heat',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 28;

    // Golden Fire Triangle frame
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(C, cy - 154);
    ctx.lineTo(C + 148, cy + 106);
    ctx.lineTo(C - 148, cy + 106);
    ctx.closePath();
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = p.line;
    ctx.stroke();

    // Outer non-luminous blue zone halo
    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.moveTo(C, cy - 116);
    ctx.bezierCurveTo(C + 86, cy - 24, C + 82, cy + 68, C, cy + 88);
    ctx.bezierCurveTo(C - 82, cy + 68, C - 86, cy - 24, C, cy - 116);
    ctx.closePath();
    ctx.fill();

    // Middle luminous golden-yellow zone
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(C, cy - 72);
    ctx.bezierCurveTo(C + 58, cy - 4, C + 54, cy + 62, C, cy + 78);
    ctx.bezierCurveTo(C - 54, cy + 62, C - 58, cy - 4, C, cy - 72);
    ctx.closePath();
    ctx.fill();

    // Innermost dark / crimson core around wick
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.moveTo(C, cy - 14);
    ctx.bezierCurveTo(C + 28, cy + 20, C + 26, cy + 56, C, cy + 68);
    ctx.bezierCurveTo(C - 26, cy + 56, C - 28, cy + 20, C, cy - 14);
    ctx.closePath();
    ctx.fill();

    // Crisp white wick stub
    ctx.fillStyle = p.white;
    ctx.fillRect(C - 5, cy + 58, 10, 34);
    ctx.restore();
  },
});
