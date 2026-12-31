/* Badge: Substance Classifier — three test tubes for Acid, Base, and Neutral (Class 7 Chemistry · Ch 2 Topic 3). */
BADGE.create({
  title: 'ACIDS BASES NEUTRAL',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 2,
  topic: 3,
  backLines: ['Acidic, Basic', '& Neutral'],
  formula: 'Acid · Base · Neutral',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;
    var tubes = [
      { x: C - 125, col: p.pos, tag: 'A' },
      { x: C,       col: p.neg, tag: 'B' },
      { x: C + 125, col: p.line, tag: 'N' }
    ];
    tubes.forEach(function (t) {
      // Tube liquid fill
      ctx.fillStyle = t.col;
      ctx.beginPath();
      ctx.rect(t.x - 32, cy - 10, 64, 96);
      ctx.arc(t.x, cy + 86, 32, 0, Math.PI);
      ctx.fill();

      // Tube glass outline
      ctx.strokeStyle = p.white;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(t.x - 42, cy - 135);
      ctx.lineTo(t.x + 42, cy - 135);
      ctx.moveTo(t.x - 32, cy - 135);
      ctx.lineTo(t.x - 32, cy + 86);
      ctx.arc(t.x, cy + 86, 32, Math.PI, 0, true);
      ctx.lineTo(t.x + 32, cy - 135);
      ctx.stroke();

      H.text(t.tag, t.x, cy + 54, 44, t.col === p.line ? p.text : p.white, false);
    });
  },
});
