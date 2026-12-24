BADGE.create({
    title: "Path Predictor",
    chapter: 6,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Motion of", "the Centre"],
    formula: "MA = F",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+45],[C-150,C-45],[C-95,C-110],[C-30,C-140],[C+35,C-125],[C+100,C-75],[C+150,C],[C+175,C+50]],p.neg,11);
        H.sphere(C-30,C-140,26,0);
        H.arrow(C-10,C-60,C-110,C-10,p.pos,13);
        H.arrow(C+10,C-60,C+90,C-5,p.pos,13);
    }
});
