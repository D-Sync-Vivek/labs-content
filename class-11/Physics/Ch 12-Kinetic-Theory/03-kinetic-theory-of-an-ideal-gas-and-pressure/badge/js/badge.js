BADGE.create({
    title: "Pressure Drummer",
    chapter: 12,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Kinetic Theory", "and Pressure"],
    formula: "P = ⅓ n m v²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-130,C-140],[C-130,C+50],[C+110,C+50],[C+110,C-140],[C-130,C-140]],p.line,12);
        H.arrow(C-90,C+15,C+85,C-45,p.white,13);
        H.arrow(C+85,C-55,C-60,C-110,p.white,13);
        H.arrow(C+122,C-50,C+200,C-50,p.pos,17);
        H.sphere(C-95,C+18,18,0);
    }
});
