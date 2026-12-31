BADGE.create({
  subject:'Biology',
  title:'ARTIFICIAL HYBRIDISATION',chapter:1,topic:5,backLines:['FLORAL REPRODUCTION'],
  formula:'Emasculation · Bagging · Pollination',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.line([[c,c+71],[c,c+20]],p.line,9);
    for(const x of [-28,28])H.sphere(c+x,c+4,29,1);
    H.sphere(c,c-16,22,1);
  }
});
