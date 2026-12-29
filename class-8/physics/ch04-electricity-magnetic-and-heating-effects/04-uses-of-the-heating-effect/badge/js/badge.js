/* Emblem: an electric iron with rising heat above a glowing fuse wire. */
BADGE.create({
  title: "HEAT HANDLER", class: 8, subject: 'Physics', chapter: 4, topic: 4, backLines: ["Uses of the","Heating Effect"],
  formula: "1 W = 1 J/s", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 20; ctx.fillStyle = p.white; ctx.beginPath(); ctx.moveTo(c - 215, y); ctx.quadraticCurveTo(c - 120, y - 118, c + 40, y - 122); ctx.lineTo(c + 150, y - 122); ctx.lineTo(c + 180, y); ctx.closePath(); ctx.fill();
    H.line([[c - 60, y - 130], [c - 70, y - 190], [c - 30, y - 215], [c + 110, y - 215], [c + 150, y - 190], [c + 150, y - 125]], p.line, 24); H.line([[c - 222, y + 18], [c + 186, y + 18]], p.pos, 22); H.sphere(c + 70, y - 58, 26, 1);
    const w = []; for (let i = 0; i <= 80; i++) w.push([c - 170 + i * 4.2, y + 74 + 15 * Math.sin(i / 80 * 6 * Math.PI)]); H.line(w, p.line, 11);
  }
});
