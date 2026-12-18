const assert=require('node:assert/strict'),{B,C,createWorld}=require('./headless.cjs');
try{
 const pond=C.generate(),garden=createWorld(pond);
 const suggestions=C.plantingSites(pond,'moss',{accept:e=>garden.canPlacePlant(e).ok});
 assert(suggestions.length>0);
 assert(garden.canPlacePlant(suggestions[0].e).ok);
 const impact=garden.rain[0];
 pond.weather='rain';
 const index=pond.heights.findIndex(h=>h<pond.water-.08);
 assert(index>=0);
 const {x,z}=C.vertexPoint(index,pond);
 impact.isVisible=true;impact.position.set(x,pond.water+.02,z);impact.fallSpeed=4;
 garden.animateRain(.016,C.weatherAt(pond),C.vesselSpec(pond),true,false);
 assert(!impact.isVisible,'falling water stops at the pond surface');
 assert.equal(garden.rippleData[2],0);
 garden.animateRain(.05,C.weatherAt(pond),C.vesselSpec(pond),true,true);
 assert(garden.rain.every(d=>!d.isVisible));
 assert.equal(garden.rippleData[2],1,'reduced motion clears ripples');
 const fall=hz=>{
   impact.isVisible=true;impact.position.set(0,3.9,0);impact.fallSpeed=2;
   for(let i=0;i<hz/5;i++)garden.animateRain(1/hz,C.weatherAt(pond),C.vesselSpec(pond),true,false);
   return impact.position.y;
 };
 assert(Math.abs(fall(30)-fall(120))<1e-8,'accelerating raindrops travel equally at 30 and 120 Hz');
 const fern=[...garden.visuals.values()].find(v=>v.entity.type==='fern');
 assert(fern.root instanceof B.InstancedMesh);
 const attrs=[];
 fern.source.material.subMaterials[0].pluginManager.getPlugin('VerdantPlantSurface').getAttributes(attrs);
 assert(attrs.includes('verdantState'),'instanced foliage must bind its real growth and wilt data');
 assert(fern.root.instancedBuffers.verdantState.x>.6);
 assert(garden.contactData.some(x=>x<.6),'the planted soil has contact shading');
 // The demo camera stays centered on the sprout while the flower grows.
 const practice=C.generate('sunshine','woodland');
 practice.entities=practice.entities.filter(e=>e.type!=='flower'&&(e.type!=='fern'||e.z>0));
 garden.rebuild(practice);
 const site=C.plantingSites(practice,'flower',{accept:e=>garden.canPlacePlant(e).ok})[0].e;
 const blossom=C.place(practice,'flower',site.x,site.z,{rotation:site.rotation}).entity;
 garden.addEntity(blossom);
 garden.frameSeedling(blossom);
 const center=garden.camera.target.clone(),radius=garden.camera.radius;
 assert(center.y>C.heightAt(blossom.x,blossom.z,practice));
 assert(garden.glassMeshes.every(m=>!m.isEnabled()));
 C.care(practice,'mist');
 C.advance(practice,25);
 garden.resize();
 garden.animate();
 assert(C.isReady(blossom));
 assert(garden.camera.target.equalsWithEpsilon(center));
 assert(Math.abs(garden.camera.radius-radius)<.001);
 garden.rebuild(pond);
 assert.equal(garden.growthView,null);
 assert(garden.glassMeshes.every(m=>m.isEnabled()));
 garden.dispose();
 const s=C.generate('grass-render-save','woodland','sandbox');s.entities=[];s.nextId=1;s.heights.fill(.6);s.soil.fill(.6);s.water=-.6;s.wildGrowth=false;
 for(const [i,variant]of [0,1,2].entries()){const r=C.place(s,'grass',-2+i*2,-1);r.entity.variant=variant;r.entity.growth=.4+i*.2;}
 const loaded=C.validate(JSON.parse(JSON.stringify(s))),saved=JSON.stringify(loaded),world=createWorld(loaded);
 assert.equal(B.Engine.Version,require('../vendor/babylon.js').Engine.Version,'scene tests use the shipped browser engine');assert(JSON.stringify(loaded)===saved,'rendering keeps the validated save unchanged');
 for(const e of loaded.entities){const visual=world.visuals.get(e.id);assert(visual?.root.isEnabled());assert(visual.root.getTotalVertices()>0);assert.equal(visual.entity.variant,e.variant);assert(visual.root.scaling.y>0);}
 const anchors=JSON.stringify(loaded.entities),soil=JSON.stringify(loaded.heights),sites=C.fernSites(loaded,3,{accept:e=>world.canPlacePlant(e).ok});assert.equal(sites.length,3,'real mature geometry accepts an open fern patch');assert.equal(JSON.stringify(loaded.entities),anchors);
 for(const site of sites){const r=C.place(loaded,'fern',site.x,site.z,{size:.85,rotation:site.rotation});assert(r.ok);assert(world.canPlacePlant(r.entity).ok);world.addEntity(r.entity);world.sprout(r.entity.id);assert(world.visuals.get(r.entity.id)?.root.isEnabled());}
 assert.equal(JSON.stringify(loaded.entities.slice(0,3)),anchors);assert.equal(JSON.stringify(loaded.heights),soil);world.setGraphics('performance');world.setGraphics('auto');assert.equal(JSON.stringify(loaded.entities.slice(0,3)),anchors);world.dispose();
 const again=C.validate(JSON.parse(JSON.stringify(loaded))),restored=createWorld(again);for(const e of again.entities)assert(restored.visuals.has(e.id),'every grass and fern returns after reload');restored.dispose();
 console.log('Passed: shipped Babylon runtime, all grass variants visible after reload, mature fern clearance, additive saved patches and resource-safe quality changes.');
}catch(e){console.error(e.name+': '+e.message+'\n'+String(e.stack).slice(-1600));process.exitCode=1;}
