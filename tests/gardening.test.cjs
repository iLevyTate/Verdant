const assert=require('node:assert/strict'),C=require('../core.js');
// Suggestions are read-only, fit a mature specimen and use real local
// conditions. The next chapter should always reflect the remaining step.
for(const biome of Object.keys(C.BIOMES)){
 const garden=C.generate('240816',biome);
 if(biome!=='desert')assert(garden.heights.some(h=>h<garden.water-.15),'the starting pond must contain water');
 for(let i=0;i<3;i++){
   const {action,type}=C.gardenStep(garden),save=JSON.stringify(garden);
   assert.equal(action,'suggest');
   const sites=C.plantingSites(garden,type);
   assert(sites.length>1);
   assert.deepEqual(C.plantingSites(garden,type),sites);
   assert.deepEqual(C.plantingSites(garden,type,{accept:()=>false}),[]);
   assert.equal(JSON.stringify(garden),save);
   const {e,discovery}=sites[0];
   assert(!C.localConditions(e.x,e.z,garden).submerged);
   const result=C.place(garden,type,e.x,e.z,{rotation:0});
   assert.deepEqual(result.entity,e);
   if(discovery)assert(garden.discoveries.includes(discovery));
 }
 assert.equal(C.gardenStep(garden).action,'raise');
 C.recordSculpt(garden);
 const {action}=C.gardenStep(garden);
 assert(['mist','vent'].includes(action));
 C.care(garden,action);
 assert(garden.mission>=2);
 for(let i=0;i<16&&garden.mission<C.MISSIONS.length;i++){
   const step=C.gardenStep(garden);
   if(step.action==='suggest'){
     const site=C.plantingSites(garden,step.type)[0];
     assert(site,'the next recommended plant has somewhere to grow');
     assert(C.place(garden,step.type,site.e.x,site.e.z,{rotation:0}).ok);
   }else if(step.action==='harvest')C.harvest(garden,null,step.limit);
   else{
     assert(['faster','watch'].includes(step.action));
     garden.speed=5;
     C.advance(garden,12);
   }
 }
 assert.equal(garden.mission,C.MISSIONS.length,biome+' can complete the journey with the suggested actions');
 assert.equal(C.gardenStep(garden).action,'plans');
 const plans=C.gardenPlans(garden);
 assert.equal(plans.length,3);
 for(const plan of plans){
   garden.stats.plan=plan.index;
   assert.equal(C.validate(structuredClone(garden)).stats.plan,plan.index);
   for(const type of C.gardenPlans(garden)[plan.index].left){
     const step=C.gardenStep(garden);
     assert.equal(step.type,type);
     const site=C.plantingSites(garden,type)[0];
     assert(site,biome+' should have room for '+plan.title);
     assert(C.place(garden,type,site.e.x,site.e.z,{rotation:0}).ok);
   }
   const done=C.gardenStep(garden);
   assert.equal(done.action,'plans');
   assert.equal(done.plan.count,plan.recipe.length);
 }
 garden.stats.plan=7;
 assert.equal(C.validate(structuredClone(garden)).stats.plan,undefined);
}
// On an unsaturated slope, the total volume change must equal evaporation.
// The central disk and the outside half-ring have different areas.
{
 const s=flat();
 s.weather='clear';s.heights[0]=1.3;s.heights[1100]=1.9;
 s.soil[12]=.74;
 const weighted=fn=>s.heights.reduce((n,h,i)=>{
   const r=Math.ceil(i/C.GRID_SEGMENTS);
   return n+fn(i,h)*(i===0?C.GRID_SEGMENTS/8:r===C.GRID_RINGS?r*.5-.125:r);
 },0);
 const before=weighted(i=>s.soil[i]);
 // Independent expected loss at the middle of this 0.3-hour interval.
 const mid={...s,clock:s.clock+.15};
 const drying=(.025+.115*s.sun*Math.sin((mid.clock-6)*Math.PI/12))*(.85+.35*C.weatherAt(mid).wind)*C.season(mid).evap;
 const loss=weighted((i,h)=>drying*(.7+h*.16)*.0125);
 C.advance(s,2);
 const after=weighted(i=>s.soil[i]);
 assert(Math.abs(before-loss-after)<1e-7,'runoff cannot create water');
 assert(s.soil[1100]<s.soil[1200],'uphill cell loses runoff');
}
function flat(){const s=C.generate('garden-regressions','woodland','journey');s.entities=[];s.nextId=1;s.heights.fill(.6);s.soil.fill(.6);s.water=s.baseWater=-.6;s.wildGrowth=false;return s;}
{
 const s=flat(),tree=C.place(s,'tree',0,0).entity;
 tree.growth=1;
 const ground=C.localConditions(0,0,s),crown=C.plantConditions(s).get(tree.id);
 assert.equal(crown.moisture,ground.moisture);
 assert(crown.light>ground.light,'a tree shades its roots and the ground beneath it, not its own crown');
 assert.deepEqual(crown,C.localConditions(0,0,s,tree));
 s.entities=[];
 assert.equal(C.localConditions(0,0,s).shade,0,'the spatial lookup must expire before an edit');
}
// The start of a weather front should not abruptly change light or rain.
for(let day=1;day<=10;day++){
 const s=flat();s.day=day-1;s.clock=23.99999;
 const before=C.weatherAt(s);s.day++;s.clock=0;
 const after=C.weatherAt(s);
 for(const key of ['rain','light','wind','windX','windZ'])assert(Math.abs(after[key]-before[key])<.0001);
 s.weather='rain';assert.equal(C.weatherAt(s).rain,1);
 s.weather='clear';assert.equal(C.weatherAt(s).rain,0);
}
{
 const noon=flat();noon.clock=12;noon.weather='clear';
 const night=structuredClone(noon);night.clock=0;
 const planted=structuredClone(noon);
 C.place(planted,'flower',0,0);
 for(const s of [noon,night,planted])C.advance(s,8);
 assert(planted.soil[0]<noon.soil[0]);
 assert.equal(planted.soil.at(-1),noon.soil.at(-1),'root water demand is local');
 assert(night.moisture>noon.moisture,'night soil loses less water');
 const rain=flat();rain.weather='rain';rain.clock=13;
 const small=structuredClone(rain);
 for(let i=0;i<8;i++)C.advance(small,1);
 C.advance(rain,8);
 assert(rain.soil.every((v,i)=>Math.abs(v-small.soil[i])<1e-10),'water transport is independent of tick grouping');
}
{
 const s=flat();s.mission=3;
 for(const type of ['tree','clover','flower','fern','moss']){
   const e=C.previewEntity(s,type,0,0);e.id=s.nextId++;e.growth=1;e.harvest=1;
   e.origin=type==='tree'?'wild':'player';s.entities.push(e);
 }
 const step=C.gardenStep(s);
 assert.equal(step.limit,12);
 const batch=C.harvestBatch(s,null,step.limit);
 assert.equal(batch.length,3);assert(batch.every(e=>e.origin==='player'));
 assert.equal(C.harvest(s,null,step.limit).seeds,13);
 assert.equal(s.entities.filter(C.isReady).length,2);
 assert.equal(C.harvest(s).seeds,11,'full harvest remains available');
}
// An empty, paused garden with no mature plants can always resume building.
const empty=flat();empty.seeds=0;empty.paused=true;const original=JSON.stringify(empty);assert(C.refillSeeds(empty).ok);assert.equal(empty.seeds,12);const expected=JSON.parse(original);expected.seeds=12;assert.deepEqual(empty,expected,'a refill changes only the seed balance');assert(!C.refillSeeds(empty).ok,'repeat taps cannot stack packets');
for(const type of C.PLANTS){const s=JSON.parse(original);C.refillSeeds(s);assert(C.place(s,type,0,0).ok,'starter seeds cover '+type);}
for(const [balance,allowed]of [[0,true],[8,true],[9,false],[12,false],[9999,false]]){const s=flat();s.seeds=balance;assert.equal(C.refillSeeds(s).ok,allowed);assert.equal(s.seeds,allowed?12:balance);}
const free=flat();free.mode='sandbox';free.seeds=0;assert(!C.refillSeeds(free).ok);assert(C.place(free,'tree',0,0).ok);assert.equal(free.seeds,0);
// Planning uses clear dry roots and never changes existing specimens or IDs.
for(const vesselShape of Object.keys(C.VESSEL_SHAPES))for(const vesselSize of Object.keys(C.VESSEL_SIZES)){
 const s=flat();Object.assign(s,{vesselShape,vesselSize});C.place(s,'rock',0,0);const before=JSON.stringify(s),sites=C.fernSites(s);assert.equal(JSON.stringify(s),before);assert.deepEqual(C.fernSites(s),sites);assert.equal(sites.length,3,'every vessel has room in an empty garden');
 for(const site of sites){const r=C.place(s,'fern',site.x,site.z,{rotation:site.rotation,size:.85});assert(r.ok);assert.equal(r.entity.id,site.id);assert.equal(r.entity.variant,site.variant);assert(!C.localConditions(site.x,site.z,s).submerged);}
 assert.equal(s.entities[0].type,'rock');C.validate(JSON.parse(JSON.stringify(s)));
}
const flooded=flat();flooded.water=1.1;assert.equal(C.fernSites(flooded).length,0);assert.equal(C.fernSites(flat(),3,{accept:()=>false}).length,0,'mature renderer clearance can veto every site');
const full=flat();full.entities=Array.from({length:C.MAX_ENTITIES},(_,i)=>({...C.previewEntity(full,'rock',0,0),id:i+1}));full.nextId=C.MAX_ENTITIES+1;assert.equal(C.fernSites(full).length,0);
for(const biome of ['woodland','tropical'])for(const seed of ['240816','ferns','moist-soil']){const s=C.generate(seed,biome);assert(s.entities.filter(e=>e.type==='fern').length>=10,'new moist gardens have a fuller fern understory');assert.deepEqual(C.generate(seed,biome),s);C.validate(JSON.parse(JSON.stringify(s)));}
console.log('Passed: seed recovery from empty/paused gardens, bounded refills without rewards, unlimited Free build, deterministic additive fern patches, all vessel footprints, dry/solid/full-world checks, and fuller new gardens.');
