BADGE.create({
    title: "Spin Master",
    chapter: 6,
    topic: 6,
    class: 11,
    subject: "Physics",
    backLines: ["Angular", "Velocity"],
    formula: "ω = dθ/dt",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b)=>Array.from({length:41},(_,i)=>[x+Math.cos(a+(b-a)*i/40)*r,y+Math.sin(a+(b-a)*i/40)*r]);
        H.line(ci(C,C-50,85,0,6.2832),p.white,13);
        H.sphere(C,C-50,22,0);
        H.line(ci(C,C-50,135,2.6,5.4),p.pos,15);
        H.arrow(C+86,C-154,C+128,C-112,p.pos,15);
        H.text('ω',C+165,C+15,70,p.line);
    }
});
