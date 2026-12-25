BADGE.create({
    title: "Fair Sharer",
    chapter: 12,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Equipartition", "of Energy"],
    formula: "½kT for each way",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-55,C-55],[C+55,C-55]],p.white,14);
        H.sphere(C-60,C-55,36,2);
        H.sphere(C+60,C-55,36,2);
        H.arrow(C+105,C-55,C+185,C-55,p.line,14);
        H.arrow(C-105,C-55,C-185,C-55,p.line,14);
        H.arrow(C,C-85,C,C-175,p.pos,14);
        H.arrow(C,C-25,C,C+60,p.pos,14);
    }
});
