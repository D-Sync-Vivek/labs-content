/* Badge: Change Classifier — reversible cycle & irreversible arrow emblem (Class 7 Chemistry · Ch 5 Topic 5). */
BADGE.create({
  title: 'CHANGE CLASSIFIER',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 5,
  backLines: ['Reversible &', 'Irreversible'],
  formula: 'Reversible ⇌ · Irreversible →',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 30;

    // Left: circular reversible twin-arrow cycle
    var lx = C - 108, r = 74;
    ctx.strokeStyle = p.neg;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(lx, cy, r, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();

    ctx.strokeStyle = p.line;
    ctx.beginPath();
    ctx.arc(lx, cy, r, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    // Arrowheads on twin cycle
    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.moveTo(lx + r * Math.cos(-Math.PI * 0.15) + 18, cy + r * Math.sin(-Math.PI * 0.15) + 10);
    ctx.lineTo(lx + r * Math.cos(-Math.PI * 0.15) - 22, cy + r * Math.sin(-Math.PI * 0.15) - 6);
    ctx.lineTo(lx + r * Math.cos(-Math.PI * 0.15) + 2,  cy + r * Math.sin(-Math.PI * 0.15) - 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(lx + r * Math.cos(Math.PI * 0.85) - 18, cy + r * Math.sin(Math.PI * 0.85) - 10);
    ctx.lineTo(lx + r * Math.cos(Math.PI * 0.85) + 22, cy + r * Math.sin(Math.PI * 0.85) + 6);
    ctx.lineTo(lx + r * Math.cos(Math.PI * 0.85) - 2,  cy + r * Math.sin(Math.PI * 0.85) + 34);
    ctx.closePath();
    ctx.fill();

    // Centre dividing line
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(C, cy - 92);
    ctx.lineTo(C, cy + 92);
    ctx.stroke();

    // Right: bold one-way irreversible arrow + stop bar
    var rx0 = C + 36, rx1 = C + 152;
    H.arrow(rx0, cy, rx1, cy, p.pos, 18);

    ctx.strokeStyle = p.white;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx1 + 26, cy - 58);
    ctx.lineTo(rx1 + 26, cy + 58);
    ctx.stroke();
  },
});
