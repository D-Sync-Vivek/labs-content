BADGE.create({
  title: 'CIRCUIT SYMBOLS',
  class: 7,
  subject: 'PHYSICS',
  chapter: 6,
  topic: 3,
  backLines: ['Read a Circuit Diagram', 'with Standard Symbols'],
  formula: 'SYMBOLS → CIRCUIT',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 15;

    H.line([[C - 180, cy - 120], [C - 180, cy - 55]], p.pos, 11);
    H.line([[C - 180, cy + 25], [C - 180, cy + 78]], p.neg, 11);
    H.line([[C - 180, cy + 78], [C - 60, cy + 78]], p.neg, 11);
    H.line([[C + 60, cy + 78], [C + 180, cy + 78], [C + 180, cy - 120]], p.neg, 11);
    H.line([[C - 180, cy - 120], [C + 180, cy - 120]], p.pos, 11);
    H.line([[C - 60, cy + 78], [C - 25, cy + 78]], p.line, 8);
    H.line([[C + 25, cy + 78], [C + 60, cy + 78]], p.line, 8);
    H.sphere(C - 25, cy + 78, 8, -1);
    H.sphere(C + 25, cy + 78, 8, 1);
    H.line([[C - 25, cy + 78], [C + 25, cy + 78]], p.line, 9);
    H.line([[C + 180, cy - 120], [C + 180, cy - 35]], p.neg, 11);
    ctx.save();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(C + 180, cy + 5, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    H.line([[C + 155, cy - 20], [C + 205, cy + 30]], p.line, 8);
    H.line([[C + 205, cy - 20], [C + 155, cy + 30]], p.line, 8);
    H.line([[C + 180, cy + 53], [C + 180, cy + 78]], p.neg, 11);
    H.line([[C - 220, cy - 35], [C - 140, cy - 35]], p.line, 12);
    H.line([[C - 205, cy + 5], [C - 155, cy + 5]], p.line, 8);

    H.text('CELL', C - 180, cy + 48, 19, p.white, true);
    H.text('LAMP', C + 180, cy + 88, 19, p.white, true);
    H.text('SWITCH', C, cy + 120, 19, p.white, true);
  }
});
