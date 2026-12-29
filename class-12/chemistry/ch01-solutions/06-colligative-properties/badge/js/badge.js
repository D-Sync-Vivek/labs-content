BADGE.create({
  title: 'FROST FIGHTER', class: 12, subject: 'Chemistry', chapter: 1, topic: 6, backLines: ['Colligative', 'Properties'],
  formula: 'ΔT = K × m', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 60;
    /* a snowflake with solute particles at its tips */
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, P = (r, d) => [c + r * Math.cos(a) + d * Math.sin(a), y + r * Math.sin(a) - d * Math.cos(a)]; H.line([[c, y], P(135, 0)], p.line, 11); H.line([P(112, 38), P(75, 0), P(112, -38)], p.line, 8); H.sphere(...P(155, 0), 17, i % 2 ? 1 : -1); } H.sphere(c, y, 24, 1);
  }
});
