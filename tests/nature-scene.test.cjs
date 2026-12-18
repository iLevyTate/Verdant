const assert=require('node:assert/strict'),{B,C,createWorld}=require('./headless.cjs');
const s=C.generate('visitor-test','woodland','sandbox');
s.entities=[];s.heights.fill(.6);s.soil.fill(.65);
Object.assign(s,{clock:12,day:3,weather:'clear',water:0});
for(const [i,type] of ['flower','flower','clover','moss'].entries()){
  const e=C.place(s,type,i-1,0).entity;e.growth=1;
}
const w=createWorld(s);
try{
  w.frameDelta=.05;
  const original=JSON.stringify(s);
  for(let i=0;i<25;i++){w.time+=.05;w.animate();}
  const active=()=>Array.from(w.wilds.visitors.values()).filter(v=>v.body.isEnabled());
  assert.equal(active().length,2);
  for(const v of active()){
    assert(v.body.position.y>v.perch.y);
    assert(!v.body.isPickable);
    assert(C.insideFootprint(v.body.position.x,v.body.position.z,s,.2));
  }
  assert.equal(JSON.stringify(s),original);
  s.batteryMode=true;w.visitTime+=2;w.animate();assert.equal(active().length,1);
  s.weather='rain';w.animate();
  assert.equal(active().length,0);
  const leaf=Array.from(w.wilds.canopy.values()).find(p=>p.y>.82);
  assert(leaf);
  const drop=w.rain[1];drop.isVisible=true;drop.scaling.y=.6;drop.fallSpeed=4;
  drop.position.set(leaf.x,leaf.y+.09,leaf.z);
  w.splash=null;w.animateRain(.02,{...C.weatherAt(s),wind:0},C.vesselSpec(s),true,false);
  assert(!drop.isVisible&&w.splash,'a falling tip meets the canopy before the soil');
  const site=C.plantingSites(s,'tree')[0].e;
  w.showPreview(site,site.type,site.rotation,1,true);
  assert(Number.isFinite(w.brush.position.y)&&w.brush.scaling.x>0);
  assert(w.matureGhost.isVisible);
  w.showBrush(null);assert(!w.matureGhost.isVisible);
  s.clock=20;s.weather='clear';w.animate();assert(w.wilds.visitors.has('firefly'));
  s.batteryMode=false;s.clock=12;s.day=15;w.animate();
  const litter=w.scene.getMeshByName('fallen clover leaf');
  assert(litter?.isEnabled());
  for(let i=0;i<24;i++){
    w.animate();
    const {x,y,z}=litter.position;
    assert(y>=C.heightAt(x,z,s),'falling leaves settle on soil');
  }
  s.motion='reduced';w.animate();assert.equal(active().length,0);assert.equal(w.splash,null);
  assert(!litter.isEnabled());
  assert(w.wilds.visitors.size<=4);
  for(const v of w.wilds.visitors.values())assert(v.body.getTotalIndices()/3<1200);
  console.log('Passed: bounded transient geometry, visitor limits, canopy impacts, mature previews, rain and reduced motion.');
}finally{w.dispose();}
