const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const APP=fs.existsSync(path.join(__dirname,'../dist/graphics.js'))?'../dist/':'../';
const sandbox={BABYLON:{NullEngine:class{}},document:{hidden:false},window:{},console};vm.runInNewContext(fs.readFileSync(require.resolve(APP+'graphics.js'),'utf8'),sandbox);const G=sandbox.window.VerdantGraphics;
let resolution=.65,changes=0;const world={state:{graphics:'auto'},baseHardwareScale:.65,engine:{getHardwareScalingLevel(){return resolution;},setHardwareScalingLevel(next){resolution=next;changes++;}}};
const map={width:1024,refreshRate:1,getSize(){return this;},resize(width){this.width=width;},resetRefreshCounter(){this.resets=(this.resets||0)+1;}};
world.shadow={getShadowMap:()=>map};
for(let i=0;i<500;i++)G.adapt(world,.05);assert(changes>0&&resolution>.65&&resolution<=1.35,'sustained low frame rate reduces pixel load within limits');const reduced=resolution;
assert.equal(map.refreshRate,3);assert.equal(map.width,512);assert.equal(map.resets,1);
assert(world.detailBudget<1&&world.detailBudget>=.65);
for(let i=0;i<1800;i++)G.adapt(world,1/90);assert(resolution<reduced&&resolution>=.65,'sustained headroom restores resolution, without exceeding the configured device cap');
assert.equal(map.refreshRate,1);assert.equal(map.width,1024);assert.equal(map.resets,2);assert(world.detailBudget>.65&&world.detailBudget<1,'detail recovers gradually');
for(let i=0;i<4500;i++)G.adapt(world,1/90);
assert.equal(world.detailBudget,1);
world.state.graphics='cinematic';const manual=resolution;for(let i=0;i<500;i++)G.adapt(world,.05);assert.equal(resolution,manual,'automatic tuning must respect manual Cinematic mode');world.state.graphics='performance';G.adapt(world,.05);assert.equal(resolution,manual);
world.state.graphics='auto';sandbox.document.hidden=true;const performance=JSON.stringify(world.performanceState);G.adapt(world,.05);assert.equal(JSON.stringify(world.performanceState),performance,'background tabs must not downgrade graphics');sandbox.document.hidden=false;G.adapt(world,8);assert.equal(JSON.stringify(world.performanceState),performance,'resume spikes must not downgrade graphics');assert.equal(world.state.graphics,'auto','adaptation must not overwrite the saved quality setting');
console.log('Passed: bounded automatic render scaling, gradual quality recovery, manual graphics preservation, background/resume behavior, and saved setting preservation.');


// Separate public handles, bounded retries, and adversarial callback order.
(async()=>{
  const timers=[],removed=[],loads=[];
  sandbox.queueMicrotask=queueMicrotask;
  sandbox.setTimeout=(fn,ms)=>{timers.push({fn,ms});return timers.length;};
  sandbox.clearTimeout=id=>{if(id)timers[id-1].cancelled=true;};
  let synchronousFailure=false,shared=null;
  Object.assign(sandbox.BABYLON,{
    Color3:{White:()=>({}),FromHexString:hex=>hex},PBRMaterial:class{},
    Texture:class{
      constructor(url,scene,mips,flip,sampling,onLoad,onError){
        Object.assign(this,{url,onLoad,onError,internal:shared&&url.endsWith('.ktx2')?shared:{url,_references:1}});
        loads.push(this);
        if(synchronousFailure&&url.endsWith('.ktx2'))onError();
      }
      getInternalTexture(){return this.internal;}
      isReady(){return !!this.ready;}
      dispose(){this.disposed=true;this.internal._references--;}
    },
    RawTexture:{CreateRGBATexture:(data)=>({data,ready:true,getInternalTexture:()=>({}),isReady:()=>true})}
  });
  const scene=()=>({getEngine:()=>({getCaps:()=>({etc2:true})}),removePendingData:data=>removed.push(data),onDisposeObservable:{addOnce(fn){this.fn=fn;}}});
  const tick=()=>new Promise(resolve=>queueMicrotask(resolve));
  const sc=scene(),material=G.scannedMaterial(sc,'soil','soil'),old=material.albedoTexture,normal=material.bumpTexture,arm=material.metallicTexture;
  assert.equal(timers.length,3);assert(timers.every(t=>t.ms===7000));
  const other=G.scannedMaterial(sc,'other soil','soil');assert.equal(other.albedoTexture,old);
  timers[0].fn();await tick();
  const jpeg=material.albedoTexture;assert.notEqual(jpeg,old);assert.equal(jpeg.url,'assets/textures/soil_diff.jpg');assert.equal(other.albedoTexture,jpeg);assert(old.disposed);assert.deepEqual(removed,[old.internal]);
  old.onLoad();old.onError();await tick();assert.equal(material.albedoTexture,jpeg);
  timers[3].fn();await tick();assert(material.albedoTexture.ready);assert.equal(other.albedoTexture,material.albedoTexture);assert(jpeg.disposed);
  normal.onError();await tick();assert.deepEqual(Array.from(material.bumpTexture.data),[128,128,255,255]);assert.equal(material.bumpTexture.level,.65);
  timers[2].fn();await tick();assert.deepEqual(Array.from(material.metallicTexture.data),[255,235,0,255]);assert(arm.disposed);
  const sc2=scene();synchronousFailure=true;const failed=G.scannedMaterial(sc2,'rock','rock');await tick();assert.match(failed.albedoTexture.url,/\.jpg$/);failed.albedoTexture.onError();await tick();assert(failed.albedoTexture.ready);synchronousFailure=false;
  const n=timers.length,fast=G.scannedMaterial(scene(),'bark','bark').albedoTexture;fast.ready=true;fast.onLoad();await tick();assert(timers[n].cancelled);timers[n].fn();await tick();assert(!fast.disposed);
  shared={url:'shared',_references:2};const sc3=scene(),m=G.scannedMaterial(sc3,'shared','shared');m.albedoTexture.onError();await tick();assert(!removed.includes(shared),'must not release another active owner');shared=null;
  const sc4=scene(),start=timers.length,m4=G.scannedMaterial(sc4,'disposed','disposed');sc4.isDisposed=true;for(const t of timers.slice(start))t.fn();await tick();assert.match(m4.albedoTexture.url,/\.ktx2$/);
  const basic={...sandbox,window:{location:{search:'?graphics=basic'}},URLSearchParams};vm.runInNewContext(fs.readFileSync(require.resolve(APP+'graphics.js'),'utf8'),basic);
  const L=basic.window.VerdantGraphics,count=loads.length;assert.equal(L.effectiveQuality('cinematic'),'performance');assert.equal(L.terrainMaterial(scene(),'woodland').albedoTexture,undefined);assert.equal(loads.length,count);
  const before=resolution;for(let i=0;i<500;i++)L.adapt(world,.05);assert.equal(resolution,before);
  console.log('Passed: separate texture handles, compressed and JPEG stalls, neutral normal/ARM fallback, late and synchronous callbacks, shared ownership, successful loads and basic graphics.');
})().catch(e=>{console.error(e);process.exitCode=1;});
