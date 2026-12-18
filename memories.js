/* An optional local photo roll. The main save never waits for a photo or
   shares a transaction with one. Each photo carries its own restore point. */
(function(root){
  'use strict';
  const C=typeof module!=='undefined'&&module.exports?require('./core.js'):TerrariumCore;
  const perGarden=12,total=36;
  const album=s=>JSON.stringify([s.biome,s.seed,s.gardenId||'']);
  function expired(all,own){
    return [...new Set([...own.slice(0,-perGarden),...all.slice(0,-total)])];
  }
  function openStore(){
    return new Promise((resolve,reject)=>{
      const request=root.indexedDB.open('verdant-memories',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('frames',{keyPath:'id',autoIncrement:true}).createIndex('album','album');
      request.onerror=request.onblocked=()=>reject(Error('No album storage'));
      request.onsuccess=()=>resolve(request.result);
    });
  }
  function store(){
    let database;
    async function transact(mode,operation){
      const db=await (database??=openStore());
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('frames',mode),frames=tx.objectStore('frames');
        tx.onerror=tx.onabort=()=>reject(Error('Photo storage failed'));
        const result=operation(frames);
        tx.oncomplete=()=>resolve(result.result);
      });
    }
    return {
      list:key=>transact('readonly',frames=>key?frames.index('album').getAll(key):frames.getAll()),
      add(row){
        return transact('readwrite',frames=>{
          const saved=frames.add(row);
          const own=frames.index('album').getAllKeys(row.album),all=frames.getAllKeys();
          all.onsuccess=()=>{for(const id of expired(all.result,own.result))frames.delete(id);};
          return saved;
        });
      }
    };
  }
  // Read the presented frame before the GPU discards its drawing buffer.
  // Rendering a second scene or permanently preserving the buffer costs far
  // more on phones than downsampling one frame at the end of a render.
  function photograph(canvas,world){
    return new Promise(resolve=>{
      const hook=world.scene.onAfterRenderObservable;
      if(!hook?.addOnce){resolve('');return;}
      const timeout=setTimeout(()=>{hook.remove(observer);resolve('');},3500);
      const observer=hook.addOnce(()=>{
        clearTimeout(timeout);
        try{
          const image=document.createElement('canvas'),ctx=image.getContext('2d');
          const w=canvas.width,h=canvas.height,v=world.camera.viewport;
          const left=v.x*w,top=(1-v.y-v.height)*h,width=v.width*w,height=v.height*h;
          const ratio=Math.min(600/width,420/height,1);
          image.width=Math.max(1,Math.round(width*ratio));image.height=Math.max(1,Math.round(height*ratio));
          // Inset the viewport by a few pixels to avoid the transparent
          // scissor edge that would otherwise encode as a black JPEG border.
          const inset=Math.min(3,width*.01,height*.01);
          ctx.drawImage(canvas,left+inset,top+inset,width-2*inset,height-2*inset,0,0,image.width,image.height);
          resolve(image.toDataURL('image/jpeg',.83));
        }catch{resolve('');}
      });
      world.renderDirty=true;
    });
  }
  // Older backups have no photograph. A top-down planting plan uses the
  // actual vessel footprint, shoreline, plant positions and growth.
  function drawPlan(canvas,s){
    const ctx=canvas.getContext('2d'),v=C.vesselSpec(s),cx=canvas.width/2,cy=canvas.height/2;
    if(!ctx){canvas.hidden=true;return;}
    const k=Math.min((cx-8)/v.x,(cy-8)/v.z)/C.RADIUS;
    const circle=(x,y,a,b,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();
    };
    ctx.clearRect(0,0,2*cx,2*cy);
    const rx=C.RADIUS*v.x*k,ry=C.RADIUS*v.z*k;
    circle(cx,cy,rx+5,ry+5,'#bfcabb');
    circle(cx,cy,rx,ry,C.BIOMES[s.biome].soil[1]);ctx.save();ctx.clip();
    for(let x=-rx;x<=rx;x+=3)for(let y=-ry;y<=ry;y+=3){
      const h=C.heightAt(x/k,-y/k,s);
      ctx.fillStyle=h<s.water?'#6c9995':C.BIOMES[s.biome].soil[h<.4?0:h<1.2?1:2];
      ctx.fillRect(cx+x,cy+y,3,3);
    }
    const palette={tree:'#224b36',fern:'#457845',log:'#513622',moss:'#89a35d',rock:'#a7a698',clover:'#739552',grass:'#a4b66a',succulent:'#7bb09a',cactus:'#588267',crystal:'#b0cbd2',mushroom:'#cf7839',flower:'#fff6c8'};
    for(const e of s.entities){
      if(!palette[e.type])continue;
      const x=cx+e.x*k,y=cy-e.z*k,r=Math.max(2,e.scale*e.growth*k*.44);
      circle(x+1,y+2,r,r,'#24362152');
      circle(x,y,r,r,palette[e.type]);
      if(e.type==='flower')circle(x,y,r*.38,r*.38,'#dea454');
    }
    ctx.restore();
  }
  function describe(s){
    return (s.gardenName||C.BIOMES[s.biome].name)+' · Day '+(s.day+1)+' · '+C.season(s).name+' · '+s.seeds+' seeds';
  }
  function welcomeText(visit,s){
    const notes=[];
    if(visit.blooms)notes.push(visit.blooms===1?'A wildflower opened':visit.blooms+' wildflowers opened');
    if(visit.born)notes.push(visit.born===1?'A new plant appeared':visit.born+' new plants appeared');
    if(!visit.blooms&&visit.grown)notes.push(visit.grown===1?'One plant grew':visit.grown+' plants grew');
    if(visit.ready)notes.push(visit.ready===1?'One seed harvest is ready':visit.ready+' seed harvests are ready');
    if(visit.seeds>0)notes.push('You earned '+visit.seeds+' seeds');
    if(!notes.length)notes.push(C.season(s).name+' · '+C.weatherAt(s).name);
    return notes.join('. ')+'.';
  }
  function create({world,canvas,current,raw,commit,ready,open,restore,toast}){
    const $=id=>document.getElementById(id),db=store(),dialog=$('memoriesDialog');
    let rows=[],index=0,playing,all=false,loading=0,busy=false,last=null,broken=false,delayed;
    const note=text=>{$('memoryStatus').textContent=text;};
    const key=s=>[album(s),s.day,s.entities.length,s.terrainRevision,s.stats.harvested,s.stats.planted,s.mission].join('|');
    async function capture(manual=false){
      if(busy||!ready()||document.hidden||!manual&&dialog.open){
        if(manual)note('Save the garden in its editing tab before taking a memory.');
        return;
      }
      const s=current(),stamp=key(s),time=Date.now();
      if(!manual&&last&&last.album===album(s)&&time-last.time<600000&&(stamp===last.stamp||time-last.time<45000))return;
      busy=true;$('keepMemory').disabled=true;
      try{
        if(manual&&!commit())throw Error('Save failed');
        const data=raw();
        if(!data)throw Error('No verified save');
        const copy=C.validate(JSON.parse(data)),name=album(copy);
        if(name!==album(s)||current()!==s)return;
        if(!manual&&last?.album!==name){
          const prev=(await db.list(name)).at(-1);
          if(prev&&time>=prev.time&&time-prev.time<45000){last={album:name,time:prev.time,stamp:prev.stamp};return;}
        }
        if(!ready()||current()!==s)return;
        const photo=await photograph(canvas,world);
        if(current()!==s||!ready())return;
        const row={album:name,stamp,time,data,photo};
        await db.add(row);
        last={album:name,time,stamp};broken=false;
        if(manual&&dialog.open)await showList(true);
        if(manual)note(photo?'Memory saved on this device.':'Saved a planting plan and restore point.');
      }catch{
        broken=true;
        note('The album is unavailable. Regular garden saves still work independently.');
      }finally{busy=false;$('keepMemory').disabled=false;}
    }
    function saved(){
      if(broken||busy||delayed||!ready())return;
      delayed=setTimeout(()=>{delayed=null;capture();},1200);
    }
    function stop(){
      clearInterval(playing);playing=null;$('playMemories').textContent='Play time-lapse';
      $('playMemories').setAttribute('aria-pressed','false');
    }
    function display(i){
      index=i;
      const row=rows[i],picture=$('memoryPhoto'),plan=$('memoryPlan');
      $('memoryFrame').hidden=!row;
      $('memoryNavigation').hidden=rows.length<2;
      $('restoreMemory').disabled=!row;
      $('memoryPosition').max=String(Math.max(0,rows.length-1));
      $('memoryPosition').value=String(i);
      if(!row)return;
      const s=C.validate(JSON.parse(row.data));
      $('memoryLabel').textContent=describe(s);
      $('memoryDate').textContent=new Date(row.time).toLocaleString()+' · '+(i+1)+' of '+rows.length;
      const photo=typeof row.photo==='string'&&row.photo.startsWith('data:image/jpeg;base64,');
      picture.hidden=!photo;plan.hidden=photo;
      if(photo)picture.src=row.photo;else drawPlan(plan,s);
      $('memoryPosition').setAttribute('aria-valuetext',$('memoryDate').textContent);
    }
    async function showList(latest=false){
      stop();
      const request=++loading;
      $('restoreMemory').disabled=true;
      try{
        const result=await db.list(all?null:album(current()));
        if(request!==loading||!dialog.open)return;
        rows=result.filter(row=>{try{C.validate(JSON.parse(row.data));return true;}catch{return false;}});
        display(Math.max(0,rows.length-1));
        if(!latest)note(!rows.length?'Your first memory will appear here.':rows.length===1?'A second memory will unlock the time-lapse.':'');
      }catch{note('Cannot open the local album. You can still use Backups & restore.');}
    }
    function openAlbum(){
      $('returnNote').hidden=true;
      all=false;$('memoryScope').value='garden';
      $('memoryDetails').open=false;
      $('memoryFrame').hidden=$('memoryNavigation').hidden=true;
      $('restoreMemory').disabled=true;
      open('#memoriesDialog');showList();
      const s=current(),targets=C.visitorTargets(s),sky=C.weatherAt(s);
      const species={ladybug:'ladybugs',butterfly:'butterflies',bee:'bumblebees',firefly:'fireflies'};
      const insects=[...new Set(targets.map(t=>species[t.species]))];
      const names=insects.length>1?insects.slice(0,-1).join(', ')+' and '+insects.at(-1):insects[0];
      $('visitorNote').textContent=s.visitors===false?'Visiting insects are off.':sky.rain>.28?'Insects shelter while it rains.':
        insects.length?'This garden attracts '+names+'.':'Meadow flowers attract pollinators on bright days. Damp banks draw fireflies at dusk.';
      const finds=[...new Set(s.entities.map(e=>e.discovery).filter(Boolean))];
      $('fieldNote').textContent=finds.length?'Found here · '+finds.join(' · '):s.wildGrowth?'Look for mushrooms on moist soil beside driftwood and flowers near sunlit clover.':'Turn on wild growth to allow new seedlings.';
    }
    $('openMemories').addEventListener('click',openAlbum);
    $('seeReturn').addEventListener('click',openAlbum);
    $('dismissReturn').addEventListener('click',()=>{$('returnNote').hidden=true;});
    $('keepMemory').addEventListener('click',()=>{stop();capture(true);});
    $('memoryScope').addEventListener('change',()=>{all=$('memoryScope').value==='all';showList();});
    $('memoryPosition').addEventListener('input',e=>{stop();display(Number(e.target.value));});
    $('playMemories').addEventListener('click',()=>{
      if(playing){stop();return;}
      if(rows.length<2)return;
      display(0);$('playMemories').textContent='Pause';$('playMemories').setAttribute('aria-pressed','true');
      playing=setInterval(()=>{display(index+1);if(index===rows.length-1)stop();},world.reducedMotion()?1900:1150);
    });
    $('restoreMemory').addEventListener('click',()=>{
      stop();
      const row=rows[index];
      if(!row)return;
      if(restore(row.data)){dialog.close();toast('Garden restored. Your previous garden is in Backups & restore.');}
      else note('Couldn’t safely restore this memory. Check storage and editing access.');
    });
    dialog.addEventListener('close',()=>{stop();loading++;rows=[];$('memoryPhoto').removeAttribute('src');});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    function welcome(visit){
      if(!visit)return;
      $('returnText').textContent=welcomeText(visit,current());$('returnNote').hidden=false;
      setTimeout(()=>{if(!$('returnNote').contains(document.activeElement))$('returnNote').hidden=true;},18000);
    }
    return {welcome,saved};
  }
  const api={create,drawPlan,describe,album,expired,welcomeText,store};
  if(typeof module!=='undefined')module.exports=api;else root.VerdantMemories=api;
})(typeof window!=='undefined'?window:globalThis);
