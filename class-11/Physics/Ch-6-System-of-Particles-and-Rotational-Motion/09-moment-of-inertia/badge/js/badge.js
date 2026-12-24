BADGE.create({
    title: "Inertia Expert",
    chapter: 6,
    topic: 9,
    class: 11,
    subject: "Physics",
    backLines: ["Moment of", "Inertia"],
    formula: "I = Σmr²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b)=>Array.from({length:41},(_,i)=>[x+Math.cos(a+(b-a)*i/40)*r,y+Math.sin(a+(b-a)*i/40)*r]);
        H.line([[C,C-165],[C,C+60]],p.white,10);
        H.line([[C-160,C-45],[C+160,C-45]],p.neg,12);
        H.sphere(C-160,C-45,44,0);
        H.sphere(C+160,C-45,44,0);
        H.line(ci(C,C-135,60,.3,2.7),p.pos,10);
    }
});
