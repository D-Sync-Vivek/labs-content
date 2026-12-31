BADGE.create({
  subject:'Biology',
  title:'ANTHER AND POLLEN',chapter:1,topic:2,backLines:['FLORAL REPRODUCTION'],
  formula:'Anther · Microsporangium · Pollen',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    for(const x of [-33,33])for(const y of [-38,38])H.sphere(c+x,c+y,27,1);
    H.line([[c,c+57],[c,c+90]],p.line,8);
  }
});
