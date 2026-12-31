(function(){
  'use strict';
  const L=LAB3D,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.75,side:THREE.DoubleSide});
  
  const sphere=new THREE.SphereGeometry(1,20,14);
  function mesh(parent,geometry,material,x,y,z){
    const obj=new THREE.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function oval(parent,material,x,y,z,a,b,c){
    const obj=mesh(parent,sphere,material,x,y,z);obj.scale.set(a,b,c);return obj;
  }
  function garden(stage){
    const group=new THREE.Group();
    const ground=mesh(group,new THREE.PlaneGeometry(100,100),mat(0xd9dcab),0,-.12,0);
    ground.rotation.x=-Math.PI/2;
    const sky=new THREE.Mesh(new THREE.SphereGeometry(75,24,12),
      new THREE.MeshBasicMaterial({color:0xe8f5f3,side:THREE.BackSide}));
    group.add(sky);
    const hills=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),
      new THREE.MeshBasicMaterial({color:0xb4cd91}),24);
    const obj=new THREE.Object3D();
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24;
      obj.position.set(Math.cos(a)*24,0,Math.sin(a)*24);obj.scale.set(5,2+Math.sin(i)*.8,5);
      obj.updateMatrix();hills.setMatrixAt(i,obj.matrix);
    }
    hills.computeBoundingSphere();group.add(hills);stage.add(group,false);
  }
  const green=mat(0x719052), ivory=mat(0xf4dfae), amber=mat(0xe9ab52);
  const purple=mat(0x895ba1), pink=mat(0xd78b90), brown=mat(0xa27147);
  function endosperm(stage,group){
    oval(group,green,0,1.1,0,.96,.63,.20);
    oval(group,ivory,0,1.1,.15,.84,.52,.15);
    const tissue=oval(group,amber,.16,1.13,.26,.62,.39,.12);
    const nuclei=[];
    for(let n=0;n<15;n++){
      const angle=n*2.4, radius=.82*Math.sqrt(n/15);
      nuclei.push(oval(group,purple,.16+Math.cos(angle)*radius*.58,
        1.13+Math.sin(angle)*radius*.36,.395,.037,.037,.023));
    }
    oval(group,pink,-.58,.99,.29,.11,.10,.06);
    stage.label('Early embryo',V(-.58,.99,.36),{side:'L'});
    const label=stage.label('Endosperm',V(.43,1.21,.38),{side:'R'});
    return t=>{
      tissue.scale.set(.10+t*.52,.08+t*.31,.12);
      nuclei.forEach((nucleus,n)=>{nucleus.visible=n<=Math.floor(t*14);});
      label.show=t>.35;
    };
  }
  function embryo(stage,group){
    oval(group,amber,0,1.08,0,.94,.62,.19);
    const body=oval(group,green,0,1.07,.23,.14,.35,.11);
    const cotyledons=[-1,1].map(side=>{
      const lobe=oval(group,green,side*.25,1.38,.24,.23,.32,.12);
      lobe.rotation.z=-side*.55;
      return lobe;
    });
    const root=oval(group,green,0,.77,.24,.08,.19,.08);
    const labels=[
      stage.label('Cotyledons',V(.29,1.54,.35),{side:'R'}),
      stage.label('Embryonic axis',V(0,1.1,.35),{side:'L'}),
      stage.label('Radicle',V(0,.66,.30),{side:'R'})
    ];
    return t=>{
      body.scale.y=.12+.23*t;
      cotyledons.forEach((lobe,i)=>{
        const spread=L.clamp((t-.3)/.7,0,1);
        lobe.visible=spread>.03;
        lobe.position.x=(i===0?-1:1)*.25*spread;
        lobe.scale.set(.23*spread,.32*spread,.12*spread);
      });
      root.visible=t>.45;
      root.scale.y=.19*Math.max(.15,t);
      labels.forEach(label=>{label.show=t>.72;});
    };
  }
  function fruit(stage,group){
    const wall=oval(group,green.clone(),0,1.07,0,1.03,.72,.24);
    oval(group,ivory,0,1.07,.17,.88,.57,.13);
    const seeds=[-.49,0,.49].map(x=>{
      const seed=new THREE.Group();seed.position.set(x,1.06,.27);group.add(seed);
      oval(seed,brown,0,0,0,.20,.25,.10);
      oval(seed,ivory,0,0,.076,.16,.19,.054);
      oval(seed,pink,0,-.025,.12,.077,.11,.03);
      return seed;
    });
    const wallLabel=stage.label('Fruit wall',V(.95,1.22,.15),{side:'R'});
    const coatLabel=stage.label('Seed coat',V(-.66,1.09,.36),{side:'L'});
    const embryoLabel=stage.label('Embryo inside seed',V(.49,1.05,.42),{side:'R'});
    return t=>{
      group.scale.setScalar(.65+.35*t);
      group.position.y=.37*(1-t);
      wall.material.color.setHex(t>.55?0xc97352:0x719052);
      seeds.forEach(seed=>{seed.scale.setScalar(.47+.53*t);});
      wallLabel.show=coatLabel.show=embryoLabel.show=t>.75;
    };
  }
  const activities=[
    {title:'Endosperm development',build:endosperm,start:'Primary endosperm nucleus',
      result:'Nutritive endosperm',stage:'Develop endosperm',
      objective:'Watch nuclei multiply as endosperm develops around the early embryo.',
      why:'The primary endosperm nucleus is typically triploid. In nuclear endosperm, early divisions produce many nuclei before cell walls form. Endosperm supplies nutrients to the developing embryo.'},
    {title:'Embryo development',build:embryo,start:'Zygote',
      result:'Embryo with two cotyledons',stage:'Differentiate the embryo',
      objective:'Follow a simplified eudicot embryo as its axis and cotyledons take shape.',
      why:'The zygote divides to form the embryo. In this model, two cotyledons form alongside the embryonic axis. The radicle is the embryonic root.'},
    {title:'Seed and fruit development',build:fruit,start:'Ovary with ovules',
      result:'Fruit containing seeds',stage:'Develop seed and fruit',
      objective:'Follow the ovules and ovary during maturation.',
      why:'Fertilised ovules develop into seeds, and their integuments become seed coats. The ovary wall develops into the fruit wall, called the pericarp.'}
  ];
  activities.forEach((activity,i)=>LAB.experiment({
    id:'e'+(i+1),title:activity.title,objective:activity.objective,
    stages:[{name:'Locate the starting structure',dur:1},{name:activity.stage,dur:3.4},
      {name:'Inspect the outcome',dur:1.5}],
    view:{target:[0,1.05,0],dist:4.35,theta:.10,phi:1.37,minDist:2.4,maxDist:10},
    note:'Schematic cutaways · time compressed',
    build(stage){
      garden(stage);
      const group=new THREE.Group();stage.root.add(group);
      const draw=activity.build(stage,group);
      return {
        animateFrame(S){return S.s===1;},
        apply(S){draw(L.smooth(L.clamp(S.s+S.p-1,0,1)));},
        info(S){
          return {readings:[['Starting structure',activity.start],['Outcome',activity.result]],
            obs:S.s===0?'Press Play to begin development.':S.s===1?activity.objective:activity.result,
            eq:['Primary endosperm nucleus → endosperm','Zygote → embryo','Ovule → seed · Ovary → fruit'][i],
            why:activity.why,
            notice:i===2?'Mature seeds vary in how much endosperm they retain.':'The cutaway models show different stages at different magnifications.'};
        }
      };
    }
  }));
})();
