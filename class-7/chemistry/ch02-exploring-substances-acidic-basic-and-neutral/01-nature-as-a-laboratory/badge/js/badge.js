/* Badge: Nature Chemist — flask with natural indicator drops (Class 7 Chemistry · Ch 2 Topic 1). */
BADGE.create({
  title: 'NATURE AS A LAB',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 2,
  topic: 1,
  backLines: ['Nature as a', 'Laboratory'],
  formula: 'Natural Indicators',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 30;
    // Conical flask outline
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(C - 48, cy - 175);
    ctx.lineTo(C + 48, cy - 175);
    ctx.moveTo(C - 34, cy - 175);
    ctx.lineTo(C - 34, cy - 85);
    ctx.lineTo(C - 135, cy + 95);
    ctx.quadraticCurveTo(C - 150, cy + 125, C - 115, cy + 125);
    ctx.lineTo(C + 115, cy + 125);
    ctx.quadraticCurveTo(C + 150, cy + 125, C + 135, cy + 95);
    ctx.lineTo(C + 34, cy - 85);
    ctx.lineTo(C + 34, cy - 175);
    ctx.stroke();

    // Crimson indicator liquid inside flask
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.moveTo(C - 82, cy + 8);
    ctx.lineTo(C + 82, cy + 8);
    ctx.lineTo(C + 124, cy + 88);
    ctx.quadraticCurveTo(C + 134, cy + 110, C + 106, cy + 110);
    ctx.lineTo(C - 106, cy + 110);
    ctx.quadraticCurveTo(C - 134, cy + 110, C - 124, cy + 88);
    ctx.closePath();
    ctx.fill();

    // Floating indicator drops
    H.sphere(C - 35, cy + 56, 22, 0);
    H.sphere(C + 38, cy + 42, 18, -1);
    H.sphere(C, cy - 130, 16, 1);
  },
});
