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
  const tissue=mat(0xd28e85),duct=mat(0x438a9b),gland=mat(0xcf915a),urinary=mat(0xa68eb7);
  const route=[V(.57,.42,.12),V(.78,.58,.11),V(.79,.84,.05),V(.88,1.5,-.16),V(.62,2,-.34),V(.22,1.61,-.33),V(0,1.37,-.14),V(0,1.02,0),V(0,.76,.65)];
  function pipe(group,color,points,r){
    return mesh(group,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,r,8,false),color,0,0,0);
  }
  ['Anatomy','Sperm pathway'].forEach((title,i)=>LAB.experiment({
    id:'e'+(i+1),title,objective:i?'Trace sperm from a testis to the urethral opening.':'Identify the reproductive organs and accessory glands.',
    inspectOnly:i===0,
    stages:[{name:'Locate the testes',dur:1},{name:i?'Trace the sperm pathway':'Highlight organ groups',dur:6},{name:'Review the system',dur:1.5}],
    view:{target:[0,1.15,0],dist:5.2,theta:.24,phi:1.38,minDist:2.6,maxDist:10},
    note:'Schematic anatomy · route shown on one side',
    build(stage){
      stage.scene.background=new THREE.Color(0xe4f1f3);
      const g=new THREE.Group();stage.root.add(g);
      mesh(g,new THREE.CylinderGeometry(1.3,1.44,.13,32),mat(0xa9c7c7),0,.03,0);
      oval(g,urinary,0,1.86,.06,.38,.35,.27);
      oval(g,gland,0,1.36,-.10,.26,.16,.18);
      for(const side of [-1,1]){
        oval(g,tissue,side*.57,.43,.11,.19,.26,.16);
        const branch=route.slice(1,7).map(v=>V(v.x*side,v.y,v.z));
        pipe(g,duct,branch.slice(0,3),.061);
        pipe(g,duct,branch.slice(1),.038);
        oval(g,gland,side*.27,1.71,-.34,.12,.18,.11);
        oval(g,gland,side*.12,1.12,.03,.058,.058,.052);
      }
      pipe(g,urinary,[V(0,1.61,.07),...route.slice(6)],.052);
      const label=(name,x,y,z,side)=>stage.label(name,V(x,y,z),{side});
      label('Testis',-.57,.43,.24,'L');
      label('Epididymis',.78,.65,.13,'R');
      label('Vas deferens',-.86,1.48,-.14,'L');
      label('Bladder',0,2.12,.1,'R');
      label('Seminal vesicle',.29,1.74,-.34,'R');
      label('Prostate',-.15,1.36,.06,'L');
      label('Bulbourethral gland',-.12,1.12,.03,'L');
      label('Urethra',0,.82,.5,'R');
      const junction=label('Ejaculatory duct',.20,1.58,-.29,'R');
      const path=new THREE.CatmullRomCurve3(route);
      const marker=oval(g,mat(0xffb42e),0,0,0,.07,.07,.07);
      return {
        animateFrame(S){return S.s===1;},
        apply(S){
          const t=L.clamp(S.s+S.p-1,0,1);
          marker.visible=i===1;
          marker.position.copy(path.getPointAt(t));
          junction.show=i===1&&t>.49&&t<.82;
        },
        info(S){
          return {readings:i?[['Start','Testis'],['Exit','Urethral opening']]:[['Gonads','Paired testes'],['Accessory glands','Seminal vesicles, prostate and bulbourethral glands']],
            obs:i?(S.s===0?'Press Play to trace the sperm pathway.':'Follow the gold marker along the tract.'):'Rotate the model and use the labels to identify each organ.',
            eq:i?'Testis → epididymis → vas deferens → ejaculatory duct → urethra':'Testes, ducts and accessory glands',
            why:i?'Sperm mature in the epididymis. During ejaculation, sperm travel through the ducts, mix with gland secretions and leave through the urethra.':'Testes produce sperm and testosterone. The seminal vesicles, prostate and bulbourethral glands add secretions to semen.',
            notice:'Rotate the model to inspect the ducts and glands behind the bladder.'};
        }
      };
    }
  }));
})();
