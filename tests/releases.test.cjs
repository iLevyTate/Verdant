const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),root=path.join(__dirname,'..'),base='https://example.test/Verdant/',legacyPrefix='verdant:/Verdant/:',prefix='verdant-static:/Verdant/:',source=fs.readFileSync(path.join(root,'sw.js'),'utf8'),current=source.match(/const CACHE=PREFIX\+'([^']+)'/)[1],old='release-1111111111111111',next='release-2222222222222222',stores=new Map(),clients=[];
let overrides=new Map(),tamper=null,offline=false;const key=r=>typeof r==='string'?new URL(r,base).href:r.url||r.href,bytes=r=>{const name=new URL(key(r)).pathname.slice('/Verdant/'.length);return overrides.get(name)??fs.readFileSync(path.join(root,name));};
const caches={async open(name){if(!stores.has(name))stores.set(name,new Map());const data=stores.get(name);return{async match(req,{ignoreSearch=false}={}){const found=[...data].find(([url])=>ignoreSearch?url.split('?')[0]===key(req).split('?')[0]:url===key(req));return found?.[1].clone();},async addAll(rows){if(offline)throw Error('offline');for(const req of rows)data.set(key(req),new Response(new URL(key(req)).pathname.endsWith(tamper||'___')?'wrong bytes':bytes(req)));},async put(req,r){data.set(key(req),r.clone());}};},async keys(){return[...stores.keys()];},async delete(name){return stores.delete(name);}};
function worker(code=source){const events={},context=vm.createContext({URL,Request,Response,Set,crypto:crypto.webcrypto,caches,fetch:async req=>{if(offline)throw Error('offline');return new Response(bytes(req));},self:{location:{href:base+'sw.js'},addEventListener:(name,fn)=>events[name]=fn,clients:{async matchAll(){return clients;},async claim(){}},skipWaiting(){}}});vm.runInContext(code,context);return{async run(name,event={}){let task;events[name]({...event,waitUntil:p=>task=p});await task;},async hello(client,release){let answer;await this.run('message',{source:client,data:{type:'CLIENT_HELLO',protocol:4,release},ports:[{postMessage:r=>answer=r}]});return answer;},async verify(client,repair=true){
  let answer;
  await this.run('message',{source:client,data:{type:'CHECK_OFFLINE',release:current,repair},ports:[{postMessage:r=>answer=r}]});
  return answer;
 },async fetch(client,file){let response;events.fetch({clientId:client.id,request:new Request(base+file),respondWith:p=>response=p});return await response;}};}
const client=id=>({id,url:base,postMessage(){}}),release=(code,name)=>code.replace(/const CACHE=PREFIX\+'[^']+'/,'const CACHE=PREFIX+\''+name+'\'');
(async()=>{const original=fs.readFileSync(path.join(root,'core.js')),legacy=Buffer.concat([Buffer.from('/* previous release */\n'),original]),sha=b=>crypto.createHash('sha256').update(b).digest('hex');overrides.set('core.js',legacy);const previous=worker(release(source,old).replace(sha(original),sha(legacy)).replace('verdant-static:','verdant:'));await previous.run('install');const first=client('first');clients.push(first);assert((await previous.hello(first,old)).canEdit);overrides.clear();const second=client('second');clients.push(second);const active=worker();await active.run('install');
 // The deployed worker sweeps every unrecognised cache under its old
 // prefix on a heartbeat, even before the user accepts a waiting update.
 for(const name of await caches.keys())if(name.startsWith(legacyPrefix)&&name!==legacyPrefix+old)await caches.delete(name);
 assert(stores.has(prefix+current));
 stores.set('verdant:/Other/:keep',new Map());await active.run('activate');assert(stores.has(legacyPrefix+old));assert((await active.hello(second,current)).canEdit);offline=true;assert((await(await active.fetch(first,'core.js?v=old')).text()).startsWith('/* previous release */'));assert(!(await(await active.fetch(second,'core.js')).text()).startsWith('/* previous release */'));const restarted=worker();assert((await(await restarted.fetch(first,'core.js')).text()).startsWith('/* previous release */'));const legacyTab=client('legacy');clients.push(legacyTab);assert.equal((await restarted.hello(second,current)).canEdit,false);clients.pop();assert((await restarted.hello(second,current)).canEdit);stores.get(legacyPrefix+old).delete(base+'core.js?v=3');offline=false;assert.equal((await restarted.fetch(first,'core.js')).status,503);tamper='core.js';const candidate=worker(release(source,next));await assert.rejects(candidate.run('install'),/mismatched release/);assert(!stores.has(prefix+next));assert(stores.has(prefix+current));tamper=null;offline=true;await assert.rejects(candidate.run('install'),/offline/);assert(!stores.has(prefix+next));offline=false;clients.splice(clients.indexOf(first),1);assert((await restarted.hello(second,current)).canEdit);assert(!stores.has(legacyPrefix+old));assert(stores.has('verdant:/Other/:keep'));stores.get(prefix+current).delete(base+'assets/icon-192.png');assert.equal((await restarted.hello(second,current)).offlineReady,false);
// A waiting release survives both normal heartbeats and worker restarts.
 const waiting=worker(release(source,next));
 await waiting.run('install');
 await restarted.hello(second,current);
 await worker().hello(second,current);
 assert(stores.has(prefix+next));
 const cache=stores.get(prefix+current),icon=base+'assets/icon-192.png';
 const total=Object.keys(JSON.parse(source.match(/const HASHES=(\{[^;]*\});/)[1])).length;
 offline=true;
 const partial=await restarted.verify(second,false);
 assert.equal(partial.verified,total-1);
 assert.equal(partial.offlineReady,false);
 assert((await restarted.hello(second,current)).canEdit);
 assert(!cache.has(icon));
 offline=false;
 overrides.set('assets/icon-192.png',Buffer.from('wrong release'));
 assert.equal((await restarted.verify(second)).offlineReady,false);
 assert(!cache.has(icon),'never pin bytes from a different version');
 overrides.clear();
 cache.set(base+'game.js?v=3',new Response('corrupt script'));
 const repaired=await restarted.verify(second);
 assert.equal(repaired.verified,total);
 assert(repaired.offlineReady);
 offline=true;
 const cold=worker();
 assert((await cold.verify(second,false)).offlineReady);
 for(const file of Object.keys(JSON.parse(source.match(/const HASHES=(\{[^;]*\});/)[1]))){
   const response=await cold.fetch(second,file);
   assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(bytes(base+file)),file+' after offline restart');
 }
 console.log('Passed: waiting update isolation, legacy tabs, release pinning, scoped cleanup, rollback, offline repair and cold launch with every static asset.');})().catch(e=>{console.error(e);process.exitCode=1;});
