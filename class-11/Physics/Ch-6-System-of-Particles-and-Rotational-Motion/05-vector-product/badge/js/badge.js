BADGE.create({
    title: "Right-Hand Ruler",
    chapter: 6,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Vector", "Product"],
    formula: "|a×b| = ab sin θ",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C+45],[C-70,C-20],[C+190,C-20],[C+80,C+45],[C-180,C+45]],p.white,8);
        H.arrow(C-180,C+45,C+75,C+45,p.neg,15);
        H.arrow(C-180,C+45,C-80,C-15,p.pos,14);
        H.arrow(C-180,C+40,C-180,C-160,p.line,17);
    }
});
