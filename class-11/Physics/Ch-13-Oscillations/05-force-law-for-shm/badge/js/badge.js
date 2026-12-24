BADGE.create({
    title: "Spring Tamer",
    chapter: 13,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Force Law", "for SHM"],
    formula: "F = −kx",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        var s=function(x,y,X,Y,n,h){var o=[[x,y]];for(var i=1;i<n;i++)o.push([x+(X-x)*i/n+(Y===y?0:(i%2?h:-h)),y+(Y-y)*i/n+(Y===y?(i%2?h:-h):0)]);o.push([X,Y]);return o;};
        H.line([[C-190,C-130],[C-190,C+50]],p.white,16);
        H.line(s(-190+C,C-40,C+40,C-40,14,34),p.line,11);
        H.sphere(C+80,C-40,46,2);
        H.arrow(C+60,C-130,C-90,C-130,p.pos,18);
    }
});
