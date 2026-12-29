/* Badge: Magnet Guardian — pair of bar magnets safely stored with iron keepers (Class 6 Physics · Ch 4 Topic 6). */
BADGE.create({
  title: 'KEEPING MAGNETS SAFE',
  class: 6,
  subject: 'PHYSICS',
  chapter: 4,
  topic: 6,
  backLines: ['Keeping', 'Magnets Safe'],
  formula: 'N–S + Keepers',
  particles: 'mixed',
  emblem: function (ctx, p, H) {
    var C = H.C, cy = C - 45;
    // Soft iron keepers on both ends
    ctx.fillStyle = p.white;
    ctx.fillRect(C - 215, cy - 110, 36, 220);
    ctx.fillRect(C + 179, cy - 110, 36, 220);

    // Top bar magnet (N-S)
    ctx.fillStyle = p.pos; ctx.fillRect(C - 172, cy - 102, 172, 74);
    ctx.fillStyle = p.neg; ctx.fillRect(C, cy - 102, 172, 74);
    H.text('N', C - 86, cy - 62, 50, p.white, false);
    H.text('S', C + 86, cy - 62, 50, p.white, false);

    // Wooden separator strip in gold
    ctx.fillStyle = p.line;
    ctx.fillRect(C - 172, cy - 18, 344, 36);

    // Bottom bar magnet (S-N — unlike poles on same side)
    ctx.fillStyle = p.neg; ctx.fillRect(C - 172, cy + 28, 172, 74);
    ctx.fillStyle = p.pos; ctx.fillRect(C, cy + 28, 172, 74);
    H.text('S', C - 86, cy + 68, 50, p.white, false);
    H.text('N', C + 86, cy + 68, 50, p.white, false);
  },
});
