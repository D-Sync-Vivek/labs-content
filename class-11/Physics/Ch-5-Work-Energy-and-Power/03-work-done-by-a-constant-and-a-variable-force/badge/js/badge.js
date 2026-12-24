BADGE.create({
    title: "Area Artist",
    chapter: 5,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Work as", "an Area"],
    formula: "W = ∫ F dx",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-180,C-165],[C-180,C+55],[C+190,C+55]],p.white,9);
        H.line([[C-175,C-90],[C,C-90],[C+165,C+5],[C+165,C+50]],p.pos,15);
        H.line([[C,C-85],[C,C+50]],p.neg,8);
        H.text('W',C-85,C-10,70,p.line);
    }
});
