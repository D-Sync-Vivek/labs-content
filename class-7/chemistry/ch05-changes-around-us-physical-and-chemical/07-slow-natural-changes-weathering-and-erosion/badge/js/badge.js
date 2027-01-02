/* Badge: Earth Sculptor — weathered peak, winding river & sediment delta (Class 7 Chemistry · Ch 5 Topic 7). */
BADGE.create({
  title: 'EARTH SCULPTOR',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 5,
  topic: 7,
  backLines: ['Weathering', '& Erosion'],
  formula: 'Rock → Soil → Delta',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;

    // Left fractured mountain rock block (gold)
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(C - 178, cy + 72);
    ctx.lineTo(C - 122, cy - 92);
    ctx.lineTo(C - 34, cy - 128);
    ctx.lineTo(C - 12, cy - 26);
    ctx.lineTo(C - 48, cy + 72);
    ctx.closePath();
    ctx.fill();

    // Right fractured mountain rock block (gold, pried apart by weathering fissure)
    ctx.beginPath();
    ctx.moveTo(C + 14, cy - 118);
    ctx.lineTo(C + 96, cy - 82);
    ctx.lineTo(C + 178, cy + 72);
    ctx.lineTo(C + 54, cy + 72);
    ctx.lineTo(C + 24, cy - 18);
    ctx.closePath();
    ctx.fill();

    // Small weathered talus rock pebbles tumbling down left side
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.arc(C - 140, cy + 96, 17, 0, Math.PI * 2);
    ctx.arc(C - 102, cy + 114, 13, 0, Math.PI * 2);
    ctx.arc(C + 138, cy + 98, 15, 0, Math.PI * 2);
    ctx.fill();

    // Crisp rock facet outline
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(C - 178, cy + 72);
    ctx.lineTo(C - 122, cy - 92);
    ctx.lineTo(C - 34, cy - 128);
    ctx.lineTo(C - 12, cy - 26);
    ctx.moveTo(C + 14, cy - 118);
    ctx.lineTo(C + 96, cy - 82);
    ctx.lineTo(C + 178, cy + 72);
    ctx.stroke();

    // Winding river stream flowing through fissure into fan-shaped delta
    ctx.fillStyle = p.neg;
    ctx.beginPath();
    ctx.moveTo(C - 8, cy - 36);
    ctx.quadraticCurveTo(C + 34, cy + 16, C - 12, cy + 58);
    ctx.lineTo(C + 98, cy + 118);
    ctx.quadraticCurveTo(C, cy + 148, C - 96, cy + 118);
    ctx.lineTo(C - 42, cy + 56);
    ctx.quadraticCurveTo(C + 2, cy + 14, C - 16, cy - 32);
    ctx.closePath();
    ctx.fill();

    // White water current shimmer line
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(C - 6, cy - 10);
    ctx.quadraticCurveTo(C + 14, cy + 28, C - 14, cy + 66);
    ctx.quadraticCurveTo(C - 28, cy + 88, C + 12, cy + 112);
    ctx.stroke();

    // Wind / weathering wave accents above the peak
    ctx.strokeStyle = p.pos;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(C - 148, cy - 142);
    ctx.quadraticCurveTo(C - 98, cy - 164, C - 54, cy - 146);
    ctx.moveTo(C + 54, cy - 146);
    ctx.quadraticCurveTo(C + 104, cy - 166, C + 148, cy - 138);
    ctx.stroke();
  },
});
