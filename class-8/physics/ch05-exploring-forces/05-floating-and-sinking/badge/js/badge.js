/* Emblem: a small boat on the water. Its weight points down, the push of the water points up, equally long. */
BADGE.create({
  title: "FLOAT FINDER", class: 8, subject: 'Physics', chapter: 5, topic: 5, backLines: ["Floating and","Sinking"],
  formula: "Upthrust = Weight", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 55, wave = (y0, x0, x1) => { const q = []; for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40; q.push([x, y0 + 11 * Math.sin((x - c) / 26)]); } return q; };
    H.line([[c - 150, y - 45], [c + 150, y - 45], [c + 95, y + 62], [c - 95, y + 62], [c - 150, y - 45]], p.white, 16);
    H.line([[c, y - 45], [c, y - 190]], p.white, 12); H.line([[c + 12, y - 185], [c + 105, y - 75], [c + 12, y - 75], [c + 12, y - 185]], p.line, 11);
    H.line(wave(y + 8, c - 262, c - 142), p.line, 13); H.line(wave(y + 8, c + 142, c + 262), p.line, 13); H.line(wave(y + 110, c - 215, c - 85), p.line, 10); H.line(wave(y + 110, c + 85, c + 215), p.line, 10);
    H.arrow(c - 38, y + 80, c - 38, y + 185, p.pos, 18); H.arrow(c + 38, y + 185, c + 38, y + 80, p.neg, 18);
  }
});
