BADGE.create({
    title: "Inertia Investigator",
    chapter: 4,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Law of", "Inertia"],
    formula: "d = h / sin θ",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C-130],[C-60,C+55],[C+205,C+55]],p.white,12);
        H.sphere(C-170,C-135,34,0);
        H.sphere(C+60,C+20,34,0);
        H.arrow(C+100,C+20,C+205,C+20,p.pos,14);
    }
});
