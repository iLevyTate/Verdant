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

// Simulate a decoder that never calls either callback, an explicit failure,
// and a fast success. Only the abandoned internal texture may be unblocked.
{
  const timers=[],removed=[];
  sandbox.setTimeout=(fn,ms)=>{timers.push({fn,ms});return timers.length;};
  sandbox.clearTimeout=id=>{if(id)timers[id-1].cancelled=true;};
  Object.assign(sandbox.BABYLON,{
    Color3:{White:()=>({}),FromHexString:hex=>hex},PBRMaterial:class{},
    Texture:class{
      constructor(url,scene,mips,flip,sampling,onLoad,onError){
        Object.assign(this,{url,onLoad,onError,internal:{url},updates:0});
      }
      getInternalTexture(){return this.internal;}
      isReady(){return !!this.ready;}
      updateURL(url){this.url=url;this.internal={url};this.updates++;}
    }
  });
  const scene={getEngine:()=>({getCaps:()=>({etc2:true})}),removePendingData:data=>removed.push(data)};
  const texture=asset=>G.scannedMaterial(scene,asset,asset).albedoTexture;
  const slow=texture('soil'),previous=slow.getInternalTexture();
  assert.equal(timers.length,1);
  assert.equal(timers[0].ms,7000);
  timers[0].fn();
  assert.equal(slow.url,'assets/textures/soil_diff.jpg');
  assert.deepEqual(removed,[previous]);
  slow.onError();
  assert.equal(slow.updates,1);
  const failed=texture('rock');
  failed.onError();
  assert(timers[1].cancelled);
  assert.equal(failed.updates,1);
  const fast=texture('bark');
  fast.ready=true;
  fast.onLoad();
  assert(timers[2].cancelled);
  assert.equal(fast.updates,0);
  const basic={...sandbox,window:{location:{search:'?graphics=basic'}},URLSearchParams};
  vm.runInNewContext(fs.readFileSync(require.resolve(APP+'graphics.js'),'utf8'),basic);
  const material=basic.window.VerdantGraphics.terrainMaterial(scene,'woodland');
  assert.equal(material.albedoTexture,undefined);
  assert.equal(timers.length,3);
  console.log('Passed: stalled compressed textures, JPEG fallback, normal decode and basic graphics.');
}
