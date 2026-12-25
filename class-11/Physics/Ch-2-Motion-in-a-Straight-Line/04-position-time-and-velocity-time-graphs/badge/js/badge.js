BADGE.create({
    title: "Graph Detective",
    chapter: 2,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Motion", "Graphs"],
    formula: "Δx = ∫ v dt",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-200,C+55],[C-200,C-160]],p.white,10);
        H.line([[C-200,C+55],[C+205,C+55]],p.white,10);
        H.line([[C-195,C+45],[C-70,C-110],[C+50,C-110],[C+185,C-10]],p.line,17);
        [[C-70,C-110],[C+50,C-110],[C+185,C-10]].forEach(function(s){H.sphere(s[0],s[1],20,0);});
    }
});
