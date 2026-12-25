BADGE.create({
    title: "Plant and Animal Cells Compared",
    chapter: 2,
    topic: 4,
    class: 9,
    subject: "Biology",
    backLines: [
        "Plant and Animal Cells",
        "Compared"
    ],
    formula: "CELL WALL · VACUOLE",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Plant cell (left): cell wall and membrane
        var px = C - 100;
        H.line([[px - 85, C - 110], [px + 85, C - 110], [px + 85, C + 110], [px - 85, C + 110], [px - 85, C - 110]], p.line, 12);
        H.line([[px - 70, C - 95], [px + 70, C - 95], [px + 70, C + 95], [px - 70, C + 95], [px - 70, C - 95]], p.pos, 4);

        // Large central vacuole
        H.line([[px - 45, C - 60], [px + 45, C - 60], [px + 45, C + 50], [px - 45, C + 50], [px - 45, C - 60]], p.line, 5, [10, 8]);

        // Nucleus pushed to the side and chloroplasts
        H.sphere(px + 52, C + 72, 15, 1);
        H.sphere(px - 55, C - 78, 9, -1);
        H.sphere(px - 55, C + 75, 9, -1);
        H.sphere(px + 55, C - 78, 9, -1);

        // Animal cell (right): rounded membrane
        var ax = C + 105;
        pts = [];
        for (i = 0; i <= 36; i++) {
            a = i / 36 * Math.PI * 2;
            pts.push([ax + Math.cos(a) * 85 + Math.sin(a * 3) * 6, C + Math.sin(a) * 100]);
        }
        H.line(pts, p.pos, 6);

        // Central nucleus and small vacuoles
        H.sphere(ax, C - 5, 24, 1);
        H.sphere(ax - 40, C + 50, 7, 0);
        H.sphere(ax + 42, C - 50, 7, 0);
        H.sphere(ax + 35, C + 55, 6, 0);

        // Comparison marker
        H.line([[C, C - 150], [C, C + 150]], p.line, 3, [10, 10]);
    }
});
