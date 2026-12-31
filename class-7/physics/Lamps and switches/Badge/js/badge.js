BADGE.create({
  title: 'LAMPS & SWITCHES',
  class: 7,
  subject: 'PHYSICS',
  chapter: 6,
  topic: 2,
  backLines: ['A Switch Opens or Closes', 'the Lamp Circuit'],
  formula: 'CLOSED PATH → LAMP ON',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 15;

    ctx.save();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    H.line([[C - 205, cy + 110], [C - 205, cy - 115], [C - 80, cy - 115]], p.pos, 11);
    H.line([[C + 80, cy - 115], [C + 205, cy - 115], [C + 205, cy + 110], [C + 80, cy + 110]], p.neg, 11);
    H.line([[C - 80, cy + 110], [C - 205, cy + 110]], p.neg, 11);

    ctx.fillStyle = '#f5d477';
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(C, cy - 115, 65, Math.PI, 0);
    ctx.quadraticCurveTo(C + 48, cy - 30, C + 28, cy - 15);
    ctx.lineTo(C - 28, cy - 15);
    ctx.quadraticCurveTo(C - 48, cy - 30, C - 65, cy - 115);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    H.line([[C - 20, cy - 12], [C - 14, cy + 12], [C + 14, cy + 12], [C + 20, cy - 12]], p.line, 10);
    H.line([[C - 11, cy + 30], [C + 11, cy + 30]], p.line, 8);
    H.line([[C - 8, cy + 45], [C + 8, cy + 45]], p.line, 7);
    H.line([[C - 205, cy + 110], [C - 205, cy + 190], [C - 80, cy + 190]], p.neg, 11);
    H.line([[C + 80, cy + 190], [C + 205, cy + 190], [C + 205, cy + 110]], p.neg, 11);

    ctx.save();
    ctx.fillStyle = '#344b67';
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(C - 80, cy + 160, 160, 58, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    H.sphere(C - 55, cy + 190, 13, -1);
    H.sphere(C + 55, cy + 190, 13, 1);
    H.line([[C - 55, cy + 190], [C + 55, cy + 190]], p.line, 12);
    H.text('LAMP', C, cy - 83, 24, p.white, true);
    H.text('SWITCH', C, cy + 190, 20, p.white, true);
    H.text('ON', C + 150, cy + 235, 22, p.white, false);

    for (var i = 0; i < 6; i++) {
      var a = Math.PI + i * Math.PI / 5;
      H.line([
        [C + Math.cos(a) * 78, cy - 115 + Math.sin(a) * 78],
        [C + Math.cos(a) * 105, cy - 115 + Math.sin(a) * 105]
      ], p.line, 7);
    }
  }
});
