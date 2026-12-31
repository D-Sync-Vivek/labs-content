BADGE.create({
  subject:'Biology',
  title:'APOMIXIS',chapter:1,topic:8,backLines:['POLYEMBRYONY'],
  formula:'Multiple embryos · One seed',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.sphere(c,c+5,65,1);
    for(const x of [-28,0,28]) H.sphere(c+x,c+12,12,1);
    H.line([[c,c-60],[c+13,c-83]],p.line,8);
  }
});
