BADGE.create({
  title: 'TABLE MASTER', class: 11, subject: 'Chemistry', chapter: 3, topic: 3, backLines: ['Modern', 'Periodic Law'],
  formula: '√ν = a(Z − b)', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const cell = (x, y, col) => H.line([[x, y], [x + 34, y], [x + 34, y + 34], [x, y + 34], [x, y]], col, 6); for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { if (r === 0 && k > 0 && k < 8) continue; if (r === 1 && k > 1 && k < 5) continue; cell(c - 189 + k * 42, c - 176 + r * 42, r === 2 && k === 6 ? p.blue : p.line); } H.sphere(c - 189 + 6 * 42 + 17, c - 176 + 84 + 17, 13, 1);
  }
});
