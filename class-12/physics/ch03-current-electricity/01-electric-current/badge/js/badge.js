/* Emblem: electrons in a wire passing through a gate, with the current arrow the other way. */
BADGE.create({
  title: "CURRENT COUNTER", class: 12, subject: 'Physics', chapter: 3, topic: 1, backLines: ["Electric","Current"],
  formula: "I = Q/t", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 25; H.arrow(c - 165, c - 150, c + 175, c - 150, p.pos, 20);
    const ring = (a, b) => { const q = []; for (let i = 0; i <= 30; i++) { const k = a + (b - a) * i / 30; q.push([c + 42 * Math.cos(k), y + 118 * Math.sin(k)]); } H.line(q, p.line, 20); };
    ring(-Math.PI / 2, Math.PI / 2); H.line([[c - 215, y - 62], [c + 215, y - 62]], p.white, 9); H.line([[c - 215, y + 62], [c + 215, y + 62]], p.white, 9);
    for (const [x, d] of [[-165, 20], [-75, -18], [70, 22], [160, -16]]) H.sphere(c + x, y + d, 34, -1); ring(Math.PI / 2, Math.PI * 1.5);
  }
});
