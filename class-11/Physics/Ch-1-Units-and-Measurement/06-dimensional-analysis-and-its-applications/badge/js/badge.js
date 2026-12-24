BADGE.create({
    title: "Dimensional Analyst",
    chapter: 1,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Dimensional", "Analysis"],
    formula: "T = k √(l/g)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-190,C-90],[C+190,C-90]],p.line,16);
        H.line([[C,C-150],[C,C+95]],p.line,16);
        H.line([[C-80,C+100],[C+80,C+100]],p.line,18);
        [-1,1].forEach(function(s){var x=C+s*185;
        H.line([[x,C-90],[x-62,C+20]],p.white,6);
        H.line([[x,C-90],[x+62,C+20]],p.white,6);
        H.line([[x-72,C+22],[x+72,C+22]],s<0?p.neg:p.pos,18);});
    }
});
