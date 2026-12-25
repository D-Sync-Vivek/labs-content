BADGE.create({
    title: "Heat Courier",
    chapter: 10,
    topic: 8,
    class: 11,
    subject: "Physics",
    backLines: ["Heat", "Transfer"],
    formula: "H = KAΔT/L",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const ci=(x,y,r,a,b,q=1)=>Array.from({length:49},(_,i)=>[x+Math.cos(a+(b-a)*i/48)*r,y+Math.sin(a+(b-a)*i/48)*r*q]);
        H.sphere(C-140,C-55,40,0);
        for (var i=0; i<3;
        i++) { var y=C-120+i*65;
        H.line(Array.from({length:41},(_,k)=>[C-75+k*4.4,y+Math.sin(k/40*Math.PI*5)*13]),p.pos,10);
        H.arrow(C+100,y,C+155,y,p.pos,10);
        }
    }
});
