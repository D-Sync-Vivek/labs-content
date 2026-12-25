BADGE.create({
    title: "Animal Tissues",
    chapter: 3,
    topic: 3,
    class: 9,
    subject: "Biology",
    backLines: [
        "Epithelial, Muscular,",
        "Nervous, Connective"
    ],
    formula: "FOUR TISSUE TYPES",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, x;

        // Top-left: epithelial sheet of tightly packed cells
        for (i = 0; i < 4; i++) {
            x = C - 185 + i * 40;
            H.line([[x, C - 130], [x + 40, C - 130], [x + 40, C - 70], [x, C - 70], [x, C - 130]], p.line, 5);
            H.sphere(x + 20, C - 100, 8, -1);
        }

        // Top-right: muscle fibres (long striped cells)
        for (i = 0; i < 3; i++) {
            H.line([[C + 35, C - 125 + i * 25], [C + 185, C - 125 + i * 25]], p.pos, 12);
        }
        for (i = 0; i < 6; i++) {
            H.line([[C + 50 + i * 25, C - 135], [C + 50 + i * 25, C - 65]], p.line, 3);
        }

        // Bottom-left: nerve cell
        H.sphere(C - 150, C + 85, 20, 1);
        H.line([[C - 130, C + 85], [C - 40, C + 85]], p.line, 6);
        H.line([[C - 165, C + 70], [C - 190, C + 45]], p.line, 4);
        H.line([[C - 165, C + 100], [C - 190, C + 125]], p.line, 4);
        H.line([[C - 40, C + 85], [C - 25, C + 65]], p.line, 4);
        H.line([[C - 40, C + 85], [C - 25, C + 105]], p.line, 4);

        // Bottom-right: connective tissue (bone with rings)
        H.sphere(C + 110, C + 85, 55, 0);
        H.sphere(C + 110, C + 85, 32, 1);
        H.sphere(C + 110, C + 85, 10, -1);

        // Dividers
        H.line([[C, C - 165], [C, C + 160]], p.line, 3, [10, 10]);
        H.line([[C - 200, C - 10], [C + 200, C - 10]], p.line, 3, [10, 10]);
    }
});
