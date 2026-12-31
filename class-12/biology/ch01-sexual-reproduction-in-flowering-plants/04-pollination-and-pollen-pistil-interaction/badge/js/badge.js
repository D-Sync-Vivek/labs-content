BADGE.create({
  subject:'Biology',
  title:'POLLINATION',chapter:1,topic:4,backLines:['FLORAL REPRODUCTION'],
  formula:'Anther · Stigma · Pollen tube',particles:'mixed',
  emblem(ctx,p,H){
    const c=H.C;
    H.sphere(c-35,c,25,1);
    H.sphere(c+35,c-35,25,1);
    H.line([[c-22,c+60],[c+20,c+18],[c+35,c-8]],p.line,9);
  }
});
