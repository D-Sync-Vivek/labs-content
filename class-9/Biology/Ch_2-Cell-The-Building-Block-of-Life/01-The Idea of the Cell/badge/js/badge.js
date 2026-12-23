BADGE.create({
    title: "The Idea of the Cell",
    chapter: 2,
    topic: 1,
    class: 9,
    subject: "Biology",
    backLines: [
        "The Idea of the Cell",
        "Cell: The Building Block of Life"
    ],
    formula: "CELLS · CELL THEORY",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;

        // Cell membrane (rounded outline)
        var pts = [];
        for (var i = 0; i <= 36; i++) {
            var a = i / 36 * Math.PI * 2;
            pts.push([C + Math.cos(a) * 130, C + Math.sin(a) * 105]);
        }
        H.line(pts, p.line, 9);

        // Nucleus with nucleolus
        H.sphere(C + 20, C - 10, 42, 1);
        H.sphere(C + 32, C - 22, 10, 0);

        // Cytoplasm organelles
        H.sphere(C - 75, C - 35, 14, -1);
        H.sphere(C - 60, C + 50, 12, -1);
        H.sphere(C + 85, C + 50, 12, -1);
        H.sphere(C - 15, C + 70, 9, 0);

        // Hooke's cork cells above (honeycomb boxes)
        H.line([
            [C - 90, C - 150], [C - 30, C - 150], [C - 30, C - 120],
            [C - 90, C - 120], [C - 90, C - 150]
        ], p.pos, 5);
        H.line([
            [C - 30, C - 150], [C + 30, C - 150], [C + 30, C - 120],
            [C - 30, C - 120]
        ], p.pos, 5);
        H.line([
            [C + 30, C - 150], [C + 90, C - 150], [C + 90, C - 120],
            [C + 30, C - 120]
        ], p.pos, 5);

        // New cells come from existing cells (division below)
        H.arrow(C - 20, C + 125, C - 80, C + 150, p.pos, 6);
        H.arrow(C + 20, C + 125, C + 80, C + 150, p.pos, 6);
        H.sphere(C - 105, C + 155, 16, 1);
        H.sphere(C + 105, C + 155, 16, 1);
    }
});
