BADGE.create({
    title: "Theorem Tracker",
    chapter: 5,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Work\u2013Energy", "Theorem"],
    formula: "W = K₂ − K₁",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.sphere(C-130,C+10,42,0);
        H.sphere(C+60,C+10,42,0);
        H.arrow(C-80,C+10,C+10,C+10,p.neg,12);
        H.arrow(C+108,C+10,C+215,C+10,p.pos,20);
        H.text('W = ΔK',C,C-115,66,p.line);
    }
});
