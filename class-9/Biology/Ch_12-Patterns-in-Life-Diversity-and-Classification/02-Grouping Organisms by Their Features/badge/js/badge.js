BADGE.create({
    title: "Grouping Organisms by Their Features",
    chapter: 12,
    topic: 2,
    class: 9,
    subject: "Biology",
    backLines: [
        "Grouping Organisms",
        "by Their Features"
    ],
    formula: "FIVE KINGDOMS",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;

        // Yes / no key: a branching tree
        H.sphere(C, C - 140, 22, 0);
        H.line([[C, C - 118], [C, C - 90]], p.line, 6);
        H.line([[C - 120, C - 90], [C + 120, C - 90]], p.line, 6);
        H.arrow(C - 120, C - 90, C - 120, C - 40, p.pos, 6);
        H.arrow(C + 120, C - 90, C + 120, C - 40, p.pos, 6);

        // Second level
        H.sphere(C - 120, C - 15, 18, 1);
        H.sphere(C + 120, C - 15, 18, -1);
        H.line([[C - 120, C + 3], [C - 120, C + 30]], p.line, 5);
        H.line([[C + 120, C + 3], [C + 120, C + 30]], p.line, 5);
        H.line([[C - 170, C + 30], [C - 70, C + 30]], p.line, 5);
        H.line([[C + 70, C + 30], [C + 170, C + 30]], p.line, 5);

        // Five kingdom groups at the bottom
        H.sphere(C - 170, C + 85, 22, 1);
        H.sphere(C - 70, C + 85, 22, -1);
        H.sphere(C + 70, C + 85, 22, 1);
        H.sphere(C + 170, C + 85, 22, -1);
        H.line([[C, C - 90], [C, C + 85]], p.line, 4, [8, 8]);
        H.sphere(C, C + 120, 22, 0);
    }
});
