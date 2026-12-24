BADGE.create({
    title: "Gamma Finder",
    chapter: 12,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Specific Heat", "of Gases"],
    formula: "γ = 1 + 2/f",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C+60],[C+190,C+60]],p.white,8);
        H.line([[C-125,C+50],[C-125,C-20]],p.neg,44);
        H.line([[C,C+50],[C,C-75]],p.line,44);
        H.line([[C+125,C+50],[C+125,C-125]],p.pos,44);
        H.sphere(C-125,C-75,17,0);
        H.sphere(C-17,C-130,17,2);
        H.sphere(C+17,C-130,17,2);
    }
});
