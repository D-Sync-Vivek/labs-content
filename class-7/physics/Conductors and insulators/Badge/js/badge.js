BADGE.create({
  title: 'CONDUCTORS & INSULATORS',
  class: 7,
  subject: 'PHYSICS',
  chapter: 6,
  topic: 4,
  backLines: ['Which Materials Let', 'Electric Current Flow?'],
  formula: 'TEST THE MATERIAL',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 15;

    H.line([[C - 180, cy - 125], [C - 62, cy - 125]], p.pos, 11);
    H.line([[C + 62, cy - 125], [C + 180, cy - 125], [C + 180, cy + 125], [C - 180, cy + 125], [C - 180, cy + 25]], p.neg, 11);
    H.line([[C - 180, cy - 25], [C - 180, cy - 125]], p.pos, 11);

    ctx.save();
    ctx.fillStyle = '#d18b45';
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(C - 62, cy - 150, 124, 50, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4d8cbf';
    ctx.beginPath();
    ctx.roundRect(C, cy - 150, 62, 50, 0);
    ctx.fill();
    ctx.restore();
    H.text('TEST', C, cy - 125, 18, p.white, true);

    H.line([[C + 180, cy - 125], [C + 180, cy - 48]], p.neg, 11);
    ctx.save();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(C + 180, cy, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    H.line([[C + 155, cy - 25], [C + 205, cy + 25]], p.line, 8);
    H.line([[C + 205, cy - 25], [C + 155, cy + 25]], p.line, 8);
    H.line([[C + 180, cy + 48], [C + 180, cy + 125]], p.neg, 11);

    H.line([[C - 220, cy - 25], [C - 140, cy - 25]], p.line, 12);
    H.line([[C - 205, cy + 15], [C - 155, cy + 15]], p.line, 8);
    H.text('CELL', C - 180, cy + 62, 19, p.white, true);
    H.text('LAMP', C + 180, cy + 75, 19, p.white, true);
    H.text('CONDUCTOR OR INSULATOR?', C, cy + 175, 19, p.white, false);
  }
});
