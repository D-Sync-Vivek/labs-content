(function(){
  'use strict';
  const L=LAB3D,V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.75,side:THREE.DoubleSide});
  const pink=mat(0xe38bac),gold=mat(0xe5a642);
  const sphere=new THREE.SphereGeometry(1,20,14);
  function mesh(parent,geometry,material,x,y,z){
    const obj=new THREE.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function oval(parent,material,x,y,z,a,b,c){
    const obj=mesh(parent,sphere,material,x,y,z);obj.scale.set(a,b,c);return obj;
  }
  function tube(parent,material,points,r){
    return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,r,8,false),material,0,0,0);
  }
  function garden(stage){
    const group=new THREE.Group();
    const ground=mesh(group,new THREE.PlaneGeometry(100,100),mat(0xd1dcb5),0,-.12,0);
    ground.rotation.x=-Math.PI/2;
    const sky=new THREE.Mesh(new THREE.SphereGeometry(75,24,12),
      new THREE.MeshBasicMaterial({color:0xe3f3f5,side:THREE.BackSide}));
    group.add(sky);
    const hills=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),
      new THREE.MeshBasicMaterial({color:0xabc89a}),24);
    const obj=new THREE.Object3D();
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24;
      obj.position.set(Math.cos(a)*24,0,Math.sin(a)*24);obj.scale.set(5,2+Math.sin(i)*.8,5);
      obj.updateMatrix();hills.setMatrixAt(i,obj.matrix);
    }
    hills.computeBoundingSphere();group.add(hills);stage.add(group,false);
  }
  const teal=mat(0x7ab9a2),violet=mat(0x8067b4),cyan=mat(0x448ab5);
  const entry=V(-.8,.72,.26),egg=V(-.49,1.03,.35),central=V(.13,1.21,.36);
  const hatch=V(-1.48,.42,.26);
  const activities=[
    {title:'Pollen tube entry',objective:'Follow the pollen tube into the ovule through the micropyle.',
      stage:'Grow the pollen tube',destination:entry,product:'Two sperm cells released',
      why:'The pollen tube enters the embryo sac through a synergid and releases two sperm cells.'},
    {title:'Syngamy',objective:'Follow one sperm cell to the egg.',
      stage:'Fuse with the egg',destination:egg,product:'Diploid zygote (2n)',
      why:'A haploid sperm nucleus fuses with the haploid egg nucleus. The zygote develops into the embryo.'},
    {title:'Triple fusion',objective:'Follow the second sperm cell to the central cell.',
      stage:'Fuse with the polar nuclei',destination:central,product:'Triploid primary endosperm nucleus (3n)',
      why:'The second sperm nucleus combines with the two polar nuclei, or their fused nucleus. The resulting primary endosperm nucleus gives rise to endosperm.'}
  ];
  activities.forEach((activity,i)=>LAB.experiment({
    id:'e'+(i+1),title:activity.title,objective:activity.objective,
    stages:[{name:'Locate the structures',dur:1},{name:activity.stage,dur:3},
      {name:'Inspect the outcome',dur:1.4}],
    view:{target:[-.14,1,0],dist:4.8,theta:.08,phi:1.33,minDist:2.5,maxDist:10},
    note:'Magnified ovule section · time compressed',
    build(stage){
      garden(stage);
      const section=new THREE.Group();stage.root.add(section);
      oval(section,teal,0,1.06,0,1,.70,.25);
      oval(section,mat(0xf3dfac),0,1.06,.15,.87,.56,.13);
      oval(section,mat(0xc4dfde),0,1.1,.24,.72,.43,.09);
      // Micropyle: a gap between the integument tips, lying along the pollen tube's path.
      const opening=oval(section,mat(0x39524b),-.80,.735,.235,.24,.062,.02);opening.rotation.z=.73;
      for(const side of [-1,1]){
        const lip=oval(section,mat(0x5d9c86),-.80-side*.066,.735+side*.074,.215,.155,.045,.05);lip.rotation.z=.73;
      }
      const eggCell=oval(section,pink,egg.x,egg.y,egg.z,.13,.115,.07);
      for(const y of [.85,1.21])oval(section,cyan,-.62,y,.32,.09,.076,.055);
      for(const y of [.93,1.1,1.27])oval(section,teal,.56,y,.31,.082,.073,.055);
      const polar=[-.075,.075].map(x=>oval(section,violet,central.x+x,central.y,central.z,.056,.056,.042));
      const result=oval(section,gold,activity.destination.x,activity.destination.y,.43,.074,.074,.047);
      const path=tube(section,cyan,[hatch,V(-1.17,.48,.27),entry,V(-.65,.87,.37)],.035);
      const sperm=[0,1].map(()=>oval(section,gold,0,0,0,.044,.044,.043));
      stage.label('Micropyle',entry,{side:'L'});
      const target=stage.label(i===0?'Synergids':i===1?'Egg cell':'Polar nuclei',
        i===0?V(-.62,.85,.35):activity.destination,{side:'R'});
      const outcome=stage.label(activity.product,i===0?V(-.65,.87,.38):activity.destination,{side:'R'});
      return {
        animateFrame(S){return S.s===1;},
        apply(S){
          const t=S.s===0?0:S.s===1?S.p:1;
          const done=S.s===2;
          path.geometry.setDrawRange(0,(i===0?Math.floor(t*24):24)*8*6);
          sperm.forEach((cell,n)=>{
            const start=V(-.67,.84+n*.095,.42);
            const progress=L.smooth(t);
            if(i===0){
              cell.position.copy(path.geometry.parameters.path.getPointAt(L.clamp(t*1.2-n*.14,0,1)));
              cell.position.y+=n*.067;
              cell.position.z+=.047;
            }else{
              cell.position.copy(start);
              if(n===i-1)cell.position.lerp(activity.destination,progress);
            }
            cell.visible=i===0||n!==i-1||!done;
          });
          eggCell.visible=!(i===1&&done);
          polar.forEach(cell=>{cell.visible=!(i===2&&done);});
          result.visible=i>0&&done;
          target.show=!done;outcome.show=done;
        },
        info(S){
          return {
            readings:[['Outcome',S.s===2?activity.product:'Pending']],
            obs:S.s===0?'Press Play to start.':S.s===1?activity.objective:activity.product,
            eq:['Pollen tube → synergid → sperm release','Sperm (n) + egg (n) → zygote (2n)',
              'Sperm (n) + two polar nuclei (n + n) → primary endosperm nucleus (3n)'][i],
            why:activity.why,notice:'Syngamy and triple fusion occur in the same embryo sac and together constitute double fertilisation.'
          };
        }
      };
    }
  }));
})();
