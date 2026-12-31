BADGE.create({
  subject:'Biology',
  title:'SEED AND FRUIT',chapter:1,topic:7,backLines:['FLORAL REPRODUCTION'],
  formula:'Ovule to seed · Ovary to fruit',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.sphere(c,c+5,65,1);
    H.sphere(c,c+12,29,1);
    H.line([[c,c-60],[c+13,c-83]],p.line,8);
  }
});
