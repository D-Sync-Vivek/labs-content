BADGE.create({
    title: "Fallacy Finder",
    chapter: 4,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Aristotle's", "Fallacy"],
    formula: "F = 0 ⇒ v constant",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+60],[C+200,C+60]],p.white,9);
        H.sphere(C-40,C-10,60,0);
        H.arrow(C+40,C-10,C+195,C-10,p.line,18);
        H.text('F = 0 ?',C,C-135,64,p.neg);
    }
});
