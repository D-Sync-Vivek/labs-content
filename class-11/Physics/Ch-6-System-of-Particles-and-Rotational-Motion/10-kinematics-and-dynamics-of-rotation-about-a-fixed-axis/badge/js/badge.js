BADGE.create({
    title: "Flywheel Pilot",
    chapter: 6,
    topic: 10,
    class: 11,
    subject: "Physics",
    backLines: ["Fixed-Axis", "Rotation"],
    formula: "τ = Iα",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b)=>Array.from({length:41},(_,i)=>[x+Math.cos(a+(b-a)*i/40)*r,y+Math.sin(a+(b-a)*i/40)*r]);
        H.line(ci(C-50,C-65,88,0,6.2832),p.line,16);
        H.sphere(C-50,C-65,24,0);
        H.line([[C+40,C-65],[C+40,C+5]],p.white,10);
        H.arrow(C+40,C-20,C+40,C+65,p.pos,16);
        H.text('α',C+130,C-50,72,p.line);
    }
});
