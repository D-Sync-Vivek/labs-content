BADGE.create({
    title: "Sky Breaker",
    chapter: 7,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Escape", "Speed"],
    formula: "v = √(2gR)",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line(ci(C-110,C+30,120,-2.4,.5),p.neg,14);
        H.arrow(C-60,C-70,C+150,C-160,p.pos,17);
        H.line(ci(C-10,C-10,95,-1.6,.6),p.white,8);
    }
});
