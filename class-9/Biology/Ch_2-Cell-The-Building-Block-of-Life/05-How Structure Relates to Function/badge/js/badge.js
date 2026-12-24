BADGE.create({
    title: "How Structure Relates to Function",
    chapter: 2,
    topic: 5,
    class: 9,
    subject: "Biology",
    backLines: [
        "Structure Relates",
        "to Function"
    ],
    formula: "SHAPE FITS THE JOB",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Nerve cell: cell body, dendrites and long axon
        H.sphere(C - 140, C - 60, 24, 1);
        H.line([[C - 160, C - 75], [C - 195, C - 110]], p.line, 5);
        H.line([[C - 165, C - 55], [C - 205, C - 50]], p.line, 5);
        H.line([[C - 145, C - 85], [C - 150, C - 130]], p.line, 5);
        H.line([[C - 118, C - 55], [C - 40, C - 70], [C + 50, C - 55], [C + 140, C - 70]], p.line, 7);
        H.line([[C + 140, C - 70], [C + 175, C - 100]], p.line, 5);
        H.line([[C + 140, C - 70], [C + 180, C - 65]], p.line, 5);
        H.line([[C + 140, C - 70], [C + 170, C - 35]], p.line, 5);

        // Signal arrow along the axon
        H.arrow(C - 60, C - 100, C + 60, C - 100, p.pos, 6);

        // Red blood cell: biconcave disc
        pts = [];
        for (i = 0; i <= 36; i++) {
            a = i / 36 * Math.PI * 2;
            pts.push([C - 95 + Math.cos(a) * 50, C + 70 + Math.sin(a) * 50]);
        }
        H.line(pts, p.pos, 10);
        H.sphere(C - 95, C + 70, 20, 0);

        // Leaf pore: two guard cells around a stoma
        pts = [];
        for (i = 0; i <= 20; i++) {
            a = Math.PI / 2 + i / 20 * Math.PI;
            pts.push([C + 95 + Math.cos(a) * 45, C + 70 + Math.sin(a) * 65]);
        }
        H.line(pts, p.line, 14);
        pts = [];
        for (i = 0; i <= 20; i++) {
            a = -Math.PI / 2 + i / 20 * Math.PI;
            pts.push([C + 95 + Math.cos(a) * 45, C + 70 + Math.sin(a) * 65]);
        }
        H.line(pts, p.line, 14);
        H.line([[C + 95, C + 35], [C + 95, C + 105]], p.pos, 5, [8, 7]);
    }
});
