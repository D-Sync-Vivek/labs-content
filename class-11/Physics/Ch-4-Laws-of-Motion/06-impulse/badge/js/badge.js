BADGE.create({
    title: "Impulse Pro",
    chapter: 4,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Impulse and", "Momentum"],
    formula: "J = F Δt = Δp",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C+55],[C+195,C+55]],p.white,9);
        H.line([[C-190,C+55],[C-190,C-165]],p.white,9);
        H.line([[C-130,C+50],[C-60,C-140],[C+10,C+50]],p.pos,15);
        H.line([[C-130,C+50],[C+30,C-20],[C+180,C+50]],p.neg,15);
    }
});
