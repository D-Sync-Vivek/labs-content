/* Emblem: parallel rays meet behind a convex lens. */
BADGE.create({
  title: "LENS MASTER", class: 8, subject: 'Physics', chapter: 10, topic: 5, backLines: ["Lenses: Convex","and Concave"],
  formula: "Rays come together", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55, x = c - 60, fx = c + 150;
    for (const h of [-130, -65, 0, 65, 130]) { H.line([[c - 290, y + h], [x, y + h]], p.line, 11); H.line([[x, y + h], [fx, y], [fx + 90, y - h * 90 / (fx - x)]], p.line, 11); }
    ctx.fillStyle = p.neg; ctx.globalAlpha = p.color ? .75 : 1; ctx.beginPath(); ctx.moveTo(x, y - 200); ctx.quadraticCurveTo(x + 95, y, x, y + 200); ctx.quadraticCurveTo(x - 95, y, x, y - 200); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = p.white; ctx.lineWidth = 10; ctx.stroke();
    H.sphere(fx, y, 24, 0);
  }
});
