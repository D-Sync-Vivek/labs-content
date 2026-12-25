BADGE.create({
    title: "Seeing Cells with a Microscope",
    chapter: 2,
    topic: 3,
    class: 9,
    subject: "Biology",
    backLines: [
        "Seeing Cells",
        "with a Microscope"
    ],
    formula: "LENS · FOCUS · LIGHT",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Eyepiece and body tube
        H.line([[C - 40, C - 175], [C + 5, C - 175]], p.line, 12);
        H.line([[C - 30, C - 170], [C - 5, C - 60]], p.line, 22);

        // Objective lens
        H.line([[C - 5, C - 60], [C, C - 30]], p.pos, 12);

        // Arm
        H.line([[C - 10, C - 110], [C - 75, C - 80], [C - 85, C + 20], [C - 70, C + 120]], p.line, 14);

        // Stage with slide
        H.line([[C - 95, C - 5], [C + 85, C - 5]], p.line, 10);
        H.line([[C - 35, C - 15], [C + 35, C - 15]], p.pos, 6);

        // Focus knob
        H.sphere(C - 85, C + 45, 16, 0);

        // Mirror / light source and base
        H.sphere(C, C + 60, 13, 1);
        H.line([[C - 130, C + 130], [C + 60, C + 130]], p.line, 14);

        // Light ray up through the slide
        H.line([[C, C + 45], [C, C - 5]], p.pos, 4, [8, 8]);

        // Magnified view: field of onion cells
        pts = [];
        for (i = 0; i <= 36; i++) {
            a = i / 36 * Math.PI * 2;
            pts.push([C + 145 + Math.cos(a) * 75, C - 70 + Math.sin(a) * 75]);
        }
        H.line(pts, p.line, 7);
        H.line([[C + 82, C - 105], [C + 208, C - 105]], p.pos, 4);
        H.line([[C + 72, C - 70], [C + 218, C - 70]], p.pos, 4);
        H.line([[C + 82, C - 35], [C + 208, C - 35]], p.pos, 4);
        H.line([[C + 110, C - 140], [C + 110, C - 105]], p.pos, 4);
        H.line([[C + 175, C - 140], [C + 175, C - 105]], p.pos, 4);
        H.line([[C + 145, C - 105], [C + 145, C - 70]], p.pos, 4);
        H.line([[C + 110, C - 70], [C + 110, C - 35]], p.pos, 4);
        H.line([[C + 175, C - 70], [C + 175, C - 35]], p.pos, 4);
        H.line([[C + 145, C - 35], [C + 145, C]], p.pos, 4);
        H.sphere(C + 128, C - 88, 7, -1);
        H.sphere(C + 160, C - 52, 7, -1);

        // Magnify arrow from objective to view
        H.arrow(C + 25, C - 45, C + 65, C - 60, p.pos, 6);
    }
});
