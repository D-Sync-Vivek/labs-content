BADGE.create({
    title: "Observing Structural Traits",
    chapter: 12,
    topic: 4,
    class: 9,
    subject: "Biology",
    backLines: [
        "Observing",
        "Structural Traits"
    ],
    formula: "SYMMETRY · SHAPE",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Mirror line of symmetry
        H.line([[C, C - 170], [C, C + 150]], p.pos, 5, [12, 10]);

        // Symmetric leaf around the mirror line
        pts = [];
        for (i = 0; i <= 20; i++) { a = i / 20; pts.push([C - Math.sin(a * Math.PI) * 70, C - 140 + a * 200]); }
        H.line(pts, p.line, 7);
        pts = [];
        for (i = 0; i <= 20; i++) { a = i / 20; pts.push([C + Math.sin(a * Math.PI) * 70, C - 140 + a * 200]); }
        H.line(pts, p.line, 7);

        // Leaf veins mirrored
        for (i = 0; i < 3; i++) {
            H.line([[C, C - 90 + i * 45], [C - 40, C - 115 + i * 45]], p.line, 4);
            H.line([[C, C - 90 + i * 45], [C + 40, C - 115 + i * 45]], p.line, 4);
        }

        // Beak as a tool (bottom left)
        H.sphere(C - 140, C + 100, 26, -1);
        H.line([[C - 115, C + 90], [C - 70, C + 100], [C - 115, C + 112]], p.pos, 7);
        H.sphere(C - 55, C + 100, 9, 0);

        // Water drop rolling off a surface (bottom right)
        H.line([[C + 60, C + 130], [C + 190, C + 130]], p.line, 6);
        H.sphere(C + 125, C + 108, 18, 1);
        H.arrow(C + 150, C + 105, C + 190, C + 105, p.pos, 5);
    }
});
