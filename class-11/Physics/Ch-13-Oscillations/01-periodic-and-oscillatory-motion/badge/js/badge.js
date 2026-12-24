BADGE.create({
    title: "Rhythm Finder",
    chapter: 13,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Periodic and", "Oscillatory Motion"],
    formula: "ν = 1/T",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var f=function(a,ph){return Array.from({length:49},function(_,i){var x=i/48;
        return [C-185+x*370,C-60-a*Math.cos(x*12.566+ph)];});};
        H.line([[C-190,C-60],[C+190,C-60]],p.white,7);
        H.line(f(95,0),p.pos,15);
        H.sphere(C-185,C-155,20,0);
        H.sphere(C,C-155,20,0);
        H.sphere(C+185,C-155,20,0);
    }
});
