BADGE.create({
    title: "Motion Mixer",
    chapter: 6,
    topic: 1,
    class: 11,
    subject: "Physics",
    backLines: ["Rigid Body", "Motion"],
    formula: "v = ωR",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b)=>Array.from({length:41},(_,i)=>[x+Math.cos(a+(b-a)*i/40)*r,y+Math.sin(a+(b-a)*i/40)*r]);
        H.line(ci(C-20,C-55,95,0,6.2832),p.line,16);
        H.line([[C-190,C+52],[C+200,C+52]],p.white,10);
        H.line([[C-20,C-150],[C-20,C+40]],p.neg,9);
        H.line([[C-115,C-55],[C+75,C-55]],p.neg,9);
        H.arrow(C+90,C-55,C+205,C-55,p.pos,15);
    }
});
