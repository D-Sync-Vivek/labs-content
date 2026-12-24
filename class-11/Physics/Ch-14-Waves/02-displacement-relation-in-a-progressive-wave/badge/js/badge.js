BADGE.create({
    title: "Wave Writer",
    chapter: 14,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Displacement Relation", "in a Progressive Wave"],
    formula: "y = a sin(kx − ωt + φ)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var f=function(a,n,y,ph){return Array.from({length:61},function(_,i){var x=i/60;
        return [C-185+x*370,y-a*Math.sin(x*6.2832*n+(ph||0))];});};
        H.line([[C-190,C-60],[C+190,C-60]],p.white,7);
        H.line(f(95,1.5,C-60),p.pos,15);
        H.arrow(C-125,C-178,C+122,C-178,p.line,11);
        H.sphere(C+62,C-155,20,2);
    }
});
