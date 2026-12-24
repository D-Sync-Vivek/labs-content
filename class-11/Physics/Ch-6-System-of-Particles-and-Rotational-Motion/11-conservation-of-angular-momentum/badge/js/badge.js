BADGE.create({
    title: "Spin Keeper",
    chapter: 6,
    topic: 11,
    class: 11,
    subject: "Physics",
    backLines: ["Angular", "Momentum"],
    formula: "Iω = constant",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b)=>Array.from({length:41},(_,i)=>[x+Math.cos(a+(b-a)*i/40)*r,y+Math.sin(a+(b-a)*i/40)*r]);
        H.line([[C,C-170],[C,C+20]],p.white,10);
        H.line(ci(C,C-40,70,0,3.1416).map(q=>[q[0],C-40+(q[1]-C+40)*.45]),p.pos,15);
        H.line(ci(C,C+20,170,0,3.1416).map(q=>[q[0],C+20+(q[1]-C-20)*.25]),p.neg,13);
        H.sphere(C-70,C-45,26,0);
        H.sphere(C+70,C-45,26,0);
    }
});
