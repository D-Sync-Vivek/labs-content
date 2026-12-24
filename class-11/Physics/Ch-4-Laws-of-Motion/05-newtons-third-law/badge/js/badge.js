BADGE.create({
    title: "Pair Spotter",
    chapter: 4,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Newton's", "Third Law"],
    formula: "F(AB) = −F(BA)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.sphere(C-60,C-50,56,0);
        H.sphere(C+60,C-50,56,0);
        H.arrow(C-70,C-50,C-215,C-50,p.pos,18);
        H.arrow(C+70,C-50,C+215,C-50,p.neg,18);
    }
});
