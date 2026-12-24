BADGE.create({
    title: "How Tissues Support Body Functions",
    chapter: 3,
    topic: 4,
    class: 9,
    subject: "Biology",
    backLines: [
        "How Tissues Support",
        "Body Functions"
    ],
    formula: "TISSUES AS A TEAM",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, a, pts;

        // Centre: tissues working as a team
        H.sphere(C, C, 30, 1);

        // Four jobs around the centre, linked to it
        var jobs = [[0, -130], [130, 0], [0, 130], [-130, 0]];
        jobs.forEach(function(q, k) {
            H.line([[C + q[0] * 0.3, C + q[1] * 0.3], [C + q[0] * 0.65, C + q[1] * 0.65]], p.line, 6);
            H.sphere(C + q[0], C + q[1], 34, k % 2 ? -1 : 0);
        });

        // Movement: arrow by the top job
        H.arrow(C - 30, C - 185, C + 30, C - 185, p.pos, 6);

        // Blood flow loop by the right job
        pts = [];
        for (i = 0; i <= 24; i++) {
            a = -Math.PI / 2 + i / 24 * Math.PI * 1.6;
            pts.push([C + 130 + Math.cos(a) * 55, C + Math.sin(a) * 55]);
        }
        H.line(pts, p.pos, 5);

        // Warmth: heat waves by the bottom job
        H.line([[C + 45, C + 115], [C + 55, C + 130], [C + 45, C + 145]], p.pos, 5);
        H.line([[C + 65, C + 115], [C + 75, C + 130], [C + 65, C + 145]], p.pos, 5);

        // Healing: a closing cut by the left job
        H.line([[C - 175, C - 40], [C - 175, C + 40]], p.pos, 6, [10, 8]);
    }
});
