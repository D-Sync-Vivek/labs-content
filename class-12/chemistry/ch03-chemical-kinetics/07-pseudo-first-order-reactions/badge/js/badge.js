BADGE.create({
  title: 'PSEUDO FIRST ORDER', class: 12, subject: 'Chemistry', chapter: 3, topic: 7, backLines: ['Pseudo First-order', 'Reactions'],
  formula: 'k′ = k [H₂O]', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* one ester molecule in a crowd of water inside a flask */
    H.line([[c - 45, y - 150], [c - 45, y - 60], [c - 150, y + 120], [c - 130, y + 145], [c + 130, y + 145], [c + 150, y + 120], [c + 45, y - 60], [c + 45, y - 150]], p.line, 11); H.line([[c - 62, y - 150], [c + 62, y - 150]], p.line, 14);
    [[-20, -20], [28, -8], [-62, 40], [62, 44], [-98, 108], [-46, 112], [48, 112], [100, 108], [-6, 122]].forEach(q => H.dot ? H.dot(c + q[0], y + q[1], 17, p.neg) : (ctx.fillStyle = p.neg, ctx.beginPath(), ctx.arc(c + q[0], y + q[1], 17, 0, 7), ctx.fill()));
    ctx.fillStyle = p.pos; ctx.beginPath(); ctx.arc(c, y + 54, 34, 0, 7); ctx.fill();
  }
});
