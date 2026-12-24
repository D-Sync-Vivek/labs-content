BADGE.create({
    title: "Torque Titan",
    chapter: 6,
    topic: 7,
    class: 11,
    subject: "Physics",
    backLines: ["Torque and", "Momentum"],
    formula: "τ = r × F",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b)=>Array.from({length:41},(_,i)=>[x+Math.cos(a+(b-a)*i/40)*r,y+Math.sin(a+(b-a)*i/40)*r]);
        H.line(ci(C-140,C+5,42,0,6.2832),p.line,17);
        H.line([[C-95,C+5],[C+160,C+5]],p.line,19);
        H.arrow(C+150,C+45,C+150,C-150,p.pos,17);
        H.text('r',C+20,C-45,64,p.line);
    }
});
