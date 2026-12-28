BADGE.create({
  title: 'MATTER WAVE RIDER', class: 11, subject: 'Chemistry', chapter: 2, topic: 8, backLines: ['Dual Behaviour', 'of Matter'],
  formula: 'λ = h/mv', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const ring = R => { const a = []; for (let i = 0; i <= 72; i++) a.push([c + 70 + R * Math.cos(i / 36 * Math.PI), c - 80 + R * Math.sin(i / 36 * Math.PI)]); H.line(a, p.line, 11); }; ring(60); ring(110); H.sphere(c + 70, c - 80, 20, 0); const w = []; for (let i = 0; i <= 40; i++) w.push([c - 180 + i * 3.6, c - 80 - 34 * Math.sin(i / 40 * 4 * Math.PI)]); H.line(w, p.blue, 11); H.sphere(c - 200, c - 80, 30, -1);
  }
});
