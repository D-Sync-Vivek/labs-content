BADGE.create({
    title: "Component Finder",
    chapter: 3,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Resolution", "of Vectors"],
    formula: "Ax = A cos θ",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C+60],[C+195,C+60]],p.white,8);
        H.line([[C-190,C+60],[C-190,C-170]],p.white,8);
        H.arrow(C-185,C+55,C+145,C-135,p.line,20);
        H.arrow(C-185,C+60,C+145,C+60,p.neg,14);
        H.arrow(C-190,C+55,C-190,C-135,p.pos,14);
        H.line([[C+145,C-130],[C+145,C+55]],p.white,5);
    }
});
