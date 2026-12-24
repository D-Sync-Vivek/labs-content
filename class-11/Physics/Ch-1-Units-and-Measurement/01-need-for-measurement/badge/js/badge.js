BADGE.create({
    title: "Measurement Master",
    chapter: 1,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Need for", "Measurement"],
    formula: "Q = n u",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-210,C-60],[C+210,C-60],[C+210,C+40],[C-210,C+40],[C-210,C-60]],p.line,12);
        for (var i=0;i<=10;i++) H.line([[C-190+i*38,C-60],[C-190+i*38,C-60+(i%5===0?62:34)]],i%5===0?p.pos:p.line,9);
        H.arrow(C,C-130,C-200,C-130,p.neg,11);
        H.arrow(C,C-130,C+200,C-130,p.neg,11);
    }
});
