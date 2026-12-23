BADGE.create({
    title: "Asexual and Sexual Reproduction",
    chapter: 11,
    topic: 3,
    class: 9,
    subject: "Biology",
    backLines: [
        "Asexual and Sexual",
        "Reproduction"
    ],
    formula: "ONE OR TWO PARENTS",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;

        // Left half: asexual, one parent makes identical copies (budding)
        H.sphere(C - 110, C - 70, 34, 1);
        H.arrow(C - 125, C - 30, C - 150, C + 30, p.line, 6);
        H.arrow(C - 95, C - 30, C - 70, C + 30, p.line, 6);
        H.sphere(C - 160, C + 70, 26, 1);
        H.sphere(C - 60, C + 70, 26, 1);

        // Divider
        H.line([[C, C - 160], [C, C + 160]], p.line, 3, [10, 10]);

        // Right half: sexual, two parents give a mixed offspring
        H.sphere(C + 65, C - 85, 26, 1);
        H.sphere(C + 155, C - 85, 26, -1);
        H.arrow(C + 75, C - 50, C + 100, C + 15, p.line, 6);
        H.arrow(C + 145, C - 50, C + 120, C + 15, p.line, 6);
        H.sphere(C + 110, C + 60, 30, 0);
        H.sphere(C + 98, C + 50, 9, 1);
        H.sphere(C + 122, C + 70, 9, -1);
    }
});
