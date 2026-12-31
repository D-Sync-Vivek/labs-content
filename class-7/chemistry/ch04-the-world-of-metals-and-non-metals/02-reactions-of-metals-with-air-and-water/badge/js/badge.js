/* Badge: Oxide Observer — Bunsen flame + MgO starburst & 3 rusting test tubes (Class 7 Chemistry · Ch 4 Topic 2). */
BADGE.create({
  title: 'METALS AIR & WATER',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 4,
  topic: 2,
  backLines: ['Metals with', 'Air & Water'],
  formula: 'Metal + O₂ → Basic',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;

    // Left motif: Bunsen flame + dazzling MgO starburst
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.moveTo(C - 115, cy - 125);
    ctx.quadraticCurveTo(C - 48, cy - 28, C - 62, cy + 44);
    ctx.arc(C - 115, cy + 44, 53, 0, Math.PI);
    ctx.quadraticCurveTo(C - 182, cy - 28, C - 115, cy - 125);
    ctx.closePath();
    ctx.fill();

    // Inner blue/gold core of flame
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(C - 115, cy - 55);
    ctx.quadraticCurveTo(C - 82, cy + 2, C - 88, cy + 46);
    ctx.arc(C - 115, cy + 46, 27, 0, Math.PI);
    ctx.quadraticCurveTo(C - 148, cy + 2, C - 115, cy - 55);
    ctx.closePath();
    ctx.fill();

    // Bright MgO flash star at flame tip
    ctx.fillStyle = p.white;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var r = i % 2 === 0 ? 34 : 13;
      var a = (i / 8) * Math.PI * 2;
      var sx = C - 115 + Math.cos(a) * r;
      var sy = cy - 112 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();

    // Right motif: 3 classic rusting test tubes (A: rusty red-brown, B: oil + water, C: dry)
    var tubes = [
      { x: C + 12,  fill: p.pos,   top: p.neg  },
      { x: C + 86,  fill: p.neg,   top: p.line },
      { x: C + 160, fill: p.white, top: null   }
    ];
    tubes.forEach(function (t) {
      // Tube liquid / contents at bottom half
      ctx.fillStyle = t.fill;
      ctx.beginPath();
      ctx.roundRect(t.x - 20, cy + 16, 40, 88, [0, 0, 20, 20]);
      ctx.fill();

      // Oil seal band on Tube B
      if (t.top && t.x === C + 86) {
        ctx.fillStyle = t.top;
        ctx.fillRect(t.x - 20, cy + 2, 40, 16);
      }

      // Crisp tube glass outline
      ctx.strokeStyle = p.white;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(t.x - 21, cy - 86, 42, 192, [4, 4, 21, 21]);
      ctx.stroke();

      // Tube top rim lip
      ctx.beginPath();
      ctx.moveTo(t.x - 27, cy - 86);
      ctx.lineTo(t.x + 27, cy - 86);
      ctx.stroke();
    });

    // Horizontal wooden rack bar across the 3 tubes
    ctx.fillStyle = p.line;
    ctx.fillRect(C - 18, cy - 28, 208, 12);
  },
});
