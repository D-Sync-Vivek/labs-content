BADGE.create({
    title: "Echo Expert",
    chapter: 14,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Reflection", "of Waves"],
    formula: "clamp: a → −a",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var g=function(c,w,a,y,x0,x1){return Array.from({length:41},function(_,i){var x=x0+(x1-x0)*i/40;
        return [x,y-a*Math.exp(-(x-c)*(x-c)/w/w)];});};
        H.line([[C+165,C-190],[C+165,C+70]],p.white,18);
        H.line(g(C-70,34,85,C-60,C-185,C+155),p.pos,14);
        H.line(g(C+30,34,-85,C-60,C-185,C+155),p.neg,14);
        H.arrow(C-120,C-185,C+20,C-185,p.pos,12);
        H.arrow(C+80,C+62,C-60,C+62,p.neg,12);
    }
});
