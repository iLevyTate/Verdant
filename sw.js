/* Static, scope-relative offline shell. No account or API responses are cached. */
'use strict';
const BASE=new URL('./',self.location.href);
// Older workers delete every unknown cache with their prefix, even during installation.
const LEGACY='verdant:'+BASE.pathname+':';
const PREFIX='verdant-static:'+BASE.pathname+':';
const CACHE=PREFIX+'release-db152e2361d47d03';
const HASHES={"index.html":"82be22fa5b4a28a3beb4ed022814e28d2a59e6f4eb26123137c567a7dd920abe","recovery.html":"5d771d3cb89835caa48ccf63f281de07b5dc1efe607ae49230f95716d2532e1e","style.css?v=3":"2a876e3c0cc9a8ee94d0fe3e1f5196d07cb2f518c3b0e9f80ca12a8e8a267563","enhancements.css?v=3":"04e4aaff72a08f42980aa69d1a66f089f1b5c9e2861bb61e3abce2b1c0f9feee","mobile.css?v=3":"c9a313503312bf304fc27f5e7e278c3e78d28f4b4ed84f3958b79d2d1b1f1a33","desktop.css?v=3":"c7388673904154ed720d9ddb14f01c917828fa6afd3556dac86f45bca432cb14","workspace.css?v=4":"80a4c1f932b571935661695d4f961da0d60a9ca7c60e6569aef09923bc022102","phone.css?v=1":"c4db61bd6ad1db853ceccded46525a9e7ed8a0ded6ffc70f233befadc723adfd","journal.css?v=1":"b4847bc438a94535493d10a4b870d13634c513008e8571676ddd4d90953478c3","core.js?v=3":"cfaf93a6a8f2aebe7665ab997742a66a666c5e25bfbb1ccc466d890f514b1deb","saves.js?v=3":"55cf61bfc35c086ffc9c57764aa25b554389a1a8df387e0bd38ac1079ee9374c","workspace.js?v=4":"9ca2326734d76f2ed081ce0522b156ad829db2d2f95b1f50d17b2c867a3dfe00","graphics.js?v=3":"ca256cadaff29097a6de3986d07809220751402a67daf3c6f464d9cca1fd5ee8","dynamics.js?v=4":"132dd83a509712f76fcc9ad00ac151800a2f0604e3e1ce66b61dd56977ac4fb2","botany.js?v=3":"4246989a72bad356308705f3a85396518e6f2d4702cc20166ff28c27a1acaa91","wilds.js?v=1":"cf103e62d83cb51bd599cf0483cf2544a5ef0884b96f6c3f17bce2f69861b9f0","memories.js?v=1":"c21ca69df96ccd6c9a25816c9a95bd51a82bc785ed0e500fedad6625a9fb6bbd","world.js?v=3":"e09b36e608f47039aa1c12b7abc36d790bb5935466ffe98cdb5277b561357aeb","game.js?v=3":"e2f41bf1cb70e7bb485800ee2cf94266fdb0c80c48ffb46ea9b1b3091cf3d052","pwa.js?v=3":"d406af6f2656298734945e21a16be1474f71415f925120b8a99925cf242b23bc","vendor/babylon.js":"d252dd1d16e568d1194273179c227341c602e5be3536eb84e118b160d72883a0","manifest.webmanifest":"5413d07fc740663ace35f5f98d15051f2867c19ee41fd23dd5ef2b339e5d62e6","assets/studio.env":"ca3e30921265d084d46c62c5220217d99296c0c3eacaeb40ca15f7534dfdd8bc","assets/textures/forest_ground_04_diff.jpg":"e5e3dbfb72bfaec0fa028144c60169ec6c05c6c73be5298a8673ceb3b4a8b46a","assets/textures/forest_ground_04_nor_gl.jpg":"9012df5507b7cc84dab4b2fcc02ca840e213a9003f1f8bc4d4c888d970284d22","assets/textures/forest_ground_04_arm.jpg":"0dde633d115c6548ce7ad283574630dcefa2ab65a51c06307f91a56c91144b41","assets/textures/bark_brown_01_diff.jpg":"b9b6ddec2249cba1a541f0f42da577119c8e17576990371dd643d207000583aa","assets/textures/bark_brown_01_nor_gl.jpg":"32e1aa34827e9f93b8522ba572a8b1fd929411b27118f1edc9cc534ae4064a42","assets/textures/bark_brown_01_arm.jpg":"c275d2fce7e8822df143133435fd32f0029dbddcb3a9cf20985e6a5fc395ff0c","assets/textures/rock_01_diff.jpg":"1b735a5610df84f8397435b7418e6fcba82971226755bafdb85e917ecd1d1ddc","assets/textures/rock_01_nor_gl.jpg":"19f6c8e74e9e8591d0e1fa3aa9a79864e4e6bea0644c0ca9439c474dab7aaa55","assets/textures/rock_01_arm.jpg":"654c1ce35149e7677225669db2ecdbe351626a28a658f4793dbe747f93cbbe0a","assets/textures/sand_01_diff.jpg":"b074656664ea1e43e11bc0bd28f94e0e9212b57065c43bc8de2905dc62540fa6","assets/textures/sand_01_nor_gl.jpg":"345de11f8f5a2c0aa996a96b738c621d69d0de00b34d07f8fdb3a72db47bacbd","assets/textures/sand_01_arm.jpg":"191bd0c508f3a0266890d794f8c01938023fdca255de4b53391f27cbfe4ce36d","assets/verdant-logo.png":"4fe2b067c1c58d8bdb5bebcf86d390a1ff2c6bbdb23b27731c3909d1820e0598","assets/icon.svg":"4e20d7063ec7de98d60bca39d23efb968052e4366c3ccc5c93e97e0364e2e122","assets/icon-192.png":"829abacd1b0a144dd7072e51b2860b72c19cc9f37ea70083af0dff85642906a8","assets/icon-512.png":"6e14e0f5f94cecce3ff21771f1d3fdfc85e6e4ddba0de1a20af4515bbbe055d6","assets/icon-maskable-512.png":"d29ec0b6f0180df1a786b0904fc89aaa3ff7f0d52721fc79a9537c4f512a7cfd","assets/apple-touch-icon.png":"b170fc389ece3eb615431829b6a3e1d0a95ce3a5897a79b33efebb6bb34ad824","vendor/ktx2/decoder.js":"fa1761eabd4bbae08764c81238b6273ecfa67643d704ffff49be7f06d2f8a22e","vendor/ktx2/msc_basis_transcoder.js":"b8906bae7e55606aba070642eb3bce790a2b5aea774874e120e9fd41f7c7d60b","vendor/ktx2/msc_basis_transcoder.wasm":"29becbf0eef2ce9f6d72109ad217704ec3799c432da0c26e3893b793ecab6bdc","assets/textures/sand_01_diff.ktx2":"c0b1194a5b4fad26d02b63b350132d216b95ed29535b32bd8432df65bd4b7ff6","assets/textures/forest_ground_04_diff.ktx2":"17104e0247cbf9baa7f281343fa3535e694d690ab1ebbde426951746453944d9","assets/textures/rock_01_diff.ktx2":"709cd57db67184910d970afcfdcae9a5f369a54b6793acff431dfde1658e5237","assets/textures/bark_brown_01_diff.ktx2":"d8328f438125af2c33de8676df5d94aaec8d62ad8aeeb04991907d00e533b8a1"};
const FILES=['index.html','recovery.html','style.css?v=3','enhancements.css?v=3','mobile.css?v=3','desktop.css?v=3','workspace.css?v=4','phone.css?v=1','journal.css?v=1','core.js?v=3','saves.js?v=3','workspace.js?v=4','graphics.js?v=3','dynamics.js?v=4','botany.js?v=3','wilds.js?v=1','memories.js?v=1','world.js?v=3','game.js?v=3','pwa.js?v=3','vendor/babylon.js','manifest.webmanifest','assets/studio.env','assets/textures/forest_ground_04_diff.jpg','assets/textures/forest_ground_04_nor_gl.jpg','assets/textures/forest_ground_04_arm.jpg','assets/textures/bark_brown_01_diff.jpg','assets/textures/bark_brown_01_nor_gl.jpg','assets/textures/bark_brown_01_arm.jpg','assets/textures/rock_01_diff.jpg','assets/textures/rock_01_nor_gl.jpg','assets/textures/rock_01_arm.jpg','assets/textures/sand_01_diff.jpg','assets/textures/sand_01_nor_gl.jpg','assets/textures/sand_01_arm.jpg','assets/verdant-logo.png','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/icon-maskable-512.png','assets/apple-touch-icon.png','vendor/ktx2/decoder.js','vendor/ktx2/msc_basis_transcoder.js','vendor/ktx2/msc_basis_transcoder.wasm','assets/textures/sand_01_diff.ktx2','assets/textures/forest_ground_04_diff.ktx2','assets/textures/rock_01_diff.ktx2','assets/textures/bark_brown_01_diff.ktx2'];
const PATHS=new Set(FILES.map(file=>new URL(file,BASE).pathname));
const MANIFEST=new URL('__verdant_release__',BASE).href;
const CLIENTS=new URL('__verdant_clients__',BASE).href;
const PREVIOUS=new URL('__verdant_previous__',BASE).href;
const RELEASE=CACHE.slice(PREFIX.length);
const releases=new Map();
const isGame=url=>url.origin===BASE.origin&&(url.pathname===BASE.pathname||url.pathname===new URL('index.html',BASE).pathname);
const liveClients=async()=>self.clients.matchAll?(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>isGame(new URL(c.url))):[];
const ours=name=>name.startsWith(PREFIX)||name.startsWith(LEGACY);
const cacheName=(release,keys)=>keys.includes(PREFIX+release)?PREFIX+release:keys.includes(LEGACY+release)?LEGACY+release:null;
const metadata=value=>new Response(JSON.stringify(value));
const staticRequest=file=>new Request(new URL(file,BASE),{cache:'reload'});
let restored,checking;

async function restoreClients(){
  if(!restored)restored=(async()=>{
    // Prefer the most recent routing table on a worker restart.
    const keys=(await caches.keys()).filter(ours);
    for(const name of [CACHE,...keys.filter(k=>k!==CACHE).reverse()]){
      const row=await(await caches.open(name)).match(CLIENTS);
      if(!row)continue;
      try{
        for(const [id,release] of await row.json()){
          if(typeof id==='string'&&/^release-[a-f0-9]{16}$/.test(release)&&!releases.has(id))releases.set(id,release);
        }
      }catch{/* An open tab will identify its release again. */}
    }
  })();
  return restored;
}
async function remember(){
  try{
    await(await caches.open(CACHE)).put(CLIENTS,metadata([...releases]));
    return true;
  }catch{
    // A storage limit must not block navigation to already cached files.
    // Keep older releases until their routing table can be saved safely.
    return false;
  }
}
async function clean(clients){
  const ids=new Set(clients.map(c=>c.id));
  for(const id of releases.keys())if(!ids.has(id))releases.delete(id);
  if(!await remember())return;
  if(clients.some(c=>!releases.has(c.id)))return;
  // Only releases that predate this activation are eligible for collection.
  // A heartbeat in an older tab must never collect a waiting update.
  const cache=await caches.open(CACHE),row=await cache.match(PREVIOUS);
  if(!row)return;
  const keep=new Set([CACHE]);
  for(const release of releases.values()){
    keep.add(PREFIX+release);
    keep.add(LEGACY+release);
  }
  const retired=await row.json(),pending=[];
  for(const name of retired){
    if(!ours(name)||name===CACHE)continue;
    if(keep.has(name))pending.push(name);
    else await caches.delete(name);
  }
  if(pending.length!==retired.length)await cache.put(PREVIOUS,metadata(pending));
}
async function digest(response){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
}
async function valid(response,hash){
  return !!response?.ok&&await digest(response)===hash;
}
async function download(cache,file,hash){
  const response=await fetch(staticRequest(file));
  if(!await valid(response.clone(),hash))throw Error('Incomplete or mismatched release: '+file);
  await cache.put(new URL(file,BASE),response.clone());
  return response;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
    await cache.addAll(FILES.map(staticRequest));
    for(const file of FILES){
      if(!await valid(await cache.match(new URL(file,BASE)),HASHES[file]))throw Error('Incomplete or mismatched release: '+file);
    }
    await cache.put(MANIFEST,metadata({files:FILES,hashes:HASHES}));
  }catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const older=(await caches.keys()).filter(name=>ours(name)&&name!==CACHE);
  if(older.length)await(await caches.open(CACHE)).put(PREVIOUS,metadata(older));
  await restoreClients();
  await clean(await liveClients());
  await self.clients.claim();
})()));

// Hash the stored bytes on startup or an explicit retry, separately from
// the editing handshake. An absent icon must never prevent a garden save.
async function verifyOffline(repair){
  const cache=await caches.open(CACHE);
  let verified=0;
  for(const file of FILES){
    const url=new URL(file,BASE);
    try{
      if(!await valid(await cache.match(url),HASHES[file])){
        if(!repair)continue;
        await download(cache,file,HASHES[file]);
        if(!await valid(await cache.match(url),HASHES[file]))continue;
      }
      verified++;
    }catch{/* Keep the rest of the cache usable and retry on reconnect. */}
  }
  if(verified===FILES.length&&!await cache.match(MANIFEST)){
    await cache.put(MANIFEST,metadata({files:FILES,hashes:HASHES}));
  }
  return {verified,total:FILES.length,offlineReady:verified===FILES.length,release:RELEASE};
}
async function offlineCheck(event){
  const port=event.ports?.[0];
  if(!port||!event.source||!isGame(new URL(event.source.url)))return;
  if(event.data.release!==RELEASE){port.postMessage({release:RELEASE,offlineReady:false});return;}
  checking??=verifyOffline(event.data.repair===true).finally(()=>{checking=null;});
  try{port.postMessage(await checking);}
  catch{port.postMessage({release:RELEASE,offlineReady:false,total:FILES.length});}
}

async function hello(event){
  await restoreClients();
  const {source,data}=event;
  if(source&&isGame(new URL(source.url))&&data.protocol===4&&/^release-[a-f0-9]{16}$/.test(data.release)&&cacheName(data.release,await caches.keys())){
    releases.set(source.id,data.release);
  }
  const clients=await liveClients(),unknown=clients.filter(c=>!releases.has(c.id));
  for(const c of unknown)c.postMessage?.({type:'REQUEST_CLIENT_RELEASE'});
  const answer={canEdit:!unknown.length,release:RELEASE};
  // Compatibility with tabs from before offline checks had their own message.
  if(!data.separateCheck){
    const cache=await caches.open(CACHE);
    const rows=await Promise.all(FILES.map(f=>cache.match(new URL(f,BASE))));
    answer.offlineReady=rows.every(Boolean);
  }
  event.ports?.[0]?.postMessage(answer);
  if(!unknown.length)for(const c of clients)c.postMessage?.({type:'RELEASE_STATUS',canEdit:true});
  await clean(clients);
}
self.addEventListener('message',event=>{
  if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();
  if(event.data?.type==='CLIENT_HELLO')event.waitUntil?.(hello(event));
  if(event.data?.type==='CHECK_OFFLINE')event.waitUntil(offlineCheck(event));
});

async function fromRelease(request,name){
  const cache=await caches.open(name);
  const cached=await cache.match(request,{ignoreSearch:true,ignoreVary:true});
  if(cached)return cached;
  const response=await cache.match(MANIFEST);
  const manifest=name===CACHE?{files:FILES,hashes:HASHES}:response?await response.json():null;
  const url=new URL(request.url||request),file=manifest?.files.find(f=>new URL(f,BASE).pathname===url.pathname);
  if(!file)return fetch(request);
  try{return await download(cache,file,manifest.hashes[file]);}
  catch{return new Response('This release is unavailable. Reconnect and check for updates.',{status:503});}
}
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==BASE.origin)return;
  if(request.mode==='navigate'&&isGame(url)){
    event.respondWith((async()=>{
      await restoreClients();
      if(event.resultingClientId){
        releases.set(event.resultingClientId,RELEASE);
        await remember();
      }
      return fromRelease(new Request(new URL('index.html',BASE)),CACHE);
    })());
  }else if(request.mode==='navigate'&&url.pathname===new URL('recovery.html',BASE).pathname){
    // A recovery navigation must use the active release, even from an older pinned tab.
    event.respondWith(fromRelease(request,CACHE));
  }else if(PATHS.has(url.pathname)||url.pathname.startsWith(new URL('assets/',BASE).pathname)||url.pathname.startsWith(new URL('vendor/',BASE).pathname)){
    event.respondWith((async()=>{
      await restoreClients();
      const release=releases.get(event.clientId);
      const name=release&&release!==RELEASE?cacheName(release,await caches.keys()):CACHE;
      if(!name)return new Response('Reopen Verdant to load the current release.',{status:503});
      return fromRelease(request,name);
    })());
  }
});
