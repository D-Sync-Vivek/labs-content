BADGE.create({
    title: "Dot Detective",
    chapter: 5,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Scalar", "Product"],
    formula: "A·B = AB cos θ",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.arrow(C-170,C+40,C+185,C+40,p.pos,17);
        H.arrow(C-170,C+40,C+50,C-150,p.neg,17);
        H.line([[C+50,C-140],[C+50,C+35]],p.white,7);
        H.text('θ',C-75,C+5,58,p.line);
    }
});
