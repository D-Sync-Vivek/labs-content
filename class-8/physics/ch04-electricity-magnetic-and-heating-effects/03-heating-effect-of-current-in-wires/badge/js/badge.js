/* Emblem: a hot coil of wire between two terminals, with heat rising from it. */
BADGE.create({
  title: "HEAT TRACKER", class: 8, subject: 'Physics', chapter: 4, topic: 3, backLines: ["Heating Effect of","Current in Wires"],
  formula: "Current → Heat", particles: 'electron',
  emblem(ctx, p, H) {
    const c = H.C, y = c + 30, coil = []; for (let i = 0; i <= 240; i++) { const t = i / 240, a = t * 6 * 2 * Math.PI; coil.push([c - 165 + 330 * t - 26 * Math.sin(a), y + 58 * Math.cos(a) - 58]); }
    H.line([[c - 235, y], [c - 165, y]], p.white, 16); H.line([[c + 165, y], [c + 235, y]], p.white, 16); H.line(coil, p.pos, 15); H.sphere(c - 240, y, 24, 1); H.sphere(c + 240, y, 24, -1);
    for (const x of [-110, 0, 110]) { const w = []; for (let i = 0; i <= 30; i++) w.push([c + x + 20 * Math.sin(i / 30 * 6.2832), y - 160 - i * 4]); H.line(w, p.line, 14); }
  }
});
