BADGE.create({
    title: "Cell Structure",
    chapter: 2,
    topic: 2,
    class: 9,
    subject: "Biology",
    backLines: [
        "Cell Structure",
        "Membrane, Cytoplasm, Nucleus"
    ],
    formula: "NUCLEUS · ORGANELLES",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Cell membrane: double outline
        pts = [];
        for (i = 0; i <= 40; i++) {
            a = i / 40 * Math.PI * 2;
            pts.push([C + Math.cos(a) * 160, C + Math.sin(a) * 125]);
        }
        H.line(pts, p.line, 9);
        pts = [];
        for (i = 0; i <= 40; i++) {
            a = i / 40 * Math.PI * 2;
            pts.push([C + Math.cos(a) * 145, C + Math.sin(a) * 110]);
        }
        H.line(pts, p.line, 4, [14, 10]);

        // Nucleus with nuclear envelope and nucleolus
        pts = [];
        for (i = 0; i <= 30; i++) {
            a = i / 30 * Math.PI * 2;
            pts.push([C + 10 + Math.cos(a) * 52, C - 5 + Math.sin(a) * 48]);
        }
        H.line(pts, p.pos, 6);
        H.sphere(C + 10, C - 5, 22, 1);

        // Mitochondrion (oval with cristae)
        pts = [];
        for (i = 0; i <= 30; i++) {
            a = i / 30 * Math.PI * 2;
            pts.push([C - 92 + Math.cos(a) * 36, C + 40 + Math.sin(a) * 17]);
        }
        H.line(pts, p.pos, 5);
        H.line([
            [C - 115, C + 40], [C - 105, C + 30], [C - 95, C + 50],
            [C - 85, C + 30], [C - 75, C + 50], [C - 67, C + 40]
        ], p.pos, 3);

        // Endoplasmic reticulum folds
        H.line([[C + 80, C - 70], [C + 110, C - 55], [C + 80, C - 40], [C + 110, C - 25]], p.line, 5);

        // Ribosomes and vesicles in the cytoplasm
        H.sphere(C - 80, C - 55, 10, -1);
        H.sphere(C + 95, C + 45, 13, -1);
        H.sphere(C - 15, C + 80, 8, 0);
        H.sphere(C + 45, C + 75, 8, 0);
        H.sphere(C - 50, C - 80, 7, 0);

        // Substances crossing the membrane
        H.arrow(C - 225, C - 30, C - 170, C - 30, p.pos, 7);
        H.arrow(C + 170, C + 30, C + 225, C + 30, p.pos, 7);
    }
});
