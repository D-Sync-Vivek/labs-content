BADGE.create({
    title: "Triangle Builder",
    chapter: 3,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Vector Addition", "by Drawing"],
    formula: "R = A + B",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.arrow(C-170,C+55,C+80,C+55,p.neg,17);
        H.arrow(C+80,C+55,C+170,C-140,p.pos,17);
        H.arrow(C-170,C+45,C+145,C-140,p.line,20);
    }
});
