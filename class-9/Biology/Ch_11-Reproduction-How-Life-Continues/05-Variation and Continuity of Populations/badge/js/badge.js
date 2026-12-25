BADGE.create({
    title: "Variation and Continuity of Populations",
    chapter: 11,
    topic: 5,
    class: 9,
    subject: "Biology",
    backLines: [
        "Variation and Continuity",
        "of Populations"
    ],
    formula: "VARIATION · SURVIVAL",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, x, h, pts;

        // Bell curve of variation in a population (e.g. bean length)
        pts = [];
        for (i = 0; i <= 40; i++) {
            x = -1 + i / 20;
            pts.push([C + x * 180, C + 40 - Math.exp(-x * x * 4) * 170]);
        }
        H.line(pts, p.pos, 7);

        // Bars beneath the curve
        for (i = -4; i <= 4; i++) {
            x = i / 4.5;
            h = Math.exp(-x * x * 4) * 150;
            H.line([[C + x * 180, C + 40], [C + x * 180, C + 40 - h]], p.line, 12);
        }

        // Baseline
        H.line([[C - 200, C + 45], [C + 200, C + 45]], p.line, 5);

        // Individuals that differ: small, medium, large
        H.sphere(C - 110, C + 110, 14, -1);
        H.sphere(C, C + 115, 22, 1);
        H.sphere(C + 110, C + 110, 17, -1);

        // Population continues
        H.arrow(C - 60, C + 165, C + 60, C + 165, p.pos, 6);
    }
});
