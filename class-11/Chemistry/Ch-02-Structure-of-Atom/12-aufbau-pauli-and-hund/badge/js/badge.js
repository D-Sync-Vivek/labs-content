BADGE.create({
  title: 'RULE KEEPER', class: 11, subject: 'Chemistry', chapter: 2, topic: 12, backLines: ['Aufbau, Pauli', 'and Hund'],
  formula: 'n + l', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    for (let i = -1; i <= 1; i++) { const x = c + i * 118; H.line([[x - 50, c - 130], [x + 50, c - 130], [x + 50, c - 30], [x - 50, c - 30], [x - 50, c - 130]], p.line, 11); H.line([[x, c - 48], [x, c - 108]], p.blue, 12); H.line([[x - 18, c - 90], [x, c - 112], [x + 18, c - 90]], p.blue, 12); }
  }
});
