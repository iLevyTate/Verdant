const assert=require('node:assert/strict');
const {Canvas}=require('@napi-rs/canvas');
const C=require('../core.js'),M=require('../memories.js'),S=require('../saves.js');
const clone=s=>JSON.parse(JSON.stringify(s));
for(const biome of Object.keys(C.BIOMES)){
  const s=C.generate('240816',biome);
  for(let i=0;i<3;i++){
    const type=C.gardenStep(s).type,{e}=C.plantingSites(s,type)[0];
    assert(C.place(s,type,e.x,e.z).ok);
  }
  const before=clone(s),hills=C.hillSites(s);
  assert(hills.length>0&&hills.length<=4);
  assert.deepEqual(C.hillSites(s),hills);
  assert.deepEqual(s,before);
  for(const {e,radius} of hills){
    assert(C.insideFootprint(e.x,e.z,s,radius));
    assert(e.y>s.water);
    for(const other of s.entities)assert(Math.hypot(e.x-other.x,e.z-other.z)>radius+C.rootRadius(other));
  }
  s.water=1;s.heights.fill(.4);
  assert.deepEqual(C.hillSites(s),[]);
}
function garden(){
  const s=C.generate('test','woodland','sandbox');
  s.entities=[];s.heights.fill(1);s.soil.fill(.55);
  Object.assign(s,{water:-.5,moisture:.55,day:3,clock:12,weather:'clear',sun:.83});
  return s;
}
{
  const s=C.generate('release-garden-tropical','tropical','journey');
  s.careUpdatedAt=1740000000000;
  s.weather='rain';s.wildGrowth=true;
  C.sculpt(s,0,0,'raise',1,.3);
  const original=clone(s),playing=clone(s);
  C.advance(playing,8);
  assert(playing.terrainRevision>original.terrainRevision,'rain still moves soil during active play');
  C.returnVisit(s,s.careUpdatedAt+8*86400000);
  assert.equal(s.terrainRevision,original.terrainRevision,'time away must preserve sculpted terrain');
  assert.deepEqual(s.heights,original.heights);
  assert.notDeepEqual(s.soil,original.soil,'soil still absorbs rain during a visit');
}
{
  const s=garden(),stamp=1740000000000;
  const flower=C.place(s,'flower',0,0).entity;
  s.careUpdatedAt=stamp;s.speed=20;s.wildGrowth=false;
  const original=clone(s);
  assert.equal(C.returnVisit(s,stamp-1),null);
  assert.equal(C.returnVisit(s,stamp+299999),null);
  assert.deepEqual(s,original);
  const visit=C.returnVisit(s,stamp+8640000000);
  assert.equal(visit.blooms,1);
  assert.match(M.welcomeText(visit,s),/wildflower/);
  assert(s.day*24+s.clock-84<=12.00001);
  assert(flower.growth>=.8&&s.seeds>=original.seeds);
  assert.equal(C.returnVisit(s,stamp+8640000000),null);
  assert.equal(s.speed,20);
  const slow=clone(original);slow.speed=1;
  C.returnVisit(slow,stamp+8640000000);
  assert(Math.abs(slow.entities[0].growth-flower.growth)<1e-6);
  const paused=clone(original);paused.paused=true;
  assert.equal(C.returnVisit(paused,stamp+8640000000),null);
  assert.deepEqual(paused,{...original,paused:true});
  const pet=clone(original);pet.careMode='pet';
  C.returnVisit(pet,stamp+8640000000);
  assert.deepEqual(pet.careState,original.careState);
  const dry=clone(original);dry.soil.fill(0);dry.careMode='pet';
  C.returnVisit(dry,stamp+8640000000);
  assert(dry.entities[0].health>=original.entities[0].health);
  const reread=C.validate(clone(s));
  assert.equal(reread.careUpdatedAt,s.careUpdatedAt);
  assert.equal(reread.entities[0].id,flower.id);
}
{
  const s=garden();
  const spring=C.atmosphere(s);s.day=15;
  assert(spring.bloom>.9&&C.atmosphere(s).bronze>.9);
  s.clock=6;s.moisture=.8;
  assert(C.atmosphere(s).dew>.35);
  s.weather='rain';assert.equal(C.atmosphere(s).dew,0);
  s.weather='clear';s.clock=12;
  for(const [i,type] of ['flower','flower','clover','moss'].entries()){
    const e=C.place(s,type,i-1,0).entity;e.growth=1;
  }
  const before=clone(s);
  const species=()=>new Set(C.visitorTargets(s).map(r=>r.species));
  assert.deepEqual(species(),new Set(['bee','butterfly','ladybug']));
  assert.deepEqual(s,before);
  s.clock=20;assert.deepEqual(species(),new Set(['firefly']));
  s.weather='rain';assert.equal(species().size,0);
  s.weather='clear';s.visitors=false;
  assert.equal(species().size,0);assert.equal(C.validate(clone(s)).visitors,false);
  const patch=garden(),sunny=C.plantingSites(patch,'flower')[0];
  patch.weather='rain';
  const rainy=C.plantingSites(patch,'flower')[0];
  assert(rainy.conditions.light<sunny.conditions.light);
  assert.deepEqual(rainy.e,sunny.e);
  assert.equal(rainy.fit,sunny.fit);
  assert.match(C.plantAdvice('flower',rainy.conditions),/Good light/);
  patch.sun=.25;
  assert.match(C.plantAdvice('flower',C.localConditions(0,0,patch)),/Sunlight in Care/);
  assert.match(C.plantAdvice('cactus',{light:.94,moisture:.85}),/drier/);
  assert.match(C.plantAdvice('flower',{light:.13,moisture:.52}),/brighter/);
}
for(const fungus of [true,false]){
  const s=garden();
  if(fungus){s.soil.fill(.82);s.moisture=.82;s.sun=.52;}
  const parent=C.place(s,fungus?'log':'clover',0,0).entity;
  s.spreadClock=.65;s.spreadSerial=2;
  const retry=clone(s),stopped=clone(s);stopped.wildGrowth=false;
  C.advance(stopped,.1);assert.equal(stopped.entities.length,1);
  const birth=C.advance(s,.1).find(e=>e.type==='birth');
  assert.equal(birth.entity.discovery,fungus?'Amber mushrooms':'Golden meadow flowers');
  assert.equal(birth.entity.paid,0);
  assert.equal(s.entities[0].id,parent.id);
  C.advance(retry,.1);assert.deepEqual(retry,s);
  assert.equal(C.validate(clone(s)).entities.at(-1).discovery,birth.entity.discovery);
}
{
  const ids=Array.from({length:38},(_,i)=>i+1);
  assert.deepEqual(M.expired(ids,ids.slice(24)),[25,26,1,2]);
  assert.deepEqual(M.expired(ids.slice(0,36),ids.slice(0,12)),[]);
  const s=garden(),copy=clone(s),memory=new Map();
  const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
  const saves=S.create(storage,C.validate);saves.load();assert(saves.save(s).ok);
  const first=saves.raw();
  C.place(s,'fern',0,0);assert(saves.save(s).ok);
  const second=saves.raw();
  const preview=saves.preview(S.BACKUP);
  M.drawPlan(new Canvas(460,230),preview);
  assert.equal(saves.raw(),second,'previews have no save side effects');
  assert.equal(preview.entities.length,0);
  assert(saves.restoreFromRaw(first).ok);
  assert.equal(saves.raw(),first);assert.equal(storage.getItem(S.RECOVERY),second);
  assert(saves.restoreSnapshot(S.RECOVERY).ok);
  assert.equal(saves.raw(),second);
  assert.equal(M.album(copy),M.album(s));
  copy.gardenId='slot-two';assert.notEqual(M.album(copy),M.album(s));
}
console.log('Passed: bounded return growth, resting care, seasonal change, visitors, volunteer germination, rotation, preview and recovery.');
