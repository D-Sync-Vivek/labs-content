/* Badge: Metal Master — hammer, flattened sheet & glowing wire spark (Class 7 Chemistry · Ch 4 Topic 1). */
BADGE.create({
  title: 'PROPERTIES OF METALS',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 4,
  topic: 1,
  backLines: ['Properties', 'of Metals'],
  formula: 'Malleable · Ductile',
  particles: 'electron',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 32;

    // 1. Gleaming flattened metallic sheet / anvil bar at bottom
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.roundRect(C - 165, cy + 58, 330, 34, 10);
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 6;
    ctx.stroke();

    // 2. Ductile coiled wire swooping underneath/right with electric spark
    ctx.strokeStyle = p.neg;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(C - 145, cy + 122);
    ctx.bezierCurveTo(C - 60, cy + 92, C + 25, cy + 152, C + 135, cy + 114);
    ctx.stroke();

    // Electric conduction spark on right end of wire
    ctx.fillStyle = p.line;
    ctx.beginPath();
    ctx.moveTo(C + 150, cy + 72);
    ctx.lineTo(C + 122, cy + 112);
    ctx.lineTo(C + 146, cy + 112);
    ctx.lineTo(C + 130, cy + 154);
    ctx.lineTo(C + 174, cy + 102);
    ctx.lineTo(C + 150, cy + 102);
    ctx.closePath();
    ctx.fill();

    // 3. Stylized angled blacksmith hammer striking the sheet
    ctx.save();
    ctx.translate(C - 10, cy - 18);
    ctx.rotate(-0.52);

    // Handle
    ctx.fillStyle = p.pos;
    ctx.beginPath();
    ctx.roundRect(-16, -24, 185, 34, 14);
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Hammer head
    ctx.fillStyle = p.white;
    ctx.beginPath();
    ctx.roundRect(-56, -74, 82, 134, 14);
    ctx.fill();
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();

    // 4. Impact & sonority wave arcs radiating around strike point
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    [68, 104].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(C - 64, cy + 44, r, -Math.PI * 0.92, -Math.PI * 0.56);
      ctx.stroke();
    });
  },
});
