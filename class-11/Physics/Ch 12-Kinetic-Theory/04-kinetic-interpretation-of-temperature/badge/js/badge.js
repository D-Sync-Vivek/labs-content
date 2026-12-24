BADGE.create({
    title: "Speed Reader",
    chapter: 12,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Temperature", "and Speed"],
    formula: "½mv² = 3/2 kT",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-175,C-190],[C-175,C+65],[C+185,C+65]],p.white,8);
        var f=function(a,h){return Array.from({length:41},function(_,i){var x=i/40*3.4/a;
        return [C-175+i/40*345,C+58-h*x*x*Math.exp(1-x*x)];});};
        H.line(f(1.05,225),p.neg,13);
        H.line(f(2,118),p.pos,13);
    }
});
