BADGE.create({
    title: "First Law Keeper",
    chapter: 11,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["First Law of", "Thermodynamics"],
    formula: "ΔQ = ΔU + ΔW",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-70,C-150],[C-70,C+55],[C+70,C+55],[C+70,C-150]],p.line,13);
        H.line([[C-62,C-55],[C+62,C-55]],p.white,22);
        H.arrow(C-195,C+10,C-90,C+10,p.pos,17);
        H.arrow(C,C-80,C,C-190,p.neg,17);
        H.sphere(C-25,C+5,16,0);
        H.sphere(C+28,C+20,16,1);
    }
});
