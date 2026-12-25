BADGE.create({
    title: "Variety of Living Organisms",
    chapter: 12,
    topic: 1,
    class: 9,
    subject: "Biology",
    backLines: [
        "Variety of",
        "Living Organisms"
    ],
    formula: "DIVERSITY OF LIFE",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Ring of six different life forms around a centre
        H.sphere(C, C, 22, 1);
        for (i = 0; i < 6; i++) {
            a = -Math.PI / 2 + i * Math.PI / 3;
            H.line([[C + Math.cos(a) * 35, C + Math.sin(a) * 35], [C + Math.cos(a) * 95, C + Math.sin(a) * 95]], p.line, 4, [8, 8]);
        }

        // Bacterium (rod) - top
        H.line([[C - 30, C - 140], [C + 30, C - 140]], p.pos, 26);
        H.line([[C + 45, C - 140], [C + 70, C - 155]], p.line, 3);

        // Paramecium (slipper) - top right
        pts = [];
        for (i = 0; i <= 24; i++) { a = i / 24 * Math.PI * 2; pts.push([C + 122 + Math.cos(a) * 34, C - 70 + Math.sin(a) * 18]); }
        H.line(pts, p.line, 6);

        // Mushroom - bottom right
        pts = [];
        for (i = 0; i <= 16; i++) { a = Math.PI + i / 16 * Math.PI; pts.push([C + 122 + Math.cos(a) * 36, C + 70 + Math.sin(a) * 26]); }
        H.line(pts, p.pos, 8);
        H.line([[C + 122, C + 70], [C + 122, C + 100]], p.line, 10);

        // Flower - bottom
        for (i = 0; i < 5; i++) { a = i * Math.PI * 2 / 5; H.sphere(C + Math.cos(a) * 20, C + 140 + Math.sin(a) * 20, 12, -1); }
        H.sphere(C, C + 140, 9, 0);

        // Butterfly - bottom left
        H.line([[C - 122, C + 50], [C - 122, C + 92]], p.line, 6);
        H.line([[C - 122, C + 60], [C - 160, C + 45], [C - 160, C + 75], [C - 122, C + 70], [C - 84, C + 75], [C - 84, C + 45], [C - 122, C + 60]], p.pos, 5);

        // Fish - top left
        H.line([[C - 160, C - 70], [C - 120, C - 92], [C - 85, C - 70], [C - 120, C - 48], [C - 160, C - 70]], p.line, 6);
        H.line([[C - 160, C - 70], [C - 180, C - 88], [C - 180, C - 52], [C - 160, C - 70]], p.line, 5);
    }
});
