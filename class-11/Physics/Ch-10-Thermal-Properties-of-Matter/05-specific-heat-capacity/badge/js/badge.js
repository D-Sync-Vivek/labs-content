BADGE.create({
    title: "Capacity Finder",
    chapter: 10,
    topic: 5,
    class: 11,
    subject: "Physics",
    backLines: ["Specific Heat", "Capacity"],
    formula: "Q = msΔT",
    particles: "mixed",
    emblem: function (ctx, p, H) {
        var C = H.C;
        const fl=(x,y,s)=>{H.line([[x,y-95*s],[x-32*s,y-48*s],[x-38*s,y-10*s],[x-18*s,y+8*s],[x+18*s,y+8*s],[x+38*s,y-10*s],[x+30*s,y-45*s],[x,y-95*s]],p.pos,11);};
        H.line([[C-160,C-160],[C-160,C-60],[C-50,C-60],[C-50,C-160]],p.neg,13);
        H.line([[C-155,C-110],[C-55,C-110]],p.neg,10);
        H.line([[C+50,C-160],[C+160,C-160],[C+160,C-60],[C+50,C-60],[C+50,C-160]],p.line,13);
        fl(C-105,C+60,1);
        fl(C+105,C+60,1);
    }
});
