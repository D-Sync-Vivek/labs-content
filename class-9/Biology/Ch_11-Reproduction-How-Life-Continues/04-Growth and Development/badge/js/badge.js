BADGE.create({
    title: "Growth and Development",
    chapter: 11,
    topic: 4,
    class: 9,
    subject: "Biology",
    backLines: [
        "Growth and Development",
        "Bigger and Different"
    ],
    formula: "GROW · DEVELOP",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;

        // Life stages getting bigger, from egg to adult (tadpole to frog)
        H.sphere(C - 170, C + 70, 14, 0);
        H.arrow(C - 150, C + 55, C - 120, C + 35, p.line, 5);

        // Tadpole: body and tail
        H.sphere(C - 90, C + 15, 20, -1);
        H.line([[C - 110, C + 20], [C - 135, C + 35], [C - 150, C + 25]], p.line, 6);
        H.arrow(C - 65, C, C - 35, C - 20, p.line, 5);

        // Young frog
        H.sphere(C, C - 40, 30, -1);
        H.line([[C - 25, C - 20], [C - 40, C + 5]], p.line, 6);
        H.line([[C + 25, C - 20], [C + 40, C + 5]], p.line, 6);
        H.arrow(C + 40, C - 65, C + 75, C - 85, p.line, 5);

        // Adult
        H.sphere(C + 130, C - 110, 42, 1);

        // Growth axis: rising dashed line
        H.line([[C - 190, C + 130], [C + 190, C + 130]], p.line, 4);
        H.line([[C - 180, C + 110], [C + 150, C - 50]], p.pos, 5, [12, 10]);

        // Seedling bending to the light
        H.line([[C + 120, C + 130], [C + 125, C + 80], [C + 145, C + 45]], p.line, 6);
        H.sphere(C + 150, C + 40, 10, 0);
        H.arrow(C + 210, C + 10, C + 170, C + 30, p.pos, 5);
    }
});
