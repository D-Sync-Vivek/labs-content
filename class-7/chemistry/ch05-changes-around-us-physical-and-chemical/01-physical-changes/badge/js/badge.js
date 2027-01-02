/* Badge: Physical Change Pro — ice crystal, droplet & steam cycle (Class 7 Chemistry · Ch 5 Topic 1). */
BADGE.create({
  title: 'PHYSICAL CHANGE PRO',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 1,
  backLines: ['State, Shape', '& Size Only'],
  formula: 'Ice ⇌ Water ⇌ Steam',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;

    // Left: crystalline hexagonal ice cube icon
    ctx.save();
    ctx.translate(C - 118, cy + 12);
    ctx.strokeStyle = p.neg;
    ctx.lineWidth = 12;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI / 2 + (i * Math.PI) / 3;
      var px = Math.cos(a) * 66;
      var py = Math.sin(a) * 66;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 6;
    for (var k = 0; k < 3; k++) {
      var ak = -Math.PI / 2 + (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ak) * 52, Math.sin(ak) * 52);
      ctx.lineTo(-Math.cos(ak) * 52, -Math.sin(ak) * 52);
      ctx.stroke();
    }
    ctx.restore();

    // Right: smooth liquid water droplet
    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.moveTo(C + 118, cy - 64);
    ctx.quadraticCurveTo(C + 178, cy + 12, C + 168, cy + 48);
    ctx.arc(C + 118, cy + 48, 50, 0, Math.PI);
    ctx.quadraticCurveTo(C + 58, cy + 12, C + 118, cy - 64);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 7;
    ctx.stroke();

    // Top center: graceful steam curls
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    [-34, 0, 34].forEach(function (dx) {
      ctx.beginPath();
      ctx.moveTo(C + dx, cy - 72);
      ctx.bezierCurveTo(C + dx - 18, cy - 104, C + dx + 18, cy - 126, C + dx, cy - 156);
      ctx.stroke();
    });

    // Center reversible double arrow
    ctx.strokeStyle = p.line;
    ctx.fillStyle = p.line;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(C - 34, cy - 4);
    ctx.lineTo(C + 34, cy - 4);
    ctx.moveTo(C - 34, cy + 28);
    ctx.lineTo(C + 34, cy + 28);
    ctx.stroke();

    // Right arrowhead
    ctx.beginPath();
    ctx.moveTo(C + 46, cy - 4);
    ctx.lineTo(C + 20, cy - 20);
    ctx.lineTo(C + 20, cy + 12);
    ctx.closePath();
    ctx.fill();

    // Left arrowhead
    ctx.beginPath();
    ctx.moveTo(C - 46, cy + 28);
    ctx.lineTo(C - 20, cy + 12);
    ctx.lineTo(C - 20, cy + 44);
    ctx.closePath();
    ctx.fill();
  },
});
