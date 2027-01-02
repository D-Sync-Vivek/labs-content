BADGE.create({
  title: 'CONDUCTION OF HEAT',
  class: 7,
  subject: 'PHYSICS',
  chapter: 4,
  topic: 1,
  backLines: ['Heat Travels Through Solids', 'Without Bulk Movement'],
  formula: 'HOT END → COLD END',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, y = C - 15;

    ctx.save();
    ctx.fillStyle = '#294561';
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(C - 205, y - 55, 410, 110, 22);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    var colors = ['#d94b32', '#e87835', '#f0ad43', '#e9c66e', '#92aeb7', '#729bb3', '#507e9d'];
    for (var i = 0; i < colors.length; i++) {
      ctx.save();
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.roundRect(C - 190 + i * 54, y - 37, 49, 74, 12);
      ctx.fill();
      ctx.restore();
    }

    H.line([[C - 180, y - 105], [C - 180, y - 72]], '#e55a35', 10);
    H.line([[C - 140, y - 120], [C - 140, y - 73]], '#f0ad43', 10);
    H.line([[C - 100, y - 105], [C - 100, y - 72]], '#e55a35', 10);

    H.arrow(C - 115, y + 100, C + 125, y + 100, p.line, 13);
    H.text('HOT', C - 160, y + 165, 25, p.white, true);
    H.text('COOL', C + 160, y + 165, 25, p.white, true);
    H.text('SOLID BAR', C, y, 22, p.white, true);
  }
});
