BADGE.create({
    title: "Force Multiplier",
    chapter: 9,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Hydraulic", "Machines"],
    formula: "F₁/A₁ = F₂/A₂",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-130,C+40],[C+120,C+40]],p.line,34);
        H.line([[C-130,C+40],[C-130,C-60]],p.line,34);
        H.line([[C+75,C+40],[C+75,C-40]],p.line,110);
        H.arrow(C-130,C-180,C-130,C-85,p.pos,15);
        H.arrow(C+75,C-70,C+75,C-180,p.neg,28);
    }
});
