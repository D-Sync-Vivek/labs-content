/* Emblem: a tall vessel of water with three jets; the deepest one is the strongest. */
BADGE.create({
  title: "DEPTH DIVER", class: 8, subject: 'Physics', chapter: 6, topic: 2, backLines: ["Pressure in","Liquids"],
  formula: "Deeper → More", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, x = c - 170, w = 150, top = c - 235, bot = c + 105; ctx.fillStyle = p.neg; ctx.fillRect(x, top + 45, w, bot - top - 45);
    H.line([[x, top], [x, bot], [x + w, bot], [x + w, top]], p.white, 14);
    [[top + 95, 95, 12], [top + 185, 165, 18], [top + 275, 235, 24]].forEach(([y, far, r]) => { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([x + w + 8 + far * u, y + (bot + 8 - y) * u * u]); } H.line(pts, p.line, r); });
  }
});
