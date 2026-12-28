BADGE.create({
  title: 'ORDER FINDER', class: 11, subject: 'Chemistry', chapter: 3, topic: 1, backLines: ['Why Classify', 'Elements'],
  formula: '31 → 63 → 118', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const x = c - 159 + j * 106, y = c - 186 + i * 96; if (i === 1 && j === 2) { H.line([[x - 34, y - 34], [x + 34, y - 34], [x + 34, y + 34], [x - 34, y + 34], [x - 34, y - 34]], p.blue, 8); continue; } H.line([[x - 34, y - 34], [x + 34, y - 34], [x + 34, y + 34], [x - 34, y + 34], [x - 34, y - 34]], p.line, 8); H.sphere(x, y, 15, i === 1 ? 1 : -1); }
  }
});
