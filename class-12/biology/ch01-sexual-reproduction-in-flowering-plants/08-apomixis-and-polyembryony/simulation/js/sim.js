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
    const ground=mesh(group,new THREE.PlaneGeometry(100,100),mat(0xc8dca1),0,-.12,0);
    ground.rotation.x=-Math.PI/2;
    const sky=new THREE.Mesh(new THREE.SphereGeometry(75,24,12),
      new THREE.MeshBasicMaterial({color:0xe8f5f3,side:THREE.BackSide}));
    group.add(sky);
    const hills=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),
      new THREE.MeshBasicMaterial({color:0x9fc497}),24);
    const obj=new THREE.Object3D();
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24;
      obj.position.set(Math.cos(a)*24,0,Math.sin(a)*24);obj.scale.set(5,2+Math.sin(i)*.8,5);
      obj.updateMatrix();hills.setMatrixAt(i,obj.matrix);
    }
    hills.computeBoundingSphere();group.add(hills);stage.add(group,false);
  }
  const cream=mat(0xf3dba8), gold=mat(0xe6a046), purple=mat(0x8866ae);
  const brown=mat(0xb88154), green=mat(0x759e67);
  const examples=[
    {title:'Apomixis',objective:'Follow an unreduced egg as it develops into an embryo without fusing with sperm.',
      action:'Develop the embryo',result:'One apomictic embryo',
      why:'In this apomictic pathway the unreduced egg is diploid. It develops without egg fertilisation and the ovule matures into a seed.',
      notice:'Some apomictic plants still need pollination and fertilisation of the central cell for endosperm development.'},
    {title:'Polyembryony',objective:'Compare a zygotic embryo with embryos arising from the nucellus in a citrus seed.',
      action:'Grow the embryos',result:'Three embryos in one model seed',
      why:'In this citrus example a zygotic embryo develops from a fertilised egg, while two other embryos arise from maternal nucellar tissue.',
      notice:'Polyembryony means more than one embryo in a seed. The number of embryos can vary.'}
  ];
  examples.forEach((example,i)=>LAB.experiment({
    id:'e'+(i+1),title:example.title,objective:example.objective,
    stages:[{name:'Inspect the ovule',dur:1},{name:example.action,dur:3.2},
      {name:'Inspect the seed',dur:1.5}],
    view:{target:[0,1.05,0],dist:4.5,theta:.09,phi:1.34,minDist:2.5,maxDist:10},
    note:'Schematic longitudinal sections · time compressed',
    build(stage){
      garden(stage);
      const model=new THREE.Group();stage.root.add(model);
      const coat=oval(model,green.clone(),0,1.04,0,1.01,.67,.24);
      oval(model,cream,0,1.04,.15,.89,.55,.14);
      oval(model,mat(0xd7e4b0),-.18,1.02,.25,.57,.39,.09);
      const origins=i===0?[[-.34,1.04,gold]]:[[-.37,1.05,gold],[.19,1.33,purple],[.32,.81,purple]];
      const embryos=origins.map(([x,y,color],n)=>{
        const embryo=new THREE.Group();embryo.position.set(x,y,.37);model.add(embryo);
        const cell=oval(embryo,color,0,0,0,.076,.076,.043);
        const axis=oval(embryo,color,0,-.04,0,.08,.22,.065);
        const lobes=[-1,1].map(side=>{
          const lobe=oval(embryo,color,.082*side,.12,.02,.083,.14,.060);
          lobe.rotation.z=-side*.45;
          return lobe;
        });
        const label=stage.label(i===0?'Apomictic embryo':n===0?'Zygotic embryo':'Nucellar embryo',
          V(x,y,.43),{side:n===0?'L':'R'});
        return {cell,axis,lobes,label};
      });
      const initial=stage.label(i===0?'Unreduced egg (2n)':'Zygote (2n)',V(origins[0][0],origins[0][1],.43),{side:'L'});
      const tissue=stage.label(i===0?'Ovule tissues':'Maternal nucellus',V(.65,1.2,.25),{side:'R'});
      return {
        animateFrame(S){return S.s===1;},
        apply(S){
          const t=L.clamp(S.s+S.p-1,0,1);
          coat.material.color.copy(green.color).lerp(brown.color,t);
          initial.show=t<.35;tissue.show=t<.68;
          embryos.forEach(({cell,axis,lobes,label},n)=>{
            const growth=L.smooth(L.clamp((t-.14*n)/(1-.14*n),0,1));
            cell.visible=growth<.24;
            axis.visible=growth>=.20;
            axis.scale.y=.22*Math.max(.34,growth);
            lobes.forEach(lobe=>{
              lobe.visible=growth>.45;
              lobe.scale.set(.083*growth,.14*growth,.060*growth);
            });
            label.show=t>.7;
          });
        },
        info(S){
          return {readings:[['Model',i===0?'Unreduced egg pathway':'Citrus seed'],['Outcome',example.result]],
            obs:S.s===0?'Press Play to follow development.':S.s===1?example.objective:example.result,
            eq:i===0?'Unreduced egg (2n) → embryo (2n)':'Zygotic embryo + nucellar embryos → one seed',
            why:example.why,notice:example.notice};
        }
      };
    }
  }));
})();
