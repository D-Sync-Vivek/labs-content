BADGE.create({
    title: "Similarities and Differences Among Life Forms",
    chapter: 12,
    topic: 3,
    class: 9,
    subject: "Biology",
    backLines: [
        "Similarities and Differences",
        "Among Life Forms"
    ],
    formula: "ALIKE · DIFFERENT",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Two overlapping circles (what is alike in the middle)
        pts = [];
        for (i = 0; i <= 40; i++) { a = i / 40 * Math.PI * 2; pts.push([C - 65 + Math.cos(a) * 120, C + Math.sin(a) * 120]); }
        H.line(pts, p.line, 7);
        pts = [];
        for (i = 0; i <= 40; i++) { a = i / 40 * Math.PI * 2; pts.push([C + 65 + Math.cos(a) * 120, C + Math.sin(a) * 120]); }
        H.line(pts, p.pos, 7);

        // Left: dolphin-like body
        H.line([[C - 160, C], [C - 125, C - 25], [C - 95, C], [C - 125, C + 22], [C - 160, C]], p.line, 6);
        H.line([[C - 125, C - 25], [C - 115, C - 45]], p.line, 5);

        // Right: shark-like body
        H.line([[C + 95, C], [C + 125, C - 25], [C + 160, C], [C + 125, C + 22], [C + 95, C]], p.pos, 6);
        H.line([[C + 125, C - 25], [C + 120, C - 50]], p.pos, 5);

        // Shared features in the middle
        H.sphere(C, C - 40, 14, 1);
        H.sphere(C, C, 14, -1);
        H.sphere(C, C + 40, 14, 1);
    }
});
