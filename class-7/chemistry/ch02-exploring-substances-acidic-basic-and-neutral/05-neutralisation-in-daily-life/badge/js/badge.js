/* Badge: Daily Neutraliser — balanced scale with leaf & neutralised droplet (Class 7 Chemistry · Ch 2 Topic 5). */
BADGE.create({
  title: 'DAILY NEUTRALISATION',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 2,
  topic: 5,
  backLines: ['Neutralisation', 'in Daily Life'],
  formula: 'pH → 7 Safe',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 42;

    // Central pillar & base of balanced neutralisation scale
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(C, cy - 86);
    ctx.lineTo(C, cy + 128);
    ctx.moveTo(C - 72, cy + 128);
    ctx.lineTo(C + 72, cy + 128);
    ctx.stroke();

    // Horizontal balanced beam
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(C - 168, cy - 42);
    ctx.lineTo(C + 168, cy - 42);
    ctx.stroke();

    // Left acid droplet hanging from left pan (crimson)
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(C - 150, cy - 42);
    ctx.lineTo(C - 150, cy - 4);
    ctx.moveTo(C + 150, cy - 42);
    ctx.lineTo(C + 150, cy - 4);
    ctx.stroke();

    function drawDrop(cx, topY, r, col) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.quadraticCurveTo(cx + r * 1.15, topY + r * 1.25, cx + r, topY + r * 1.85);
      ctx.arc(cx, topY + r * 1.85, r, 0, Math.PI);
      ctx.quadraticCurveTo(cx - r * 1.15, topY + r * 1.25, cx, topY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = p.white;
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    drawDrop(C - 150, cy - 6, 40, p.pos);
    drawDrop(C + 150, cy - 6, 40, p.neg);

    // Centre botanical leaf + neutralised water droplet crown
    ctx.save();
    ctx.translate(C, cy - 86);

    // Left sprouting leaf
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-82, -24, -74, -84);
    ctx.quadraticCurveTo(-18, -76, 0, 8);
    ctx.closePath();
    ctx.fill();

    // Right sprouting leaf
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(82, -24, 74, -84);
    ctx.quadraticCurveTo(18, -76, 0, 8);
    ctx.closePath();
    ctx.fill();

    // Crisp leaf midribs
    ctx.strokeStyle = p.enamel;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-36, -34, -56, -64);
    ctx.moveTo(4, 0);
    ctx.quadraticCurveTo(36, -34, 56, -64);
    ctx.stroke();

    // Fulcrum medallion ring
    ctx.fillStyle = p.white;
    ctx.beginPath();
    ctx.arc(0, 44, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.enamel;
    ctx.beginPath();
    ctx.arc(0, 44, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
});
