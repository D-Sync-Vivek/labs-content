BADGE.create({
    title: "Way-Back Expert",
    chapter: 11,
    topic: 9,
    class: 11,
    subject: "Physics",
    backLines: ["Reversible and", "Irreversible"],
    formula: "W = RT ln(V₂/V₁)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line(ci(C,C-55,105,-2.7,-.35),p.line,14);
        H.arrow(C+92,C-95,C+112,C-50,p.line,15);
        H.line(ci(C,C-55,105,.45,2.8),p.pos,14);
        H.arrow(C-92,C-15,C-112,C-60,p.pos,15);
        H.line([[C-45,C-10],[C+45,C-100]],p.white,13);
    }
});
