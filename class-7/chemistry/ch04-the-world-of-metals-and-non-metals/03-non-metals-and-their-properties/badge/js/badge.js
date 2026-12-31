/* Badge: Non-Metal Sleuth — sulfur gas jar & blue-to-red litmus strip (Class 7 Chemistry · Ch 4 Topic 3). */
BADGE.create({
  title: 'NON-METALS',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 4,
  topic: 3,
  backLines: ['Non-Metals &', 'Properties'],
  formula: 'Non-metal + O₂ → Acid',
  particles: 'proton',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 40;

    // Left: 3D-style gas jar silhouette holding sulfur dioxide fumes
    var jx = C - 78, jy = cy - 110, jw = 154, jh = 212;
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(jx - jw / 2, jy);
    ctx.lineTo(jx - jw / 2, jy + jh - 22);
    ctx.quadraticCurveTo(jx - jw / 2, jy + jh, jx - jw / 2 + 22, jy + jh);
    ctx.lineTo(jx + jw / 2 - 22, jy + jh);
    ctx.quadraticCurveTo(jx + jw / 2, jy + jh, jx + jw / 2, jy + jh - 22);
    ctx.lineTo(jx + jw / 2, jy);
    ctx.stroke();

    // Gas jar lid
    ctx.fillStyle = p.line;
    ctx.fillRect(jx - jw / 2 - 14, jy - 22, jw + 28, 22);

    // Deflagrating spoon rod + sulfur cup inside jar
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(jx, jy - 22);
    ctx.lineTo(jx, jy + 132);
    ctx.stroke();

    // Pale-blue flame / sulfur glow inside cup
    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.moveTo(jx, jy + 48);
    ctx.quadraticCurveTo(jx + 40, jy + 92, jx + 26, jy + 126);
    ctx.quadraticCurveTo(jx, jy + 144, jx - 26, jy + 126);
    ctx.quadraticCurveTo(jx - 40, jy + 92, jx, jy + 48);
    ctx.closePath();
    ctx.fill();

    // Sulfur powder & spoon cup
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.arc(jx, jy + 134, 34, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    // Rising SO2 gas bubbles
    ctx.fillStyle = p.white;
    [[jx - 38, jy + 42, 10], [jx + 36, jy + 26, 12], [jx + 28, jy + 72, 8]].forEach(function (b) {
      ctx.beginPath();
      ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2);
      ctx.fill();
    });

    // Right: Blue litmus strip turning crimson-red in acidic non-metal oxide solution
    var sx = C + 74, sy = cy - 115, sw = 74, sh = 225;
    ctx.fillStyle = p.neg;
    ctx.fillRect(sx, sy, sw, 118);
    ctx.fillStyle = p.pos;
    ctx.fillRect(sx, sy + 118, sw, sh - 118);

    // Acid droplet falling onto strip
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(sx + sw / 2, sy - 42);
    ctx.quadraticCurveTo(sx + sw / 2 + 24, sy - 10, sx + sw / 2 + 18, sy + 6);
    ctx.arc(sx + sw / 2, sy + 6, 18, 0, Math.PI);
    ctx.quadraticCurveTo(sx + sw / 2 - 24, sy - 10, sx + sw / 2, sy - 42);
    ctx.closePath();
    ctx.fill();

    // Crisp white border around litmus strip
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 8;
    ctx.strokeRect(sx, sy, sw, sh);
  },
});
