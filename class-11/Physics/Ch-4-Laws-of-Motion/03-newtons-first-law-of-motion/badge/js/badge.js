BADGE.create({
    title: "Balance Keeper",
    chapter: 4,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Newton's", "First Law"],
    formula: "ΣF = 0 ⇔ a = 0",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.sphere(C,C-5,58,0);
        H.arrow(C+62,C-5,C+200,C-5,p.pos,17);
        H.arrow(C-62,C-5,C-200,C-5,p.neg,17);
        H.text('ΣF = 0',C,C-135,62,p.line);
    }
});
