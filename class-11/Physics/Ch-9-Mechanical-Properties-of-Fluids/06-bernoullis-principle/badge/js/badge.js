BADGE.create({
    title: "Bernoulli Pilot",
    chapter: 9,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Bernoulli's", "Principle"],
    formula: "P + ½ρv² + ρgh",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line([[C-185,C-15],[C-75,C-15],[C-35,C+5],[C+35,C+5],[C+75,C-15],[C+185,C-15]],p.line,11);
        H.line([[C-185,C+75],[C-75,C+75],[C-35,C+50],[C+35,C+50],[C+75,C+75],[C+185,C+75]],p.line,11);
        H.line([[C-125,C-15],[C-125,C-150]],p.neg,20);
        H.line([[C,C+5],[C,C-60]],p.neg,20);
        H.line([[C+125,C-15],[C+125,C-150]],p.neg,20);
    }
});
