BADGE.create({
    title: "Carnot Champion",
    chapter: 11,
    topic: 10,
    class: 11,
    subject: "Physics",
    backLines: ["Carnot", "Engine"],
    formula: "η = 1 − T₂/T₁",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-175,C-190],[C-175,C+65],[C+185,C+65]],p.white,8);
        var A=[-140,-170],B=[-20,-105],D=[150,30],E=[-30,-10],q=(u,v,b)=>Array.from({length:21},(_,i)=>{var t=i/20;return [C+u[0]+(v[0]-u[0])*t-b*Math.sin(Math.PI*t),C+u[1]+(v[1]-u[1])*t+b*Math.sin(Math.PI*t)];});
        H.line(q(A,B,14),p.pos,13);
        H.line(q(B,D,22),p.line,13);
        H.line(q(D,E,14),p.neg,13);
        H.line(q(E,A,22),p.line,13);
    }
});
