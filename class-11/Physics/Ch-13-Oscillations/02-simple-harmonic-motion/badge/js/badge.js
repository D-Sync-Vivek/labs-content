BADGE.create({
    title: "Harmony Maker",
    chapter: 13,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Simple Harmonic", "Motion"],
    formula: "x = A cos(ωt + φ)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var f=function(a,ph){return Array.from({length:49},function(_,i){var x=i/48;
        return [C-185+x*370,C-60-a*Math.cos(x*12.566+ph)];});};
        H.line([[C-190,C-60],[C+190,C-60]],p.white,7);
        H.line(f(105,0),p.neg,14);
        H.line(f(105,1.571),p.pos,14);
        H.sphere(C-185,C-165,20,0);
    }
});
