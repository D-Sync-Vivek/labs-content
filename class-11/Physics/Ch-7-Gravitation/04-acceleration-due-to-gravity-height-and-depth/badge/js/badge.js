BADGE.create({
    title: "Depth Diver",
    chapter: 7,
    topic: 4,
    class: 11,
    subject: "Physics",
    backLines: ["Changing", "Gravity"],
    formula: "g = GM/R²",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line(ci(C-70,C-50,95,0,6.2832),p.neg,14);
        H.sphere(C-70,C-50,16,0);
        H.arrow(C+175,C-50,C+50,C-50,p.pos,16);
        H.text('g',C+120,C-118,76,p.line);
    }
});
