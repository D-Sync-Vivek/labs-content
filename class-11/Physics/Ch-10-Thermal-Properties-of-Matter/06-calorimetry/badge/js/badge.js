BADGE.create({
    title: "Balance Keeper",
    chapter: 10,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Calorimetry", "Heat Balance"],
    formula: "Q lost = Q gained",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-105,C-95],[C-105,C+65],[C+105,C+65],[C+105,C-95]],p.line,14);
        H.line([[C-98,C-35],[C+98,C-35]],p.neg,10);
        H.sphere(C-15,C+20,30,0);
        H.line([[C+55,C-180],[C+55,C+30]],p.white,15);
        H.arrow(C-15,C-180,C-15,C-60,p.pos,14);
    }
});
