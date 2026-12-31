/* Generalized flower anatomy. Counts and proportions are schematic. */
(function(){
  'use strict';
  const L=LAB3D,M=L.M,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(color,roughness=.63)=>new THREE.MeshStandardMaterial({color,roughness,side:THREE.DoubleSide});
  const green=mat(0x4d8343),petal=mat(0xc26393,.49),filament=mat(0xded9a4);
  const pollen=mat(0xe7ad39),pistil=mat(0x99ad53),ovule=mat(0xf0db9f);
  const selection={label:'Floral structure',options:[{id:'both',label:'Bisexual'},{id:'male',label:'Staminate'},{id:'female',label:'Pistillate'}]};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function geometry(length,width,bend){
    const pos=[],indices=[];
    const rows=14,cols=8;
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const t=i/rows,u=2*j/cols-1;
      const spread=width*(.07+.93*Math.sin(Math.PI*t)**.82);
      pos.push(spread*u,bend*Math.sin(Math.PI*t*.82)+.16*u*u*t,length*t);
    }
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,a+1,b,b+1);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function add(parent,g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  const sphere=new THREE.SphereGeometry(1,22,14);
  let shared;
  function environment(stage){
    if(!shared){
      shared=new THREE.Group();
      const oak=mat(0x8c6747), frame=mat(0x536d59);
      add(shared,new THREE.BoxGeometry(8,.12,5),oak,0,-.061,-.3);
      for(let j=0;j<9;j++)add(shared,new THREE.BoxGeometry(8,.002,.014),mat(0x684e38),0,.001,j*.48-2.3);
      const glazing=L.canvasTex(256,128,(ctx,w,h)=>{
        const light=ctx.createLinearGradient(0,0,0,h);
        light.addColorStop(0,'#dae9cc');light.addColorStop(.57,'#b0c99a');light.addColorStop(1,'#517652');
        ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
        const random=L.rng(57);
        for(let j=0;j<44;j++){
          const x=random()*w,y=48+random()*h,r=8+random()*20;
          const leaf=ctx.createRadialGradient(x,y,1,x,y,r);
          leaf.addColorStop(0,'#52775459');leaf.addColorStop(1,'#52775400');
          ctx.fillStyle=leaf;ctx.fillRect(x-r,y-r,2*r,2*r);
        }
      });
      add(shared,new THREE.PlaneGeometry(8,3.5),new THREE.MeshBasicMaterial({map:glazing}),0,1.75,-2.46);
      for(const x of [-3.9,-1.95,0,1.95,3.9])add(shared,new THREE.BoxGeometry(.075,3.51,.08),frame,x,1.75,-2.41);
      for(const y of [.65,2.80])add(shared,new THREE.BoxGeometry(8,.085,.08),frame,0,y,-2.41);
      add(shared,new THREE.BoxGeometry(7.96,.07,.22),oak,0,.62,-2.34);
      for(const x of [-2.55,2.5]){
        add(shared,new THREE.CylinderGeometry(.23,.16,.32,20),mat(0x9a5c41),x,.16,-1.44);
        add(shared,new THREE.CylinderGeometry(.21,.21,.033,20),mat(0x433d2d),x,.325,-1.44);
        for(let i=0;i<5;i++){
          const angle=i*2.4;
          const leaf=add(shared,sphere,green,x+.18*Math.cos(angle),.49+i*.041,-1.44+.16*Math.sin(angle));
          leaf.scale.set(.27,.05,.103);leaf.rotation.set(.22,angle,.44);
        }
      }
      const plate=M.textPlate('FLORAL WHORLS',{w:1.22,size:48,bg:'#ece6cc',color:'#355d45'});
      plate.position.set(1.03,.229,1.08);plate.rotation.x=-Math.PI/2;shared.add(plate);
      add(shared,new THREE.BoxGeometry(3.55,.19,2.94),mat(0x645344),0,.10,0);
      add(shared,new THREE.BoxGeometry(3.40,.035,2.77),mat(0xad9166),0,.207,0);
    }
    stage.add(shared.clone(true),false);
  }
  function setup(stage){
    environment(stage);
    const flower=new THREE.Group();stage.root.add(flower);
    add(flower,new THREE.CylinderGeometry(.073,.099,.68,18),green,0,.57,0);
    add(flower,sphere,green,0,.94,0).scale.set(.28,.12,.28);
    const sepals=[],petals=[],stamens=[];
    const sepalGeometry=geometry(.77,.15,.26),petalGeometry=geometry(1.06,.35,.57);
    const filamentCurve=new THREE.CatmullRomCurve3([
      V(0,-.055,-.19),V(0,.08,-.155),V(0,.23,-.08),V(0,.38,-.016),V(0,.51,0)
    ]);
    const filamentGeometry=new THREE.TubeGeometry(filamentCurve,18,.018,8,false);
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*2/5;
      const sepal=add(flower,sepalGeometry,green);sepal.rotation.y=angle;sepals.push(sepal);
      const pet=add(flower,petalGeometry,petal);pet.rotation.y=angle+.32;petals.push(pet);
      const holder=new THREE.Group();flower.add(holder);
      holder.rotation.y=angle+.15;
      add(holder,filamentGeometry,filament);
      for(const x of [-.052,.052])add(holder,sphere,pollen,x,.51,0).scale.set(.058,.108,.069);
      stamens.push(holder);
    }
    const gynoecium=new THREE.Group();flower.add(gynoecium);
    const wall=add(gynoecium,sphere,pistil,0,1.10,0);wall.scale.set(.21,.20,.21);
    add(gynoecium,new THREE.CylinderGeometry(.041,.054,.61,14),pistil,0,1.48,0);
    add(gynoecium,sphere,pistil,0,1.81,0).scale.set(.119,.069,.119);
    const inside=new THREE.Group();gynoecium.add(inside);
    const cut=new THREE.SphereGeometry(1,22,14,Math.PI,Math.PI);
    add(inside,cut,pistil,0,1.10,0).scale.copy(wall.scale);
    for(const x of [-.086,.086])for(const y of [1.01,1.12,1.22])
      add(inside,sphere,ovule,x,y,.056).scale.set(.044,.042,.035);
    const sepalLabel=stage.label('Calyx · sepals',()=>sepals[1].position.clone().add(V(.48,.15,.08)),{side:'L'});
    const petalLabel=stage.label('Corolla · petals',()=>petals[0].position.clone().add(V(0,.38,.70)),{side:'R',prio:4});
    const stamenLabel=stage.label('Stamen · filament and anther',()=>stamens[2].position.clone().add(V(0,.51,0)),{side:'L',prio:5});
    const stigmaLabel=stage.label('Stigma',V(0,1.81,.04),{side:'R',prio:5});
    const ovaryLabel=stage.label('Ovary',V(0,1.10,.17),{side:'R',prio:4});
    const styleLabel=stage.label('Style',V(0,1.52,.045),{side:'R'});
    stage.shadows(flower);
    function place(objects,base,shift,height){
      objects.forEach((o,i)=>{
        const angle=Number.isFinite(o.rotation.y)&&objects!==stamens?o.rotation.y:i*Math.PI*2/5+.15;
        o.position.set((base+shift)*Math.sin(angle),height,(base+shift)*Math.cos(angle));
      });
    }
    return (m,section)=>{
      place(sepals,.12,.50*m.spread,.94-.09*m.spread);
      place(petals,.15,.87*m.spread,1.01+.13*m.spread);
      place(stamens,.39,.47*m.spread,1.03+.14*m.spread);
      stamens.forEach(o=>{o.visible=m.hasStamens;});
      gynoecium.visible=m.hasPistil;
      wall.visible=!section;inside.visible=section;
      sepalLabel.show=m.spread>.17;
      petalLabel.show=true;
      stamenLabel.show=m.hasStamens&&m.spread>.22;
      stigmaLabel.show=styleLabel.show=ovaryLabel.show=m.hasPistil;
      ovaryLabel.set(section?'Ovary section · ovules':'Ovary');
    };
  }
  function model(S){
    const time=S.s+S.p,type=S.sel||'both';
    return {spread:S.c.explode===false?0:L.smooth(clamp(time/1.7,0,1)),
      hasStamens:type!=='female',hasPistil:type!=='male',type};
  }
  const titles=['Dissect a flower','Compare flower types'];
  titles.forEach((title,i)=>LAB.experiment({
    id:'e'+(i+1),title,objective:i?'Compare flowers that have both sets of reproductive organs with forms that have one.':
      'Separate the four floral whorls and inspect the pistil in section view.',
    select:i?selection:undefined,
    controls:[{id:'explode',type:'toggle',label:'Separate the whorls during Play',value:true}],
    particle:true,
    stages:[{name:'Inspect the intact flower',dur:.8},{name:'Separate the outer and inner whorls',dur:2.2},{name:'Identify the reproductive organs',dur:1.4}],
    view:{target:[0,.98,0],dist:5.85,theta:.32,phi:.91,minDist:2.7,maxDist:10},
    note:'Generalized flower · anatomy schematic',
    build(stage){
      const draw=setup(stage);let sounded=false;
      return {animateFrame(S){return S.s<2;},apply(S){
        draw(model(S),S.view==='particle');
        if(S.s>=2&&!sounded)BenchAudio.meter();
        sounded=S.s>=2;
      },info(S){
        const m=model(S);
        const type=m.type==='male'?'Staminate':m.type==='female'?'Pistillate':'Bisexual';
        return {obs:S.s===0?'Press Play to begin the dissection.':
          m.spread>.1?'The floral whorls are separating so their arrangement can be seen.':'The whorls are together. Enable separation for an exploded view.',
          readings:[['Flower type',type],['Calyx (sepals)','Present'],['Corolla (petals)','Present'],
            ['Androecium (stamens)',m.hasStamens?'Present':'Absent'],['Gynoecium (pistil)',m.hasPistil?'Present':'Absent']],
          eq:'Outside → inside: calyx → corolla → androecium → gynoecium',
          why:'Anthers produce pollen. A pistil includes a stigma, style and ovary. The ovary contains ovules.',
          notice:'A bisexual flower has both stamens and a pistil. A unisexual flower has one reproductive set. Sepals and petals can vary independently.'};
      }};
    }
  }));
})();
