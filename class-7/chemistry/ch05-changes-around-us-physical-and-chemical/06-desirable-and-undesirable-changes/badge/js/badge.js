/* Badge: Wise Observer — balanced desirable/undesirable evaluation emblem (Class 7 Chemistry · Ch 5 Topic 6). */
BADGE.create({
  title: 'WISE OBSERVER',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 6,
  backLines: ['Desirable &', 'Undesirable'],
  formula: 'Helpful ✓ · Harmful ✗',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;

    // Balance beam pillar and crossbar
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(C, cy - 86);
    ctx.lineTo(C, cy + 106);
    ctx.moveTo(C - 56, cy + 106);
    ctx.lineTo(C + 56, cy + 106);
    ctx.moveTo(C - 138, cy - 58);
    ctx.lineTo(C + 138, cy - 58);
    ctx.stroke();

    // Top pivot gem
    ctx.fillStyle = p.white;
    ctx.beginPath();
    ctx.arc(C, cy - 58, 18, 0, Math.PI * 2);
    ctx.fill();

    // Left medallion: Desirable (check circle)
    var lx = C - 122, ly = cy + 28;
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(lx, cy - 58);
    ctx.lineTo(lx, ly - 58);
    ctx.stroke();

    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.arc(lx, ly, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Crisp check mark
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lx - 26, ly + 2);
    ctx.lineTo(lx - 6, ly + 22);
    ctx.lineTo(lx + 28, ly - 20);
    ctx.stroke();

    // Right medallion: Undesirable (cross circle)
    var rx = C + 122, ry = cy + 28;
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(rx, cy - 58);
    ctx.lineTo(rx, ry - 58);
    ctx.stroke();

    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.arc(rx, ry, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Crisp X mark
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx - 22, ry - 22);
    ctx.lineTo(rx + 22, ry + 22);
    ctx.moveTo(rx + 22, ry - 22);
    ctx.lineTo(rx - 22, ry + 22);
    ctx.stroke();
  },
});
