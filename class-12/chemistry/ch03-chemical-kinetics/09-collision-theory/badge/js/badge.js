BADGE.create({
  title: 'COLLISION THEORY', class: 12, subject: 'Chemistry', chapter: 3, topic: 9, backLines: ['Collision', 'Theory'],
  formula: 'Rate = P Z e^(−Ea/RT)', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* two molecules meeting, with a flash between them */
    ctx.save(); ctx.translate(c, y - 5); ctx.fillStyle = '#ffd23c'; ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, r = i % 2 ? 42 : 98; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
    H.sphere(c - 72, y - 5, 48, -1); H.sphere(c + 72, y - 5, 48, 1); H.sphere(c - 125, y - 50, 27, 1); H.sphere(c + 125, y + 42, 27, -1);
    for (const d of [-26, 0, 26]) { H.line([[c - 185, y + 32 + d], [c - 135, y + 32 + d]], p.line, 8); H.line([[c + 185, y - 40 + d], [c + 135, y - 40 + d]], p.line, 8); }
  }
});
