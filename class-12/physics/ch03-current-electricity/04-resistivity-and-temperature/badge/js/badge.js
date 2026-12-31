/* Emblem: a thermometer beside a resistor that warms up. */
BADGE.create({
  title: "HEAT TESTER", class: 12, subject: 'Physics', chapter: 3, topic: 4, backLines: ["Resistivity and","Temperature"],
  formula: "R = ρl/A", particles: 'mixed',
  emblem(ctx, p, H) {
    const c = H.C, y = c - 45, X = c - 135, Z = c + 75; H.line([[X, y - 122], [X, y + 88]], p.white, 62); H.sphere(X, y + 98, 48, 0); H.line([[X, y - 40], [X, y + 80]], p.pos, 30); if (p.color) { H.sphere(X, y + 98, 38, 0); H.line([[X, y + 97], [X, y + 99]], p.pos, 62); }
    for (const d of [-110, -65, -20]) H.line([[X + 52, y + d], [X + 82, y + d]], W(), 11);
    H.line([[Z, y - 140], [Z, y - 105], [Z + 62, y - 87], [Z - 62, y - 52], [Z + 62, y - 17], [Z - 62, y + 18], [Z + 62, y + 53], [Z, y + 71], [Z, y + 135]], p.line, 20); H.arrow(Z + 125, y + 110, Z + 125, y - 125, p.pos, 20); function W() { return p.line; }
  }
});
