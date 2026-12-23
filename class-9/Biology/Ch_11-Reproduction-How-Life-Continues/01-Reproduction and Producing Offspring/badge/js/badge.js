BADGE.create({
    title: "Reproduction and Producing Offspring",
    chapter: 11,
    topic: 1,
    class: 9,
    subject: "Biology",
    backLines: [
        "Reproduction and",
        "Producing Offspring"
    ],
    formula: "PARENTS → OFFSPRING",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;

        // Two parents
        H.sphere(C - 95, C - 95, 40, 1);
        H.sphere(C + 95, C - 95, 40, -1);

        // Lines from parents to offspring
        H.arrow(C - 70, C - 55, C - 25, C + 5, p.line, 7);
        H.arrow(C + 70, C - 55, C + 25, C + 5, p.line, 7);

        // Offspring in the middle
        H.sphere(C, C + 40, 28, 0);

        // One parent splitting into two (left bottom)
        H.sphere(C - 160, C + 110, 18, 1);
        H.arrow(C - 138, C + 110, C - 105, C + 110, p.pos, 5);
        H.sphere(C - 82, C + 95, 13, 1);
        H.sphere(C - 82, C + 128, 13, 1);

        // Seed spreading away (right bottom)
        H.line([[C + 95, C + 130], [C + 120, C + 90], [C + 145, C + 130]], p.line, 6);
        H.sphere(C + 120, C + 85, 12, 0);
        H.arrow(C + 140, C + 75, C + 185, C + 45, p.pos, 5);
    }
});
