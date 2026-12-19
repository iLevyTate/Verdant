const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const APP=fs.existsSync(path.join(__dirname,'../dist/core.js'))?'../dist/':'../',C=require(APP+'core.js'),S=require(APP+'saves.js');
class Storage{constructor(){this.data=new Map();this.fail=null;}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){if(k===this.fail)throw Error('quota');this.data.set(k,v);}removeItem(){throw Error('save code must not delete data');}}
const clone=s=>JSON.parse(JSON.stringify(s)),store=new Storage(),world=C.generate('keep-my-existing-world','tropical','journey','pet');world.seeds=173;world.xp=215;world.mission=3;world.careState.food=.4;world.careUpdatedAt=Date.now();C.sculpt(world,-1,-1,'raise',1);const original=JSON.stringify(world);store.setItem(S.KEY,original);
let saves=S.create(store,C.validate),loaded=saves.load();assert.equal(loaded.status,'loaded');assert.equal(store.getItem(S.KEY),original,'loading must never rewrite existing data');assert.deepEqual(loaded.state.heights,world.heights);assert.deepEqual(loaded.state.entities,world.entities);
const updated=loaded.state;updated.entities[0].health=.91;assert(saves.save(updated,{checkpoint:true}).ok);const checkpoint=store.getItem(S.CHECKPOINT);assert.deepEqual(JSON.parse(checkpoint),updated);assert.equal(store.getItem(S.BACKUP),original);updated.seeds++;assert(saves.save(updated).ok);assert.equal(store.getItem(S.CHECKPOINT),checkpoint,'autosaves must keep the pre-update checkpoint');
const transition=new Storage();transition.setItem(S.KEY,original);const firstUpgrade=S.create(transition,C.validate),transitionState=firstUpgrade.load().state;transitionState.seeds++;assert(firstUpgrade.save(transitionState).ok);assert.equal(transition.getItem(S.CHECKPOINT),original,'the first autosave after installing preservation support must retain the prior world');transitionState.seeds++;assert(firstUpgrade.save(transitionState).ok);assert.equal(transition.getItem(S.CHECKPOINT),original);
const future=clone(updated);future.version=999;store.setItem(S.KEY,JSON.stringify(future));saves=S.create(store,C.validate);assert.equal(saves.load().status,'recovery');const futureRaw=store.getItem(S.KEY);assert(!saves.save(C.generate()).ok);assert.equal(store.getItem(S.KEY),futureRaw,'unsupported future saves must never be overwritten');assert(saves.checkpointOriginal().ok);assert.equal(store.getItem(S.CHECKPOINT),futureRaw,'a recovery update must preserve unsupported data byte for byte');assert.equal(store.getItem(S.KEY),futureRaw);assert(saves.restoreBackup().ok);assert.equal(store.getItem(S.RECOVERY),futureRaw,'manual recovery must preserve the original unreadable data');
store.setItem(S.KEY,'{"broken":');saves=S.create(store,C.validate);assert.equal(saves.load().status,'recovery');assert.equal(saves.raw(),'{"broken":');assert(!saves.save(world).ok);assert.equal(store.getItem(S.KEY),'{"broken":','corrupt saves must not trigger automatic fresh-world writes');
const denied=S.create(()=>{throw Error('storage disabled');},C.validate);assert.equal(denied.load().status,'recovery');assert(!denied.save(world).ok);
const quota=new Storage();quota.setItem(S.KEY,original);const q=S.create(quota,C.validate);q.load();quota.fail=S.KEY;assert(!q.save(updated).ok);assert.equal(quota.getItem(S.KEY),original,'quota failures must keep the existing primary');
// An update requested during recovery may not evict older restore points on quota errors.
const full=new Storage();full.setItem(S.KEY,original);const prior=JSON.stringify([{id:'prior',at:1,data:original}]);full.setItem(S.HISTORY,prior);const fullSave=S.create(full,C.validate);fullSave.load();const put=full.setItem.bind(full);full.setItem=(k,v)=>{if(k===S.CHECKPOINT)throw Object.assign(Error('quota'),{name:'QuotaExceededError'});put(k,v);};assert(!fullSave.checkpointOriginal().ok);assert.equal(full.getItem(S.HISTORY),prior);assert.equal(full.getItem(S.KEY),original);
const shared=new Storage();shared.setItem(S.KEY,original);const first=S.create(shared,C.validate),second=S.create(shared,C.validate);const a=first.load().state,b=second.load().state;a.seeds++;assert(first.save(a).ok);const winner=shared.getItem(S.KEY);b.seeds+=20;assert.equal(second.save(b).code,'conflict');assert.equal(shared.getItem(S.KEY),winner,'a stale tab must not overwrite another tab');
const missing=new Storage();missing.setItem(S.CHECKPOINT,original);const recover=S.create(missing,C.validate);assert.equal(recover.load().status,'recovery');assert(recover.restoreBackup().ok);
const legacy=clone(world);legacy.version=1;delete legacy.soil;const oldStore=new Storage();oldStore.setItem(S.KEY,JSON.stringify(legacy));const old=S.create(oldStore,C.validate),migrated=old.load().state;assert.deepEqual(migrated.entities,world.entities);assert.deepEqual(migrated.heights,world.heights);assert(old.save(migrated,{checkpoint:true}).ok);assert.equal(oldStore.getItem(S.BACKUP),JSON.stringify(legacy),'migration keeps the exact previous bytes');
const imported=new Storage();imported.setItem(S.KEY,'broken original');const recovery=S.create(imported,C.validate);recovery.load();assert(!recovery.restoreFromRaw('bad file').ok);assert.equal(imported.getItem(S.KEY),'broken original');assert(recovery.restoreFromRaw(original).ok);assert.equal(imported.getItem(S.RECOVERY),'broken original');assert.equal(imported.getItem(S.KEY),original);
// A write that does not throw still must be read back before reporting success.
class SilentStorage extends Storage{setItem(key,value){if(key!==this.ignore)super.setItem(key,value);}}
for(const ignored of [S.KEY,S.BACKUP,S.CHECKPOINT]){const silent=new SilentStorage();silent.setItem(S.KEY,original);const verified=S.create(silent,C.validate);verified.load();silent.ignore=ignored;assert(!verified.save(updated).ok,'unconfirmed '+ignored+' writes must fail');assert.equal(silent.getItem(S.KEY),original);silent.ignore=null;assert(verified.save(updated).ok,'a confirmed retry must succeed');}
const silentHistory=new SilentStorage();silentHistory.setItem(S.KEY,original);const historySaver=S.create(silentHistory,C.validate);historySaver.load();silentHistory.ignore=S.HISTORY;assert(!historySaver.createSnapshot(world).ok,'a silently discarded restore point must not report success');assert.equal(silentHistory.getItem(S.KEY),original);
// A power loss or an unreadable primary must not cost the last planting.
for(const broken of [null,'{bad']){
 const device=new SilentStorage(),garden=C.generate(),writer=S.create(device,C.validate);
 assert.equal(writer.load().status,'new');
 assert(writer.save(garden).ok);
 const site=C.plantingSites(garden,'moss')[0].e;
 assert(C.place(garden,'moss',site.x,site.z,{rotation:site.rotation}).ok);
 const committed=JSON.stringify(garden);
 assert(writer.save(garden).mirrorSaved);
 assert.equal(device.getItem(S.LATEST),committed);
 if(broken===null)device.data.delete(S.KEY);else device.setItem(S.KEY,broken);
 const reader=S.create(device,C.validate);
 assert.equal(reader.load().status,'recovery');
 assert.equal(device.getItem(S.KEY),broken,'never automatically overwrite the original');
 assert(reader.restoreBackup().ok);
 assert.equal(device.getItem(S.KEY),committed,'restore the last edit, not the revision before it');
 if(broken)assert.equal(device.getItem(S.RECOVERY),broken);
 const fresh=S.create(device,C.validate);
 const reloaded=fresh.load().state;
 assert.deepEqual(reloaded.entities,garden.entities);
 assert.equal(reloaded.seeds,garden.seeds);
 device.ignore=S.LATEST;
 reloaded.seeds++;
 const primary=fresh.save(reloaded);
 assert(primary.ok&&!primary.mirrorSaved,'backup failures are reported independently of a verified primary');
 assert.equal(device.getItem(S.KEY),JSON.stringify(reloaded));
}
console.log('Passed: stable existing save key, terrain/entities/progression/care preservation, update checkpoints, legacy migration, corrupted/future-save recovery, quota errors, backup-only recovery, and stale-tab conflict protection.');
