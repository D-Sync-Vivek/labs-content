BADGE.create({
    title: "Orbit Engineer",
    chapter: 7,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Satellite", "Energy"],
    formula: "E = −GMm/2r",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C-50],[C+190,C-50]],p.white,9);
        H.line([[C-120,C-50],[C-120,C-120]],p.neg,40);
        H.line([[C,C-50],[C,C+60]],p.pos,40);
        H.line([[C+120,C-50],[C+120,C+15]],p.line,40);
    }
});
