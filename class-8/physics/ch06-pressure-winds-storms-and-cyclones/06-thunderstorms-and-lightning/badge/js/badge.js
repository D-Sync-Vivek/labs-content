/* Emblem: a charged cloud with a flash of lightning. */
BADGE.create({
  title: "STORM SPOTTER", class: 8, subject: 'Physics', chapter: 6, topic: 6, backLines: ["Thunderstorms","and Lightning"],
  formula: "3 s → 1 km", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 130; ctx.fillStyle = p.white; for (const [x, dy, r] of [[-130, 20, 66], [-50, -30, 86], [55, -20, 80], [135, 24, 60]]) { ctx.beginPath(); ctx.arc(c + x, y + dy, r, 0, 7); ctx.fill(); } ctx.fillRect(c - 130, y + 10, 265, 74);
    ctx.fillStyle = p.line; ctx.beginPath(); for (const [x, dy] of [[24, 60], [-62, 190], [-8, 190], [-44, 306], [74, 152], [16, 152], [66, 60]]) ctx.lineTo(c + x, y + dy); ctx.closePath(); ctx.fill();
    H.sphere(c - 62, y - 26, 30, 1); H.sphere(c + 56, y - 26, 30, 1); H.sphere(c - 100, y + 46, 28, -1); H.sphere(c + 118, y + 46, 28, -1);
  }
});
