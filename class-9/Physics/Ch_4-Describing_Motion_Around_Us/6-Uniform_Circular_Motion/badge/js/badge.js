BADGE.create({
    title: "Circular Motion",
    chapter: 4,
    topic: 6,
    class: 9,
    subject: "Physics",
    backLines: ["Uniform", "Circular Motion"],
    formula: "v = 2πR / T",
    particles: "mixed",

    // A circle with a radius, a moving point and its tangent velocity arrow.
    emblem: function (ctx, p, H) {
        var C = H.C, R = 118, cx = C - 20, cy = C + 15, pts = [];
        for (var i = 0; i <= 48; i++) { var a = i / 48 * Math.PI * 2; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
        H.line(pts, p.line, 12);
        H.line([[cx, cy], [cx + R, cy]], p.neg, 10);
        H.arrow(cx + R, cy, cx + R, cy - 165, p.pos, 14);
        H.sphere(cx, cy, 12, 1);
        H.sphere(cx + R, cy, 22, 1);
    }
});
