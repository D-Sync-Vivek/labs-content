BADGE.create({
    title: "Precision Keeper",
    chapter: 1,
    topic: 3,
    class: 11,
    subject: "Physics",
    backLines: ["Significant", "Figures"],
    formula: "12.34 mm",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.text('12.3',C-55,C-50,170,p.line);
        H.text('4',C+155,C-50,170,p.pos);
        H.line([[C-205,C+50],[C+105,C+50]],p.neg,12);
        H.line([[C+115,C+50],[C+200,C+50]],p.pos,12);
    }
});
