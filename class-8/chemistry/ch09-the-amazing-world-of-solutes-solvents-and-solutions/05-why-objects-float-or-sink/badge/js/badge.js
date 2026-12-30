/* Emblem: water with waves, an orange that floats with its peel and a ball that has sunk, with arrows up and down. */
BADGE.create({
  title: "FLOAT MASTER", class: 8, subject: 'Chemistry', chapter: 9, topic: 5, backLines: ["Why Objects", "Float or Sink"],
  formula: "Compare Densities", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, ball = (x, y, r, col, low) => { if (p.color) { const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, low); ctx.fillStyle = g; } else ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    const wave = (y, x0, x1) => { const L = []; for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40; L.push([x, y + 9 * Math.sin((x - c) / 21)]); } return L; };
    ball(c - 72, c - 70, 58, p.line, '#a37406'); ball(c + 78, c + 82, 44, p.pos, '#6e0a1e');
    H.line(wave(c - 52, c - 190, c - 138), p.white, 13); H.line(wave(c - 52, c - 6, c + 190), p.white, 13); H.line(wave(c - 4, c - 165, c + 20), p.white, 6);
    H.line([[c - 72, c + 108], [c - 72, c + 26]], p.line, 12); H.line([[c - 98, c + 54], [c - 72, c + 24], [c - 46, c + 54]], p.line, 12); H.line([[c + 78, c - 34], [c + 78, c + 18]], p.pos, 12); H.line([[c + 54, c - 6], [c + 78, c + 22], [c + 102, c - 6]], p.pos, 12); H.line([[c - 150, c + 140], [c + 150, c + 140]], p.white, 13);
  }
});
