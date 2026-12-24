BADGE.create({
    title: "Vector Stretcher",
    chapter: 3,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Vector Times", "a Number"],
    formula: "|λA| = |λ||A|",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.arrow(C-185,C-110,C-40,C-110,p.neg,18);
        H.arrow(C-185,C-30,C+190,C-30,p.pos,18);
        H.arrow(C+10,C+50,C-185,C+50,p.line,18);
        H.text('A',C+20,C-110,58,p.neg);
    }
});
