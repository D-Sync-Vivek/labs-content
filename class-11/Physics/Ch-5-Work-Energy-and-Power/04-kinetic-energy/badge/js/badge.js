BADGE.create({
    title: "Speed Scholar",
    chapter: 5,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Kinetic", "Energy"],
    formula: "K = ½mv²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.sphere(C+60,C-8,60,0);
        H.arrow(C+125,C-8,C+215,C-8,p.pos,15);
        H.line([[C-190,C-45],[C-40,C-45]],p.neg,13);
        H.line([[C-160,C-5],[C-40,C-5]],p.neg,13);
        H.line([[C-130,C+35],[C-40,C+35]],p.neg,13);
        H.text('v²',C+60,C-125,64,p.line);
    }
});
