BADGE.create({
    title: "SI Navigator",
    chapter: 1,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["International", "System of Units"],
    formula: "θ = s / r",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var u=['m','kg','s','A','K','mol','cd'];
        u.forEach(function(t,i){var a=-Math.PI/2+i*Math.PI*2/7,x=C+Math.cos(a)*165,y=C-45+Math.sin(a)*150;
        H.line([[C,C-45],[x,y]],p.neg,6);
        H.sphere(x,y,44,0);
        H.text(t,x,y,t.length>2?32:44,p.color?'#002147':p.text);});
        H.sphere(C,C-45,52,0);
        H.text('SI',C,C-45,54,p.color?'#002147':p.text);
    }
});
