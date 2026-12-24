BADGE.create({
    title: "Safe Designer",
    chapter: 8,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Elastic", "Design"],
    formula: "δ = Wl³/4bd³Y",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.line(Array.from({length:30},(_,i)=>{const u=i/29;return[C-185+u*370,C-75+50*Math.sin(Math.PI*u)]}),p.line,20);
        H.line([[C-175,C-55],[C-175,C+60]],p.white,16);
        H.line([[C+175,C-55],[C+175,C+60]],p.white,16);
        H.arrow(C,C-170,C,C-50,p.pos,17);
    }
});
