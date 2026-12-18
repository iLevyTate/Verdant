/* Small, transient visitors. Perches come from the rendered foliage rather
   than new save entities, so they never compete for space with a planting. */
(function(root){
'use strict';
const B=BABYLON,C=TerrariumCore,V=B.Vector3,TAU=Math.PI*2;
const colors={dark:[.13,.105,.07],cream:[1,.87,.58],honey:[.98,.63,.14],rust:[.82,.22,.08]};
function model(w,kind,Geometry){
  const bee=kind==='bee',beetle=kind==='ladybug',butterfly=kind==='butterfly';
  const {dark,cream,honey,rust}=colors,g=new Geometry(),wings=[];
  if(kind==='firefly'){
    g.ellipsoid([0,0,0],[.027,.027,.04],cream);
    const glow=w.material('firefly lantern','#fff7b0');
    glow.emissiveColor=new B.Color3(1,.9,.35);
    return {body:g.mesh(kind,w.scene,glow),wings};
  }
  const width=beetle?.064:bee?.05:.025;
  g.ellipsoid([0,0,.068],[width*.82,width*.8,.044],dark);
  g.ellipsoid([0,0,0],[width,width,.062],bee?honey:dark);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const a=[side*.02,-.009,.04-i*.04],b=[side*width*1.28,-.014,.064-i*.062];
      g.tube(a,b,.007,.005,dark,4);
      g.tube(b,[b[0]*1.12,-width*1.1,b[2]*1.12],.005,.003,dark,4);
    }
    g.tube([side*.014,.016,.091],[side*.048,butterfly?.082:.042,.15],.004,.002,dark,4);
  }
  if(beetle){
    g.ellipsoid([0,.016,-.012],[.071,.058,.082],[.82,.075,.033],12,7);
    for(const side of [-1,1])for(const z of [-.044,.014])
      g.ellipsoid([side*.031,.065,z],[.012,.006,.013],dark);
    g.tube([0,.073,-.047],[0,.073,.02],.003,.003,dark,4);
  }else if(bee){
    g.ellipsoid([0,0,-.067],[.045,.043,.069],dark);
    for(const z of [-.047,-.091])g.ellipsoid([0,0,z],[.045,.043,.017],honey,10);
  }else g.ellipsoid([0,0,-.07],[.018,.018,.073],dark);
  const body=g.mesh(kind,w.scene,w.mat);
  for(const side of beetle?[]:[-1,1]){
    const wing=new Geometry();
    if(butterfly){
      // Four scalloped lobes and a row of pale marginal spots.
      for(const [x,z,rx,rz] of [[.145,.074,.162,.105],[.112,-.082,.117,.092]]){
        wing.ellipsoid([x*side,0,z],[rx,.007,rz],dark,14,4);
        wing.ellipsoid([x*side,.002,z],[rx*.82,.006,rz*.83],rust,12,4);
        for(let j=-2;j<=2;j++){
          const a=j*.49,edge=[(x+rx*.9*Math.cos(a))*side,.006,z+rz*.9*Math.sin(a)];
          wing.ellipsoid(edge,[.009,.003,.009],cream,5,3);
          wing.tube([side*.014,.009,0],edge,.004,.002,dark,3);
        }
      }
    }else wing.ellipsoid([side*.087,.015,-.04],[.093,.006,.048],[.86,.87,.80],9,4);
    const mesh=wing.mesh(kind+' wing',w.scene,w.mat);
    mesh.parent=body;mesh.position.y=width*.63;wings.push(mesh);
  }
  return {body,wings};
}
function create(w,Geometry){
  const visitors=new Map(),peaks=new WeakMap(),canopy=new Map();
  let turn=-1,scan=-1,nextRain=0,litter=null,nextFall=0,falling=null;
  const cell=(x,z)=>Math.floor(x*4)*100+Math.floor(z*4);
  function reset(){
    for(const visitor of visitors.values())visitor.body.setEnabled(false);
    canopy.clear();turn=scan=-1;nextRain=0;nextFall=0;falling=null;litter?.setEnabled(false);
  }
  function autumn(t,dt,s,weather,active,reduced){
    if(reduced||s.biome!=='woodland'||s.batteryMode||s.graphics==='performance'||w.scene.metadata.seasons.bronze<.42){
      litter?.setEnabled(false);falling=null;return;
    }
    if(!active)return;
    if(!falling&&t>=nextFall){
      const random=C.rng(s.seed+' litter '+s.day+' '+Math.floor(t));
      nextFall=t+5+random()*5;
      const hosts=s.entities.filter(e=>e.type==='clover'&&e.growth>.8);
      const host=hosts[Math.floor(random()*hosts.length)],v=host&&w.visuals.get(host.id);
      if(!v)return;
      const start=point(v,samples(v).top);
      if(!litter){
        const leaf=new Geometry();
        leaf.leaf([0,0,-.105],[0,.01,.105],.066,[.79,.42,.115],.015);
        leaf.tube([0,0,-.128],[0,.025,.045],.004,.002,[.52,.28,.08],4);
        litter=leaf.mesh('fallen clover leaf',w.scene,w.mat);
      }
      falling={start,time:0,phase:random()*TAU,speed:weather.wind*.4,dx:weather.windX,dz:weather.windZ};
      litter.setEnabled(true);
    }
    if(!falling)return;
    const f=falling,a=f.time+=dt;
    if(f.rest===undefined){
      // Analytic terminal fall. Flutter is transverse to the prevailing
      // wind, with the same zero-velocity start as the drag solution.
      const fall=a-(1-Math.exp(-4.5*a))/4.5;
      const sway=.09*Math.sin(a*8+f.phase)*(1-Math.exp(-5*a));
      const x=f.start.x+f.speed*f.dx*fall-f.dz*sway,z=f.start.z+f.speed*f.dz*fall+f.dx*sway;
      const floor=Math.max(C.heightAt(x,z,s),s.water)+.016,y=f.start.y-.54*fall;
      if(!C.insideFootprint(x,z,s,.14)){litter.setEnabled(false);falling=null;return;}
      litter.position.set(x,Math.max(floor,y),z);
      litter.rotation.set(.35*Math.sin(a*9),f.phase+a*1.3,.65*Math.sin(a*7));
      if(y<=floor)f.rest=a;
    }else{
      const {x,z}=litter.position;
      litter.position.y=Math.max(C.heightAt(x,z,s),s.water)+.016;
      litter.rotation.x=litter.rotation.z=0;
      if(a-f.rest>3.5){litter.setEnabled(false);falling=null;return;}
    }
    litter.scaling.setAll(f.rest===undefined?1:C.clamp(3.5+f.rest-a));
  }
  // Cache the highest point in each angular sector of a mesh. Root offsets
  // and pruning are sampled from the current mesh only when its shape changes.
  function samples(v){
    const mesh=v.root,points=mesh.getVerticesData(B.VertexBuffer.PositionKind);
    let cached=peaks.get(mesh);
    if(cached&&cached.key===v.rootKey&&cached.pruning===v.pruning)return cached;
    const list=new Array(12);
    let top=0;
    for(let i=0;i<points.length;i+=3){
      const y=points[i+1];
      if(y>points[top+1])top=i;
      if(y<.08)continue;
      const j=Math.min(11,Math.floor((Math.atan2(points[i],points[i+2])/TAU+.5)*12));
      if(list[j]===undefined||points[list[j]+1]<y)list[j]=i;
    }
    cached={list:list.filter(i=>i!==undefined),top,key:v.rootKey,pruning:v.pruning};
    peaks.set(mesh,cached);
    return cached;
  }
  function point(v,index){
    const p=v.root.getVerticesData(B.VertexBuffer.PositionKind),scale=v.root.scaling;
    const a=v.entity.rotation,c=Math.cos(a),s=Math.sin(a),x=p[index]*scale.x,z=p[index+2]*scale.z;
    return new V(v.entity.x+x*c+z*s,v.root.position.y+p[index+1]*scale.y,v.entity.z+z*c-x*s);
  }
  function scanRain(){
    if(w.time<nextRain)return;
    nextRain=w.time+.48;
    canopy.clear();
    for(const v of w.visuals.values()){
      if(!['tree','fern','clover','flower','grass','succulent'].includes(v.entity.type))continue;
      for(const index of samples(v).list){
        const p=point(v,index),key=cell(p.x,p.z);
        if((canopy.get(key)?.y??-1)<p.y)canopy.set(key,p);
      }
    }
  }
  function intercept(x,z,before,after){
    const leaf=canopy.get(cell(x,z));
    return leaf&&before>=leaf.y&&after<=leaf.y&&Math.hypot(x-leaf.x,z-leaf.z)<.132?leaf:null;
  }
  function animate(dt,weather,active,reduced){
    const s=w.state,t=w.visitTime=(w.visitTime||0)+(active?dt:0),round=Math.floor(t/16);
    autumn(t,dt,s,weather,active,reduced);
    if(s.visitors===false||weather.rain>.28||w.raining>0||reduced||!active){
      for(const v of visitors.values())v.body.setEnabled(false);
      scan=-1;return;
    }
    if(t>=scan||turn!==round){
      scan=t+1;
      const list=C.visitorTargets(s,weather),used=new Set();
      const count=s.batteryMode||s.graphics==='performance'?1:2;
      for(let i=0;i<list.length&&used.size<count;i++){
        const {species,host}=list[(i+round*3+s.day)%list.length];
        if(used.has(species))continue;
        const plant=w.visuals.get(host.id);
        if(!plant)continue;
        const perch=point(plant,samples(plant).top),shape=C.vesselSpec(s);
        if(perch.y+.76>shape.top||!C.insideFootprint(perch.x,perch.z,s,.65))continue;
        if(!visitors.has(species))visitors.set(species,model(w,species,Geometry));
        const v=visitors.get(species);
        v.host=host;v.perch=perch;v.body.setEnabled(true);
        used.add(species);
      }
      for(const [key,v] of visitors)if(!used.has(key))v.body.setEnabled(false);
      turn=round;
    }
    for(const [kind,v] of visitors){
      if(!v.body.isEnabled())continue;
      const {body,wings,host,perch}=v,bug=kind==='ladybug',fly=kind==='firefly';
      if(w.visuals.get(host.id)?.entity!==host){body.setEnabled(false);continue;}
      const cycle=t%16,fade=C.clamp(Math.min(cycle,16-cycle)*1.6);
      const phase=t*(kind==='bee'?2.8:1.75)+host.phase;
      const flying=fly?1:bug?0:.5+.5*Math.cos(phase*.55);
      const radius=bug?.019:.035+.32*flying;
      const x=perch.x+radius*Math.cos(phase),z=perch.z+radius*.72*Math.sin(phase);
      let y=perch.y+.058+flying*(.38+.08*Math.sin(phase*2.1));
      if(fly)y+=.15;
      const shape=C.vesselSpec(s);
      const room=C.vesselRadius(y,s)-Math.hypot(x/shape.x,z/shape.z);
      const scale=(bug?.84:1)*fade*C.clamp((room-.09)/.32);
      body.position.set(x,y,z);
      body.rotation.y=-phase;
      body.rotation.z=flying*.16*Math.sin(phase);
      body.scaling.setAll(scale);
      if(fly)body.material.emissiveColor.set(1,.88,.34).scaleInPlace(.2+1.4*(.5+.5*Math.sin(phase*2))**3);
      for(let i=0;i<wings.length;i++){
        const flap=Math.sin(t*(kind==='bee'?76:29)+host.phase);
        wings[i].rotation.z=(i?1:-1)*(.43+(.14+.66*flying)*flap);
      }
    }
  }
  return {reset,animate,scanRain,intercept,visitors,canopy};
}
root.VerdantWilds={create};
})(window);
