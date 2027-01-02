/* Emblem: a power curve; the parts below the line flow back. */
BADGE.create({
  title: "POWER SAVER", class: 12, subject: 'Physics', chapter: 7, topic: 5, backLines: ["Power in an", "AC Circuit"],
  formula: "P = VI cos φ", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 10, f = u => .5 - Math.cos(u), L = []; for (let i = 0; i <= 90; i++) { const u = -1.05 + i / 90 * (4 * Math.PI + .2); L.push([c - 205 + i / 90 * 410, y - 88 * f(u), f(u)]); }
    H.line([[c - 218, y], [c + 218, y]], p.line, 7); let s = [L[0]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; s.push(b); if ((a[2] < 0) !== (b[2] < 0) || i === L.length - 1) { H.line(s.map(q => [q[0], q[1]]), a[2] < 0 ? p.neg : p.pos, 15); s = [b]; } }
  }
});
