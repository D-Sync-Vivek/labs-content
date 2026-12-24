BADGE.create({
    title: "Spring Keeper",
    chapter: 8,
    topic: 2,
    class: 11,
    subject: "Physics",
    backLines: ["Hooke's", "Law"],
    formula: "F = kx",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        H.line([[C-110,C-165],[C+110,C-165]],p.white,13);
        H.line(Array.from({length:15},(_,i)=>[C+(i%2?34:-34)*(i>0&&i<14?1:0),C-160+i*10]),p.line,11);
        H.sphere(C,C+18,42,0);
    }
});
