BADGE.create({
    title: "Continuity of Life",
    chapter: 11,
    topic: 2,
    class: 9,
    subject: "Biology",
    backLines: [
        "Continuity of Life",
        "Passing On the Plan"
    ],
    formula: "DNA · CHROMOSOMES",
    particles: "mixed",

    emblem: function(ctx, p, H) {
        var C = H.C;
        var i, t, a, b;

        // DNA double helix running down the middle
        a = []; b = [];
        for (i = 0; i <= 32; i++) {
            t = i / 32;
            var y = C - 160 + t * 320;
            var dx = Math.sin(t * Math.PI * 4) * 40;
            a.push([C + dx, y]);
            b.push([C - dx, y]);
            if (i % 4 === 2) H.line([[C + dx, y], [C - dx, y]], p.line, 4);
        }
        H.line(a, p.pos, 8);
        H.line(b, p.line, 8);

        // Generations passing the plan on (left to right, round the helix)
        H.sphere(C - 150, C - 90, 26, 1);
        H.arrow(C - 120, C - 60, C - 80, C - 20, p.line, 6);
        H.sphere(C - 150, C + 90, 20, 1);
        H.sphere(C + 150, C - 90, 20, -1);
        H.arrow(C + 80, C + 20, C + 120, C + 60, p.line, 6);
        H.sphere(C + 150, C + 90, 26, -1);
    }
});
