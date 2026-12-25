BADGE.create({
    title: "Plant Tissues",
    chapter: 3,
    topic: 2,
    class: 9,
    subject: "Biology",
    backLines: [
        "Plant Tissues for Growth,",
        "Support and Transport"
    ],
    formula: "XYLEM · PHLOEM",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;

        // Stem outline
        H.line([[C - 60, C + 160], [C - 60, C - 110]], p.line, 9);
        H.line([[C + 60, C + 160], [C + 60, C - 110]], p.line, 9);

        // Growing tip (meristem)
        H.line([[C - 60, C - 110], [C, C - 170], [C + 60, C - 110]], p.line, 9);
        H.sphere(C, C - 135, 16, 1);

        // Xylem: water moves up
        H.line([[C - 25, C + 150], [C - 25, C - 95]], p.pos, 6, [12, 8]);
        H.arrow(C - 25, C + 40, C - 25, C - 30, p.pos, 7);

        // Phloem: food moves down
        H.line([[C + 25, C + 150], [C + 25, C - 95]], p.line, 6, [12, 8]);
        H.arrow(C + 25, C - 30, C + 25, C + 40, p.line, 7);

        // Leaves
        H.line([[C - 60, C - 40], [C - 130, C - 90], [C - 180, C - 60], [C - 130, C - 20], [C - 60, C - 40]], p.line, 7);
        H.line([[C + 60, C + 20], [C + 130, C - 30], [C + 180, C], [C + 130, C + 40], [C + 60, C + 20]], p.line, 7);

        // Water and food particles
        H.sphere(C - 155, C + 110, 13, -1);
        H.sphere(C + 155, C + 110, 13, 1);
    }
});
