BADGE.create({
  title: 'GIBBS ENERGY', class: 12, subject: 'Chemistry', chapter: 2, topic: 4, backLines: ['Gibbs Energy', 'and Cell EMF'],
  formula: 'ΔG = −nFE', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a weight lifted by a pulley, driven by a cell */
    H.line([[c - 150, y - 140], [c + 150, y - 140]], p.line, 12); ctx.strokeStyle = p.line; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c + 60, y - 105, 32, 0, 7); ctx.stroke(); H.line([[c + 92, y - 105], [c + 92, y + 20]], p.line, 7); H.line([[c + 92, y + 45], [c + 92, y + 95]], p.pos, 60);
    H.line([[c + 28, y - 105], [c - 80, y + 40]], p.line, 7); H.line([[c - 80, y + 60], [c - 80, y + 120]], p.neg, 64); H.line([[c - 80, y + 34], [c - 80, y + 44]], p.line, 24); H.arrow(c + 15, y + 80, c + 15, y - 20, p.line, 10);
  }
});
