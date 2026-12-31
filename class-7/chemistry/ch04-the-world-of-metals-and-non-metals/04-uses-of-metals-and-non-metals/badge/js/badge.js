/* Badge: Material Engineer — metallic gear/wire + oxygen molecule motif (Class 7 Chemistry · Ch 4 Topic 4). */
BADGE.create({
  title: 'EVERYDAY MATERIALS',
  class: 7,
  subject: 'CHEMISTRY',
  chapter: 4,
  topic: 4,
  backLines: ['Uses of Metals', '& Non-Metals'],
  formula: 'Metals & Non-Metals',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 44;

    // Left motif: Precision golden metal gear (representing metals in tools, wires & machines)
    var gx = C - 86, gy = cy + 6;
    ctx.fillStyle = p.line;
    ctx.beginPath();
    var teeth = 8, rOut = 92, rIn = 68;
    for (var i = 0; i < teeth * 2; i++) {
      var a0 = (i / (teeth * 2)) * Math.PI * 2;
      var a1 = ((i + 0.55) / (teeth * 2)) * Math.PI * 2;
      var rr = i % 2 === 0 ? rOut : rIn;
      if (i === 0) ctx.moveTo(gx + Math.cos(a0) * rr, gy + Math.sin(a0) * rr);
      else ctx.lineTo(gx + Math.cos(a0) * rr, gy + Math.sin(a0) * rr);
      ctx.lineTo(gx + Math.cos(a1) * rr, gy + Math.sin(a1) * rr);
    }
    ctx.closePath();
    ctx.fill();

    // Gear center hub cutout
    ctx.fillStyle = p.enamel;
    ctx.beginPath();
    ctx.arc(gx, gy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 7;
    ctx.stroke();

    // Stylized coiled wire arc beneath gear
    ctx.strokeStyle = p.pos;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(gx, gy + 94, 48, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Right motif: Diatomic Oxygen (O2) molecule (representing life-giving non-metals)
    var ox1 = C + 74, oy1 = cy - 46;
    var ox2 = C + 126, oy2 = cy + 54;

    // Double covalent bond bars
    ctx.strokeStyle = p.white;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(ox1 - 10, oy1 + 6); ctx.lineTo(ox2 - 10, oy2 + 6);
    ctx.moveTo(ox1 + 10, oy1 - 6); ctx.lineTo(ox2 + 10, oy2 - 6);
    ctx.stroke();

    // Two oxygen spheres
    H.sphere(ox1, oy1, 46, -1);
    H.sphere(ox2, oy2, 46, -1);

    // Subtle "O" lettering on spheres using palette white
    H.text('O', ox1, oy1 + 2, 42, p.white, false);
    H.text('O', ox2, oy2 + 2, 42, p.white, false);
  },
});
