BADGE.create({
    title: "Vibration Finder",
    chapter: 10,
    topic: 1,
    class: 9,
    subject: "Physics",
    backLines: ["Sound", "Vibrations"],
    formula: "to and fro",
    particles: "mixed",

    // A source sending out sound waves.
    emblem: function (ctx, p, H) {
        var C = H.C, k, i, a, pts;
        H.line([[C - 165, C - 25], [C - 130, C - 25], [C - 95, C - 60], [C - 95, C + 60], [C - 130, C + 25], [C - 165, C + 25], [C - 165, C - 25]], p.line, 14);
        for (k = 1; k <= 4; k++) {
            pts = [];
            for (i = 0; i <= 20; i++) { a = -0.9 + i * 0.09; pts.push([C - 110 + Math.cos(a) * (45 + k * 55), C + Math.sin(a) * (45 + k * 55)]); }
            H.line(pts, k % 2 ? p.pos : p.neg, 16);
        }
    }
});
