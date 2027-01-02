/* Badge: Rust Guardian — protective shield, iron nail & moisture drop (Class 7 Chemistry · Ch 5 Topic 3). */
BADGE.create({
  title: 'RUST GUARDIAN',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 3,
  backLines: ['Rusting &', 'Prevention'],
  formula: 'Fe₂O₃ · xH₂O',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;

    // Protective metallic shield outline
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(C, cy - 148);
    ctx.lineTo(C + 132, cy - 102);
    ctx.quadraticCurveTo(C + 128, cy + 44, C, cy + 132);
    ctx.quadraticCurveTo(C - 128, cy + 44, C - 132, cy - 102);
    ctx.closePath();
    ctx.fillStyle = p.enamel;
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = p.line;
    ctx.stroke();

    // Inner split shield accent (left rust crimson, right bright protected blue)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = p.pos;
    ctx.globalAlpha = p.color ? 0.32 : 0.85;
    ctx.fillRect(C - 140, cy - 150, 140, 290);
    ctx.fillStyle = p.neg;
    ctx.fillRect(C, cy - 150, 140, 290);
    ctx.restore();

    // Bold diagonal iron nail across the shield
    ctx.save();
    ctx.translate(C, cy - 10);
    ctx.rotate(-0.62);
    // Nail head
    ctx.fillStyle = p.white;
    ctx.fillRect(-38, -96, 76, 20);
    // Nail shank
    ctx.fillStyle = p.line;
    ctx.fillRect(-13, -76, 26, 132);
    // Tapered tip
    ctx.beginPath();
    ctx.moveTo(-13, 56);
    ctx.lineTo(13, 56);
    ctx.lineTo(0, 96);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Moisture droplet badge at bottom-right of shield
    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.moveTo(C + 68, cy + 8);
    ctx.quadraticCurveTo(C + 104, cy + 54, C + 96, cy + 82);
    ctx.arc(C + 68, cy + 82, 28, 0, Math.PI);
    ctx.quadraticCurveTo(C + 32, cy + 54, C + 68, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.restore();
  },
});
