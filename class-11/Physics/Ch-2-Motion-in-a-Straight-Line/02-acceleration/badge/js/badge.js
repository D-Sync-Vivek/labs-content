BADGE.create({
    title: "Acceleration Ace",
    chapter: 2,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Acceleration", "in One Line"],
    formula: "a = dv/dt",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.arrow(C-190,C-100,C+190,C-100,p.neg,18);
        H.arrow(C-190,C-20,C+20,C-20,p.pos,18);
        H.text('v',C-150,C-150,74,p.neg);
        H.text('a',C-150,C+40,74,p.pos);
    }
});
