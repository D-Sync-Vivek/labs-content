BADGE.create({
  title: 'ELECTRIC CIRCUITS',
  class: 7,
  subject: 'PHYSICS',
  chapter: 6,
  topic: 5,
  backLines: ['Complete or Broken', 'Series or Parallel'],
  formula: 'CLOSED CIRCUIT',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 15;

    H.line([[C - 190, cy - 130], [C - 55, cy - 130]], p.pos, 11);
    H.line([[C + 55, cy - 130], [C + 190, cy - 130], [C + 190, cy + 130], [C - 190, cy + 130], [C - 190, cy - 130]], p.neg, 11);

    H.line([[C - 55, cy - 130], [C - 55, cy - 175], [C + 55, cy - 175], [C + 55, cy - 130]], p.pos, 10);
    H.line([[C - 30, cy - 175], [C + 30, cy - 175]], p.line, 8);
    H.line([[C - 20, cy - 195], [C + 20, cy - 195]], p.line, 8);

    H.line([[C - 190, cy - 130], [C - 190, cy - 45]], p.pos, 11);
    H.line([[C - 220, cy - 45], [C - 140, cy - 45]], p.line, 12);
    H.line([[C - 205, cy - 5], [C - 155, cy - 5]], p.line, 8);
    H.line([[C - 180, cy - 5], [C - 180, cy + 130]], p.neg, 11);

    [-35, 35].forEach(function (x) {
      ctx.save();
      ctx.strokeStyle = p.line;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(C + x, cy + 5, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      H.line([[C + x - 24, cy - 20], [C + x + 24, cy + 30]], p.line, 8);
      H.line([[C + x + 24, cy - 20], [C + x - 24, cy + 30]], p.line, 8);
    });

    H.line([[C - 190, cy + 130], [C - 190, cy + 130]], p.neg, 11);
    H.text('SOURCE', C, cy - 220, 20, p.white, true);
    H.text('SWITCH', C - 180, cy + 72, 18, p.white, true);
    H.text('LAMPS', C, cy + 82, 20, p.white, true);
  }
});
