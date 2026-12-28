BADGE.create({
  title: 'ORBITAL ARCHITECT', class: 11, subject: 'Chemistry', chapter: 2, topic: 11, backLines: ['Orbitals and', 'Quantum Numbers'],
  formula: 'n · l · m · s', particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C;
    const lobe = (a, col) => { const P = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI - Math.PI / 2, R = 180 * Math.pow(Math.cos(t), 1.4), b = a + t * .42; P.push([c + R * Math.cos(b), c - 80 + R * Math.sin(b)]); } H.line(P, col, 14); }; lobe(-Math.PI / 4, p.line); lobe(3 * Math.PI / 4, p.line); lobe(Math.PI / 4, p.blue); lobe(-3 * Math.PI / 4, p.blue); H.sphere(c, c - 80, 24, 1);
  }
});
