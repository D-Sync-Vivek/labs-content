BADGE.create({
    title: "Zero Hero",
    chapter: 11,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Zeroth Law", "of Thermodynamics"],
    formula: "TA = TC = TB",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-125,C+25],[C,C-150]],p.line,11);
        H.line([[C,C-150],[C+125,C+25]],p.line,11);
        H.line([[C-125,C+25],[C+125,C+25]],p.line,11);
        H.sphere(C,C-150,34,0);
        H.sphere(C-125,C+25,34,1);
        H.sphere(C+125,C+25,34,2);
    }
});
