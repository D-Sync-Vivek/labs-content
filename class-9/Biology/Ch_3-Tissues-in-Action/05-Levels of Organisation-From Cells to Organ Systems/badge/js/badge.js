BADGE.create({
    title: "Levels of Organisation",
    chapter: 3,
    topic: 5,
    class: 9,
    subject: "Biology",
    backLines: [
        "Levels of Organisation",
        "From Cells to Organ Systems"
    ],
    formula: "CELL → ORGANISM",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, x;

        // Step 1: one cell
        H.sphere(C - 170, C + 110, 18, 1);
        H.arrow(C - 145, C + 95, C - 115, C + 70, p.line, 6);

        // Step 2: tissue (group of cells)
        for (i = 0; i < 3; i++) {
            H.sphere(C - 95 + i * 22, C + 50, 11, -1);
            H.sphere(C - 84 + i * 22, C + 30, 11, -1);
        }
        H.arrow(C - 25, C + 25, C + 5, C, p.line, 6);

        // Step 3: organ
        H.line([[C + 15, C - 10], [C + 70, C - 30], [C + 75, C - 75], [C + 35, C - 95], [C + 10, C - 60], [C + 15, C - 10]], p.pos, 8);
        H.arrow(C + 85, C - 95, C + 115, C - 120, p.line, 6);

        // Step 4: organism (simple body outline)
        H.sphere(C + 160, C - 175, 18, 0);
        H.line([[C + 160, C - 155], [C + 160, C - 95]], p.line, 9);
        H.line([[C + 135, C - 140], [C + 185, C - 140]], p.line, 8);
        H.line([[C + 160, C - 95], [C + 140, C - 60]], p.line, 8);
        H.line([[C + 160, C - 95], [C + 180, C - 60]], p.line, 8);

        // Rising staircase of levels
        x = [[C - 200, C + 145], [C - 120, C + 145], [C - 120, C + 85], [C - 30, C + 85], [C - 30, C + 25], [C + 90, C + 25], [C + 90, C - 40], [C + 210, C - 40]];
        H.line(x, p.line, 4, [10, 8]);
    }
});
