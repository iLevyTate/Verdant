(function(root){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  function rng(seed){let a=typeof seed==='number'?seed:hash(seed);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function noise(x,z,seed){const xi=Math.floor(x),zi=Math.floor(z),u=x-xi,v=z-zi;const f=t=>t*t*(3-2*t);const r=(a,b)=>{let n=Math.imul(a,374761393)^Math.imul(b,668265263)^seed;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};return(r(xi,zi)*(1-f(u))+r(xi+1,zi)*f(u))*(1-f(v))+(r(xi,zi+1)*(1-f(u))+r(xi+1,zi+1)*f(u))*f(v);}
  const BIOMES={
    woodland:{name:'Woodland',title:'The quiet woodland',moisture:.68,sun:.65,soil:['#66513a','#88714b','#bda47b'],ground:['#5c8245','#9bb063','#aec079'],pond:true,species:['fern','moss','clover','flower','mushroom','tree']},
    tropical:{name:'Rainforest',title:'Somewhere, it is raining',moisture:.85,sun:.55,soil:['#4b4232','#756242','#ad9566'],ground:['#3e7950','#6f9d54','#91b66b'],pond:true,species:['fern','moss','clover','flower','tree','fern']},
    desert:{name:'Desert',title:'Where the sunlight stays',moisture:.22,sun:.88,soil:['#94704c','#bc986a','#e3c69a'],ground:['#b7a16e','#d2bd87','#e7d3a4'],pond:false,species:['cactus','succulent','grass','flower','cactus','succulent']}
  };
  const ELEMENTS={
    fern:{name:'Woodland fern',label:'Fern',category:'plants',description:'Feathery fronds that love a little shade and plenty of moisture.',water:.72,sun:.50,scale:.9},
    moss:{name:'Cushion moss',label:'Moss',category:'plants',description:'A soft green carpet. Grows happily along the edges of a pond.',water:.80,sun:.45,scale:.85},
    clover:{name:'Woodland clover',label:'Clover',category:'plants',description:'Little heart-shaped leaves that spread a bit of quiet good fortune.',water:.62,sun:.65,scale:.8},
    flower:{name:'Meadow flowers',label:'Wildflower',category:'plants',description:'Delicate blooms on slender stems, happiest in a bright meadow patch.',water:.52,sun:.75,scale:.85},
    mushroom:{name:'Golden mushrooms',label:'Mushroom',category:'plants',description:'Tiny golden umbrellas. A damp, shady corner is their favorite place.',water:.78,sun:.32,scale:.8},
    tree:{name:'Little juniper bonsai',label:'Juniper',category:'plants',description:'A miniature tree with a crooked trunk. Inspect it to trim its canopy into a compact bonsai or let new shoots return.',water:.52,sun:.68,scale:1},
    cactus:{name:'Desert cactus',label:'Cactus',category:'plants',description:'A sun-loving soul. Too much water makes this little cactus unhappy.',water:.20,sun:.90,scale:.95},
    succulent:{name:'Rosette succulent',label:'Succulent',category:'plants',description:'Sculptural leaves that store a little water for a sunny day.',water:.28,sun:.82,scale:.8},
    grass:{name:'Golden grass',label:'Grass',category:'plants',description:'Fine golden blades that catch the light and sway in the breeze.',water:.30,sun:.78,scale:.9},
    raise:{name:'Build a little hill',label:'Raise soil',category:'terrain',description:'Drag over the soil to lift a gentle hill. Right-drag to orbit, or choose Explore.',tool:true},
    lower:{name:'Find a lower ground',label:'Lower soil',category:'terrain',description:'Carve a hollow into the earth. Low ground may fill with water.',tool:true},
    smooth:{name:'Soften the landscape',label:'Smooth',category:'terrain',description:'Blend peaks and hollows into a softly rolling landscape.',tool:true},
    pond:{name:'A little body of water',label:'Pond',category:'terrain',description:'Carve a basin that fills with water. Ponds slowly replenish soil moisture.',tool:true},
    rock:{name:'River stones',label:'Rocks',category:'terrain',description:'Weathered stones in all shapes and sizes. Every placement is a little different.',decoration:true},
    log:{name:'Fallen branch',label:'Driftwood',category:'terrain',description:'A weathered branch that enriches nearby soil and shelters fungi.',decoration:true},
    butterfly:{name:'Painted butterfly',label:'Butterfly',category:'life',description:'A small daydream on wings. Flutters among the flowers.',creature:true},
    snail:{name:'Garden snail',label:'Snail',category:'life',description:'A very slow explorer. Happiest when the ground is comfortably damp.',creature:true},
    firefly:{name:'Little firefly',label:'Firefly',category:'life',description:'A wandering spark. Watch your world at night to see it glow.',creature:true},
    bee:{name:'Bumblebee',label:'Bumblebee',category:'life',description:'A round, fuzzy little pollinator. Follows blooms and carries a dusting of golden pollen.',creature:true,scale:.95},
    frog:{name:'Garden frog',label:'Frog',category:'life',description:'A speckled little ground dweller. Takes short hops and rests beside damp moss and pond edges.',creature:true,scale:.9},
    bunny:{name:'Micro Holland Lop',label:'Holland Lop',category:'life',description:'A tiny, soft-footed bunny with floppy ears. Explores clover, grazes, and takes very small hops.',creature:true,scale:.9},
    ladybug:{name:'Spotted ladybug',label:'Ladybug',category:'life',description:'A bright little beetle that wanders through the undergrowth.',creature:true},
    crystal:{name:'Quartz cluster',label:'Crystal',category:'terrain',description:'A little wonder from deep in the earth. Catches the afternoon light.',decoration:true},
    erase:{name:'Make a little space',label:'Remove',category:'terrain',description:'Tap near a plant or landscape decoration to remove it. Undo brings it back.',tool:true}
  };
  const RADIUS=5.04,GRID_RINGS=32,GRID_SEGMENTS=96,MAX_ENTITIES=220;
  // The renderer and plant clearance use the same curved vessel, including its narrow rim.
  const VESSEL_PROFILE=Object.freeze([[-1.30,4.71],[-1.15,4.97],[-.72,5.18],[0,5.30],[1.12,5.40],[2.14,5.37],[3.20,5.19],[4.08,4.92]].map(Object.freeze));
  const VESSEL_SHAPES=Object.freeze({
    bowl:{name:'Round bowl',x:1,z:1,profile:VESSEL_PROFILE},
    cylinder:{name:'Glass cylinder',x:1,z:1,profile:[[-1.30,5.12],[-1.15,5.28],[4.45,5.28]]},
    jar:{name:'Tall jar',x:1,z:1,profile:[[-1.30,4.71],[-1.15,4.97],[0,5.30],[3.40,5.30],[4.50,4.95],[5.30,3.80],[6.15,3.80]]},
    oval:{name:'Oval garden',x:1.28,z:.82,profile:VESSEL_PROFILE}
  });
  const VESSEL_SIZES=Object.freeze({compact:{name:'Compact',scale:.80},standard:{name:'Standard',scale:1},roomy:{name:'Roomy',scale:1.24}});
  const BASE_STYLES=Object.freeze({stone:{name:'Limestone'},slate:{name:'Dark slate'},none:{name:'Glass only'}});
  const vesselLayouts=Object.fromEntries(Object.entries(VESSEL_SHAPES).map(([shape,form])=>[shape,Object.fromEntries(Object.entries(VESSEL_SIZES).map(([size,choice])=>[size,Object.freeze({shape,size,x:form.x*choice.scale,z:form.z*choice.scale,profile:form.profile,top:form.profile.at(-1)[0]})]))]));
  function vesselSpec(s){return vesselLayouts[s?.vesselShape||'bowl']?.[s?.vesselSize||'standard']||vesselLayouts.bowl.standard;}
  function vesselRadius(y,s){const profile=vesselSpec(s).profile;for(let i=1;i<profile.length;i++){const [top,radius]=profile[i],[bottom,previous]=profile[i-1];if(y<=top)return previous+(radius-previous)*clamp((y-bottom)/(top-bottom));}return profile.at(-1)[1];}
  function insideFootprint(x,z,s,margin=0){const spec=vesselSpec(s);return Math.hypot(x/spec.x,z/spec.z)<=RADIUS-margin/Math.min(spec.x,spec.z);}
  function resizeVessel(s,options={}){
    const shape=options.vesselShape??s.vesselShape??'bowl',size=options.vesselSize??s.vesselSize??'standard',base=options.baseStyle??s.baseStyle??'stone';
    if(!Object.hasOwn(VESSEL_SHAPES,shape)||!Object.hasOwn(VESSEL_SIZES,size)||!Object.hasOwn(BASE_STYLES,base))throw Error('Choose a supported terrarium shape, size, and base.');
    if(shape===(s.vesselShape||'bowl')&&size===(s.vesselSize||'standard')&&base===(s.baseStyle||'stone'))return false;
    const before=vesselSpec(s),after=vesselLayouts[shape][size],x=after.x/before.x,z=after.z/before.z;
    // This is an explicit layout edit. Keep the terrain grid and every plant's
    // identity, size, care, and progress; map only its relative ground position.
    // Suspended animal records remain byte-for-byte unchanged.
    for(const e of s.entities)if(!ELEMENTS[e.type].creature){e.x*=x;e.z*=z;}
    s.pondX*=x;s.pondZ*=z;s.vesselShape=shape;s.vesselSize=size;s.baseStyle=base;s.terrainRevision=(s.terrainRevision||0)+1;return true;
  }
  // Pick a dry, visible patch of open ground. The proposed brush stays
  // clear of roots and the glass and doesn't advance the garden's RNG.
  function hillSites(s){
    const sites=[],points=[],v=vesselSpec(s);
    const obstacles=s.entities.filter(e=>!ELEMENTS[e.type].creature).map(e=>({
      x:e.x,z:e.z,r:Math.max(.16,rootRadius(e),objectRadius(e)*.26)
    }));
    for(let i=1;i<s.heights.length;i+=5){
      const y=s.heights[i];
      if(y<s.water+.11||y>2.55)continue;
      const {x,z}=vertexPoint(i,s);
      if(z>2.6*v.z||!insideFootprint(x,z,s,.7))continue;
      let space=.64;
      for(const o of obstacles){
        space=Math.min(space,Math.hypot(x-o.x,z-o.z)-o.r);
        if(space<.38)break;
      }
      if(space<.38)continue;
      const radius=space-.025;
      const edge=[heightAt(x-radius,z,s),heightAt(x+radius,z,s),heightAt(x,z-radius,s),heightAt(x,z+radius,s)];
      if(Math.min(...edge)<s.water+.015)continue;
      const slope=Math.max(...edge.map(h=>Math.abs(y-h)));
      const score=space-slope*.6-Math.abs(z/v.z+2.2)*.05-Math.abs(x/v.x)*.02;
      points.push({e:{type:'raise',x,y,z},radius,score});
    }
    for(const site of points.sort((a,b)=>b.score-a.score)){
      if(sites.every(p=>distance(site.e,p.e)>1.45))sites.push(site);
      if(sites.length===4)break;
    }
    return sites;
  }
  // A plan is a living collection. Count only specimens the player planted,
  // including earlier chapters, and never pay a second reward for replacing one.
  function gardenPlans(s){
    const dry=s.biome==='desert',lush=s.biome==='tropical';
    const designs=dry?[
      ['Desert rosettes',['succulent','succulent','succulent'],'Try a loose triangle of different sizes.'],
      ['Golden dunes',['grass','grass','cactus','cactus'],'Frame two cacti with low grasses.'],
      ['After the rain',['flower','flower','grass','succulent'],'Mix bright flowers with silver leaves.']
    ]:[
      ['Wildflower meadow',['flower','flower','flower','clover'],'Scatter a drift of flowers around clover.'],
      [lush?'Rainforest floor':'Fern hollow',['tree','fern','fern','moss'],'Layer two ferns beneath a juniper.'],
      [lush?'Rain garden':'Woodland carpet',lush?['moss','moss','fern','flower']:['mushroom','mushroom','moss','moss'],'Try a soft border along the water or a fallen log.']
    ];
    const planted=s.entities.filter(e=>e.origin==='player');
    return designs.map(([title,recipe,hint],index)=>{
      const left=recipe.slice();
      for(const e of planted){
        const i=left.indexOf(e.type);
        if(i!==-1)left.splice(i,1);
      }
      return {index,title,hint,recipe,left,count:recipe.length-left.length};
    });
  }
  const PLANTS=Object.keys(ELEMENTS).filter(k=>ELEMENTS[k].category==='plants');
  const WILDLIFE_ENABLED=false;
  const CREATURES=['bee','frog','bunny','butterfly','snail','firefly','ladybug'];
  const RECIPES={woodland:['fern','moss','clover','mushroom','tree'],tropical:['fern','moss','clover','flower','tree'],desert:['cactus','succulent','grass','flower']};
  const visualHour=s=>s.lighting==='cycle'?s.clock:s.lighting==='night'?21:10.5;
  const COSTS={fern:4,moss:3,clover:3,flower:5,mushroom:4,tree:9,cactus:6,succulent:4,grass:3,rock:2,log:3,crystal:7,bee:8,frog:10,bunny:12,butterfly:8,snail:6,firefly:8,ladybug:6};
  const STARTER_SEEDS=12,SEED_REFILL_AT=9;
  function canRefillSeeds(s){return s.mode==='journey'&&s.seeds<SEED_REFILL_AT;}
  function refillSeeds(s){if(!canRefillSeeds(s))return{ok:false,seeds:0};const seeds=STARTER_SEEDS-s.seeds;s.seeds=STARTER_SEEDS;return{ok:true,seeds};}
  const DISCOVERIES={
    shade:{name:'A secret shade garden',hint:'Plant a fern or moss within 1.5m of a mature tree.',effect:'Tree canopy softens sunlight and slows local drying.',icon:'tree'},
    pollination:{name:'A meadow in miniature',hint:'Plant flowers within 1.4m of clover or grass.',effect:'A varied meadow brings different plant forms together.',icon:'flower'},
    compost:{name:'Life on the forest floor',hint:'Grow mushrooms within 1.4m of driftwood.',effect:'Wood feeds fungi; fungi improve nearby soil.',icon:'mushroom'},
    wetland:{name:'A living shoreline',hint:'Plant moss on dry soil close to the pond waterline.',effect:'Moist shorelines help water-loving plants thrive.',icon:'moss'},
    night:{name:'Dew at dusk',hint:'Keep moss damp between 19:00 and 06:00 on the garden clock. Locked daylight is only a display setting.',effect:'Damp moss keeps the garden floor cool after dark.',icon:'moss'}
  };
  const MISSIONS=[
    {id:'roots',title:'Put down roots',text:'Plant three seedlings. Pick any plant or try a suggested spot.',target:3,reward:14,xp:30,unit:'plants'},
    {id:'land',title:'Tend the soil',text:'Shape the soil and mist or vent the garden, in either order.',target:2,reward:16,xp:35,unit:'steps'},
    {id:'neighbors',title:'Layers of green',text:'Plant two kinds of groundcover. Try moss, clover, grass or succulents.',target:2,reward:20,xp:40,unit:'kinds'},
    {id:'harvest',title:'What you nurture returns',text:'Collect twelve seeds from mature, healthy plants. Try 5× or 20× time.',target:12,reward:20,xp:50,unit:'seeds'},
    {id:'grow',title:'From seedling to sanctuary',text:'Grow two of your own plantings to maturity (80%).',target:2,reward:22,xp:55,unit:'plants'},
    {id:'connections',title:'Better together',text:'Create three habitat discoveries using your own additions. The Field Guide has hints.',target:3,reward:25,xp:60,unit:'discoveries'},
    {id:'diversity',title:'A world of differences',text:'Grow the plant recipe for this garden’s biome.',target:9,reward:25,xp:65,unit:'species'},
    {id:'balance',title:'A world that gives back',text:'Keep vitality above 75% for one continuous third of a simulated day.',target:1,reward:40,xp:100,unit:'sanctuary'}
  ];
  const RANKS=[['Seedkeeper',0],['Sprout tender',40],['Garden maker',110],['Habitat keeper',220],['Naturalist',380],['Sanctuary steward',600],['World grower',950]];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function profile(seed,biome){
    const r=rng(seed+biome+'landforms-v2'),styles=biome==='desert'?['Dune sea','Rocky oasis','Sunlit ridges']:['Hidden valley','Island garden','Winding creek','Rolling woodland'];
    return{style:styles[Math.floor(r()*styles.length)],angle:r()*Math.PI*2,bend:r()*3+1.4,width:.32+r()*.5,offset:(r()-.5)*1.5,hills:Array.from({length:4},()=>({x:(r()-.5)*7,z:(r()-.5)*7,h:.3+r()*(biome==='tropical'?1.1:.65),r:1.0+r()*2.6}))};
  }
  function terrainHeight(x,z,s){
    const spec=vesselSpec(s);x/=spec.x;z/=spec.z;const pondX=s.pondX/spec.x,pondZ=s.pondZ/spec.z;
    const n=hash(s.seed),p=s.landform||profile(s.seed,s.biome),wx=x+(noise(x*.35,z*.35,n+2)-.5)*1.1,wz=z+(noise(x*.35+12,z*.35,n+9)-.5)*1.1;
    let h=.42+noise(wx*.37,wz*.37,n)*.42+noise(wx*.95,wz*.95,n+90)*.15+noise(wx*2.6,wz*2.6,n+789)*.055;
    for(const hill of p.hills)h+=hill.h*Math.exp(-((x-hill.x)**2+(z-hill.z)**2)/hill.r);
    const u=x*Math.cos(p.angle)+z*Math.sin(p.angle),v=-x*Math.sin(p.angle)+z*Math.cos(p.angle),channel=v-Math.sin(u*.62+p.bend)*.72-p.offset;
    if(s.biome==='desert'){h+=Math.sin(u*1.5+noise(x*.45,z*.45,n+4)*2)*.16;if(p.style==='Rocky oasis')h-=.75*Math.exp(-((x-pondX)**2+(z-pondZ)**2)/1.6);}
    else{
      // Grade the basin relative to the waterline. Subtracting a fixed
      // depth can leave the entire pond stranded on top of a hill.
      const basin=Math.hypot((wx-pondX)/1.74,(wz-pondZ)/1.28);
      const shore=.14+.38*basin*basin;
      h=Math.min(h,shore);
      if(p.style==='Winding creek'||p.style==='Hidden valley')h-=.48*Math.exp(-channel*channel/(p.width*p.width));
      if(p.style==='Island garden')h-=.62*Math.exp(-((x+pondX*.75)**2+(z+pondZ)**2)/2.4);
    }
    const edge=clamp((Math.hypot(x,z)-4.3)/.74);
    return clamp(h*(1-edge*.42)+.22*edge,.13,2.7);
  }
  function vertexPoint(index,s){if(index===0)return{x:0,z:0,ring:0,seg:0};const spec=vesselSpec(s),ring=Math.floor((index-1)/GRID_SEGMENTS)+1,seg=(index-1)%GRID_SEGMENTS,a=seg/GRID_SEGMENTS*Math.PI*2,r=ring/GRID_RINGS*RADIUS;return{x:Math.cos(a)*r*spec.x,z:Math.sin(a)*r*spec.z,ring,seg};}
  function sampleGrid(values,x,z,s){
    const spec=vesselSpec(s);x/=spec.x;z/=spec.z;
    const r=clamp(Math.hypot(x,z)/RADIUS)*GRID_RINGS,a=(Math.atan2(z,x)+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*GRID_SEGMENTS,i=Math.floor(r),f=r-i,j=Math.floor(a),t=a-j;
    const get=(ring,seg)=>ring===0?values[0]:values[1+(Math.min(GRID_RINGS,ring)-1)*GRID_SEGMENTS+((seg+GRID_SEGMENTS)%GRID_SEGMENTS)];
    return(get(i,j)*(1-t)+get(i,j+1)*t)*(1-f)+(get(i+1,j)*(1-t)+get(i+1,j+1)*t)*f;
  }
  // Match the actual polar mesh triangles, rather than bilinear polar heights.
  // Soil remains a smoothly sampled field; feet and shorelines use this surface.
  const surfaceFaces=[];
  function surfaceFace(a,b,d){
    const A=vertexPoint(a),B=vertexPoint(b),D=vertexPoint(d),den=(B.z-D.z)*(A.x-D.x)+(D.x-B.x)*(A.z-D.z),ux=(B.z-D.z)/den,uz=(D.x-B.x)/den,vx=(D.z-A.z)/den,vz=(A.x-D.x)/den;
    return[a,b,d,ux,uz,-ux*D.x-uz*D.z,vx,vz,-vx*D.x-vz*D.z];
  }
  function surfaceAt(values,x,z){
    const distance=Math.hypot(x,z);if(distance<1e-10)return values[0];
    const step=Math.PI*2/GRID_SEGMENTS,angle=(Math.atan2(z,x)+Math.PI*2)%(Math.PI*2),seg=Math.floor(angle/step),radialStep=RADIUS/GRID_RINGS*Math.cos(step/2)/Math.cos(angle-seg*step-step/2),ring=Math.min(GRID_RINGS-1,Math.floor(distance/radialStep)),factor=Math.min(1,GRID_RINGS*radialStep/distance),px=x*factor,pz=z*factor,key=ring*GRID_SEGMENTS+seg;
    let faces=surfaceFaces[key];if(!faces){const at=(n,j)=>n===0?0:1+(n-1)*GRID_SEGMENTS+(j+GRID_SEGMENTS)%GRID_SEGMENTS,A=at(ring,seg),B=at(ring,seg+1),D=at(ring+1,seg);faces=surfaceFaces[key]=ring===0?[surfaceFace(0,at(1,seg+1),at(1,seg))]:[surfaceFace(A,B,D),surfaceFace(B,at(ring+1,seg+1),D)];}
    let face=faces[0],u=face[3]*px+face[4]*pz+face[5],v=face[6]*px+face[7]*pz+face[8];if(faces[1]&&(u<-1e-8||v<-1e-8||u+v>1+1e-8)){face=faces[1];u=face[3]*px+face[4]*pz+face[5];v=face[6]*px+face[7]*pz+face[8];}
    return u*values[face[0]]+v*values[face[1]]+(1-u-v)*values[face[2]];
  }
  const heightAt=(x,z,s)=>{const spec=vesselSpec(s);return surfaceAt(s.heights,x/spec.x,z/spec.z);};
  const renderScale=e=>e.scale*(e.type==='bunny'?.55:e.type==='snail'?.95:['butterfly','ladybug','firefly'].includes(e.type)?1.15:1);
  const animalRadius=e=>({bunny:.52,frog:.47,snail:.38,ladybug:.25,bee:.46,butterfly:.38,firefly:.12}[e.type]||.3)*renderScale(e);
  const animalHeight=e=>({bunny:.82,frog:.48,snail:.44,ladybug:.19,bee:.23,butterfly:.25,firefly:.10}[e.type]||.4)*renderScale(e);
  const objectRadius=e=>({fern:1.9,moss:1.0,clover:1.1,flower:1.1,mushroom:1.0,tree:2.2,grass:1.0,cactus:.85,succulent:.85,rock:1.15,log:1.35,crystal:.85}[e.type]||1)*e.scale*(ELEMENTS[e.type].category==='plants'?1.18:1);
  const movingAnimals=new WeakMap();
  function setAnimalPositions(s,positions){movingAnimals.set(s,new Map(positions.map(p=>[p.id,{x:p.x,y:p.y,z:p.z}])));}
  const animalPosition=(e,s)=>movingAnimals.get(s)?.get(e.id)||e;
  function terrainPenalty(e,x,z,s,sample=heightAt){const paw=animalRadius(e)+.025,h=sample(x,z,s);let penalty=0;for(const [dx,dz]of[[0,0],[paw,0],[-paw,0],[0,paw],[0,-paw]]){const y=sample(x+dx,z+dz,s);penalty=Math.max(penalty,s.water+.025-y,Math.abs(y-h)-.12*(e.scale/.9));}return penalty;}
  // Only used when generating a NEW world. Existing saves never pass through it.
  function seedCreatureHomes(s){
    const placed=[],animals=s.entities.filter(e=>ELEMENTS[e.type].creature);
    for(const e of animals){
      const flying=['bee','butterfly','firefly'].includes(e.type),r=animalRadius(e)+.07,random=rng(s.seed+' home '+e.id);let best=null;
      for(let i=0;i<500;i++){
        const angle=random()*Math.PI*2,d=Math.sqrt(random())*(4.45-r),x=i?Math.cos(angle)*d:e.x,z=i?Math.sin(angle)*d:e.z,h=heightAt(x,z,s);
        if(Math.hypot(x,z)+r>4.65||(!flying&&terrainPenalty(e,x,z,s)>0)||flying&&Math.max(h,s.water)+(e.type==='butterfly'?1.15:.75)+animalRadius(e)>3.8)continue;
        if(placed.some(p=>distance({x,z},p)<r+animalRadius(p)+.12))continue;
        const blocked=s.entities.filter(p=>!ELEMENTS[p.type].creature&&distance({x,z},p)<r+objectRadius(p));
        const score=blocked.reduce((n,p)=>n+(p.type==='tree'?4:1),0)*100+Math.hypot(x-e.x,z-e.z);
        if(!best||score<best.score)best={x,z,blocked,score};if(best.score<.01)break;
      }
      if(best){const removed=new Set(best.blocked.map(p=>p.id));s.entities=s.entities.filter(p=>!removed.has(p.id));e.x=best.x;e.z=best.z;}placed.push(e);
    }
  }
  function initialSoil(s){return s.heights.map((h,i)=>{const p=vertexPoint(i,s);return clamp(s.moisture+(h<s.water+.3?.16:0)+(noise(p.x,p.z,hash(s.seed)+91)-.5)*.12-(h-1)*.04,.03,.99);});}
  function generate(seed='240816',biome='woodland',mode='journey',careMode='self',options={}){
    if(!Object.hasOwn(BIOMES,biome))biome='woodland';seed=String(seed).slice(0,32)||'240816';const random=rng(seed+biome),bio=BIOMES[biome],landform=profile(seed,biome);
    const water=bio.pond||landform.style==='Rocky oasis'?.52:-.6;
    const s={version:2,seed,biome,day:0,clock:9,moisture:bio.moisture,sun:bio.sun,health:.92,speed:1,paused:false,mode:mode==='sandbox'?'sandbox':'journey',seeds:48,xp:0,mission:0,discoveries:[],seen:[],stats:{planted:0,care:0,sculpted:0,lifeTypes:[],harvested:0,balance:0,bestBalance:0},weather:'auto',lighting:'day',growthRate:12,graphics:'auto',wildGrowth:true,hydroRemainder:0,spreadClock:0,spreadSerial:0,terrainRevision:0,entities:[],heights:[],quests:{plant:false,mist:false,life:false},nextId:1,pondX:1.25+(random()-.5)*1.5,pondZ:-.4+(random()-.5)*1.7,water,baseWater:water,brush:.85,placed:0,landform};
    s.careMode=careMode==='pet'?'pet':'self';s.careState=newCare();s.careUpdatedAt=0;s.glassVisible=true;s.motion='auto';s.maturePreview=true;
    s.vesselShape=Object.hasOwn(VESSEL_SHAPES,options.vesselShape)?options.vesselShape:'bowl';s.vesselSize=Object.hasOwn(VESSEL_SIZES,options.vesselSize)?options.vesselSize:'standard';s.baseStyle=Object.hasOwn(BASE_STYLES,options.baseStyle)?options.baseStyle:'stone';const vessel=vesselSpec(s);s.pondX*=vessel.x;s.pondZ*=vessel.z;
    for(let i=0;i<=GRID_RINGS*GRID_SEGMENTS;i++){const p=vertexPoint(i,s);s.heights.push(terrainHeight(p.x,p.z,s));}s.soil=initialSoil(s);
    const add=(type,x,z,scale=1)=>s.entities.push({id:s.nextId++,type,x,z,rotation:random()*Math.PI*2,scale:scale*(.75+random()*.45),growth:.70+random()*.30,health:.85+random()*.15,variant:Math.floor(random()*3),phase:random()*Math.PI*2,origin:'wild',paid:0,harvest:random()*.25});
    // Start with the larger pieces and leave clear soil between groups.
    // The rear half has room for taller specimens without hiding the pond.
    const scatter=(type,count,scale,back=false)=>{
      for(let i=0;i<120&&count>0;i++){
        const a=random()*Math.PI*2,r=Math.sqrt(random())*(back?3.75:4.5);
        const x=Math.cos(a)*r*vessel.x,z=Math.sin(a)*r*vessel.z;
        if(back&&z<.25||heightAt(x,z,s)<s.water+.05)continue;
        // Keep the near bank low so taller fronds never hide the water.
        if(type==='fern'&&z<s.pondZ&&Math.abs(x-s.pondX)<2.15*vessel.x)continue;
        const candidate={type,x,z,scale:scale*1.2,rotation:0};
        if(!spacing(candidate,s).ok||s.entities.some(e=>distance(e,candidate)<(type==='tree'?2.15:type==='rock'?1.05:type==='fern'?.72:.62)))continue;
        add(type,x,z,scale);count--;
      }
    };
    scatter('log',1,.93,true);
    if(biome!=='desert'){
      scatter('tree',3,1.06,true);
      scatter('rock',7,.9);
      scatter('fern',12,1.02);
      scatter('moss',biome==='tropical'?15:12,1.18);
      scatter('clover',7,.97);
      scatter('flower',6,1.05);
      scatter('mushroom',4,.86);
    }else{
      scatter('rock',9,.92);
      scatter('cactus',7,.98,true);
      scatter('succulent',13,1);
      scatter('grass',10,.94);
      scatter('flower',5,.9);
    }
    if(WILDLIFE_ENABLED){if(biome!=='desert'){add('butterfly',-1,1);add('snail',-.8,-2);add('firefly',2,1);add('bee',1.4,1.6);add('frog',-2,1.8);}else{add('ladybug',-1,1);add('crystal',1.7,.9,.7);}let bunnyX=-2.8,bunnyZ=-1.8;for(let tries=0;tries<20&&heightAt(bunnyX,bunnyZ,s)<s.water+.05;tries++){const a=random()*Math.PI*2;bunnyX=Math.cos(a)*3.8;bunnyZ=Math.sin(a)*3.8;}add('bunny',bunnyX,bunnyZ);seedCreatureHomes(s);}
    s.seen=[...new Set(s.entities.map(e=>e.type))];return s;
  }
  function season(s){if(s.biome==='tropical')return s.day%12<7?{name:'Monsoon',growth:1.1,rain:.16,evap:.8}:{name:'Dry season',growth:1,rain:-.12,evap:1.2};if(s.biome==='desert')return s.day%14<3?{name:'Bloom season',growth:1.15,rain:.05,evap:1}:{name:'Dry season',growth:.85,rain:-.18,evap:1.3};return[{name:'Spring',growth:1.15,rain:.08,evap:.9},{name:'Summer',growth:1.05,rain:-.08,evap:1.2},{name:'Autumn',growth:.95,rain:.12,evap:.85},{name:'Winter',growth:.7,rain:.04,evap:.65}][Math.floor(s.day/6)%4];}
  // Continuous phenology follows garden time, even in a locked studio light.
  function atmosphere(s,weather=weatherAt(s)){
    const t=s.day+s.clock/24;
    const pulse=(period,peak,width)=>{
      const d=Math.abs((t-peak+period)%period);
      const u=clamp(1-Math.min(d,period-d)/width);
      return u*u*(3-2*u);
    };
    const woodland=s.biome==='woodland',desert=s.biome==='desert';
    const bronze=woodland?pulse(24,15,5):desert?.28*pulse(14,10,5):.12*pulse(12,10,4);
    const bloom=woodland?pulse(24,3.5,6):desert?pulse(14,1.4,3):pulse(12,4,6);
    const dew=pulse(1,6.1/24,.19)*clamp((s.moisture-.24)*1.7)*(1-weather.rain)*(1-.6*weather.wind);
    const sun=clamp(Math.sin((s.clock-6)*Math.PI/12)*weather.light*1.6);
    return {bronze,bloom,dew,sun,wet:Math.max(dew,weather.rain)};
  }
  function visitorTargets(s,weather=weatherAt(s)){
    if(s.visitors===false||weather.rain>.28||s.careMode==='pet'&&!s.careState.alive)return [];
    const day=s.clock>7&&s.clock<18,twilight=s.clock>18.5&&s.clock<23;
    if(!day&&!twilight)return [];
    const targets=[];
    for(const e of s.entities){
      if(e.growth<.76||e.health<.67||ELEMENTS[e.type].category!=='plants')continue;
      let species;
      if(day&&e.type==='flower'&&s.sun*weather.light>.24){
        const summer=s.biome!=='woodland'||season(s).name!=='Winter';
        if(summer)species=(e.id+s.day)%2&&s.clock>9&&s.clock<16.5?'butterfly':'bee';
      }else if(day&&['clover','fern','grass'].includes(e.type))species='ladybug';
      else if(twilight&&s.biome!=='desert'&&['moss','grass'].includes(e.type)&&s.moisture>.5)species='firefly';
      if(species&&heightAt(e.x,e.z,s)>s.water+.02)targets.push({species,host:e});
    }
    return targets;
  }
  function plantAdvice(type,c,crowded=false,compact=false){
    const def=ELEMENTS[type];
    if(!def||def.category!=='plants'||!c)return '';
    // Rain lowers current photosynthesis but does not make a sunny site shady.
    const light=def.sun-(c.clearLight??c.light),water=def.water-c.moisture;
    if(c.submerged)return compact?'Try a dry spot':'Try the shoreline above the water.';
    if(Math.abs(water)>.21&&Math.abs(water)>=Math.abs(light)){
      if(compact)return water>0?'Prefers wetter soil':'Prefers drier soil';
      return water>0?'Try damper ground by the pond.':'Try higher, drier ground.';
    }
    if(Math.abs(light)>.17){
      if(compact)return light>0?'Prefers more sun':'Prefers more shade';
      if(light>0&&c.shade<.03)return 'For more light, raise Sunlight in Care.';
      return light>0?'Try a brighter spot away from trees.':'Try the shade of a tree.';
    }
    if(crowded&&!['moss','grass','clover'].includes(type))return compact?'Foliage may overlap':'Roots fit. Leaves may overlap as they grow.';
    return compact?'Good fit here':'Good light and soil for this plant.';
  }
  // A short absence has a small effect. Long absences approach half a day
  // of garden time, regardless of the selected fast-forward speed.
  function returnVisit(s,now){
    const elapsed=now-s.careUpdatedAt;
    if(!s.careUpdatedAt||!Number.isFinite(elapsed)||elapsed<300000||s.paused||s.careMode==='pet'&&!s.careState.alive)return null;
    const before=new Map(s.entities.map(e=>[e.id,{growth:e.growth,ready:isReady(e)}]));
    const seeds=s.seeds,events=[],days=.5*(1-Math.exp(-elapsed/14400000));
    const steps=Math.ceil(days/.04);
    for(let i=0;i<steps;i++)events.push(...advance(s,days*160/s.speed/steps,true));
    s.careUpdatedAt=now;
    let grown=0,blooms=0,born=0,ready=0;
    for(const e of s.entities){
      if(ELEMENTS[e.type].category!=='plants')continue;
      const old=before.get(e.id);
      if(!old){born++;continue;}
      if(e.growth-old.growth>.005)grown++;
      if(e.type==='flower'&&old.growth<.8&&e.growth>=.8)blooms++;
      if(!old.ready&&isReady(e))ready++;
    }
    return {elapsed,events,grown,blooms,born,ready,seeds:s.seeds-seeds};
  }
  const skies={
    clear:{name:'Clear skies',rain:0,light:1},cloudy:{name:'Cloudy',rain:0,light:.82},
    drizzle:{name:'Soft drizzle',rain:.36,light:.74},rain:{name:'Rain shower',rain:1,light:.64}
  };
  function skyAt(s,stamp){
    if(s.weather==='clear'||s.weather==='rain')return s.weather;
    const phase=season({biome:s.biome,day:Math.max(0,Math.floor(stamp/4))});
    const roll=rng(s.seed+'weather'+stamp)()-(s.biome==='desert'?-.20:s.biome==='tropical'?.1:0)-phase.rain;
    return roll<.12?'rain':roll<.32?'drizzle':roll<.58?'cloudy':'clear';
  }
  function weatherAt(s){
    // Transition from the previous front over one simulated hour. Sampling
    // absolute time keeps the sky continuous across midnight and save/reload.
    const hours=s.day*24+s.clock,stamp=Math.floor(hours/6),t=clamp(hours-stamp*6),blend=t*t*(3-2*t);
    const current=skyAt(s,stamp),previous=t<1?skyAt(s,stamp-1):current;
    const a=skies[previous],b=skies[current],kind=blend<.5?previous:current;
    const rain=a.rain+(b.rain-a.rain)*blend,light=a.light+(b.light-a.light)*blend;
    const seed=hash(s.seed),angle=(noise(hours*.055,7,seed+85)-.5)*Math.PI*2;
    const wind=(.18+.58*noise(hours*.12,5,seed+756))*(1+.3*rain);
    return {kind,name:skies[kind].name,rain,light,wind,windX:Math.cos(angle),windZ:Math.sin(angle),season:season(s).name};
  }
  function habitatTarget(e,s){
    if(e.type==='frog'&&s.water>0){
      let shore=null,best=Infinity;
      for(const radius of[0,.5,1,1.8])for(let i=0;i<(radius?16:1);i++){
        const angle=i/16*Math.PI*2,x=e.x+Math.cos(angle)*radius,z=e.z+Math.sin(angle)*radius,h=heightAt(x,z,s);
        if(Math.hypot(x,z)>4.2||h<s.water+.05||h>s.water+.35)continue;
        const score=radius+Math.abs(h-s.water-.16)*2;if(score<best){best=score;shore={type:'shore',x,z,growth:1};}
      }
      if(shore)return shore;
    }
    const preferences=e.type==='bee'||e.type==='butterfly'||e.type==='ladybug'?['flower']:e.type==='bunny'?['clover','grass','moss']:e.type==='frog'?['moss','grass']:e.type==='snail'?['log']:['moss'];
    let target=e,best=e.type==='bee'||e.type==='butterfly'?2.4:3.2;for(const type of preferences){for(const p of s.entities)if(p.type===type){const d=distance(e,p);if(d<best){best=d;target=p;}}if(target!==e)break;}return target;
  }
  const spatialFrames=new WeakMap();
  function beginSpatial(s,weather){
    const buckets=new Map(),cache=new Map();
    let reach=2.4;
    for(const e of s.entities){
      if(e.type==='tree')reach=Math.max(reach,canopyRadius(e)*1.1);
      else if(e.type!=='log'&&e.type!=='moss'&&e.type!=='mushroom'&&!(WILDLIFE_ENABLED&&(e.type==='bee'||e.type==='butterfly')))continue;
      const key=Math.floor(e.x/2)+','+Math.floor(e.z/2);
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push(e);
    }
    spatialFrames.set(s,{buckets,cache,range:Math.ceil(reach/2),weather});
  }
  function neighborhood(s,x,z){const frame=spatialFrames.get(s);if(!frame)return s.entities;const bx=Math.floor(x/2),bz=Math.floor(z/2),key=bx+','+bz;if(!frame.cache.has(key)){const rows=[];for(let dx=-frame.range;dx<=frame.range;dx++)for(let dz=-frame.range;dz<=frame.range;dz++)rows.push(...(frame.buckets.get((bx+dx)+','+(bz+dz))||[]));frame.cache.set(key,rows);}return frame.cache.get(key);}
  function plantConditions(s){
    const rows=new Map(),build=!spatialFrames.has(s);
    if(build)beginSpatial(s,weatherAt(s));
    try{
      for(const e of s.entities)if(ELEMENTS[e.type].category==='plants')rows.set(e.id,localConditions(e.x,e.z,s,e));
      return rows;
    }finally{if(build)spatialFrames.delete(s);}
  }
  function localConditions(x,z,s,subject=null){
    let shade=0,leafShade=0,nutrients=0,pollination=0,wood=0,retention=0;const point={x,z};
    for(const e of neighborhood(s,x,z)){const dx=point.x-e.x,dz=point.z-e.z,d=Math.sqrt(dx*dx+dz*dz),canopy=e.type==='tree'?canopyRadius(e):0;if(e.type==='tree'&&d<canopy){
        const shadow=(1-d/canopy)*.30*Math.min(e.growth,1);
        shade=Math.max(shade,shadow);
        if(subject?.id!==e.id)leafShade=Math.max(leafShade,shadow);
      }
      if(e.type==='mushroom'&&d<1.4)nutrients+=.10*(1-d/1.4);if(e.type==='log'&&d<1.4)wood=Math.max(wood,(1-d/1.4));if(e.type==='moss'&&d<1)retention+=.035*(1-d);if(WILDLIFE_ENABLED&&(e.type==='butterfly'||e.type==='bee')&&d<2.4)pollination=1;}
    const weather=spatialFrames.get(s)?.weather||weatherAt(s),h=heightAt(x,z,s),moisture=clamp((s.soil?sampleGrid(s.soil,x,z,s):s.moisture)+retention+shade*.09),light=clamp(s.sun*weather.light-leafShade,.04,1);
    return{moisture,light,clearLight:clamp(s.sun-leafShade,.04,1),shade,nutrients:clamp(nutrients+wood*.12,0,.28),wood,pollination,shore:h>=s.water+.015&&h<s.water+.30,submerged:h<s.water+.012};
  }
  function suitability(e,s,conditions){const p=ELEMENTS[e.type];if(!p||p.category!=='plants')return 1;const c=conditions||localConditions(e.x,e.z,s,e);if(c.submerged)return .12;let fit=1-Math.abs(c.moisture-p.water)*1.25-Math.abs(c.light-p.sun)*.85;if(e.type==='mushroom')fit+=c.wood*.14;return clamp(fit,.05,1);}
  const canopyRadius=e=>1.6*(e.scale||1)*Math.min(e.growth||1,1.18)*(1-(1-(e.pruning??1))*.75);
  const rootRadius=e=>({tree:.15,cactus:.23,succulent:.20,rock:.49,log:.17,crystal:.24,moss:.12,fern:.10,clover:.12,flower:.12,mushroom:.10,grass:.11}[e.type]||.1)*(e.scale||1);
  function spacing(candidate,s,excludeId=null){
    const endpoint=(e,t)=>({x:e.x+Math.cos(e.rotation||0)*t*.7*e.scale,z:e.z-Math.sin(e.rotation||0)*t*.7*e.scale});
    const lineDistance=(p,e)=>{const co=Math.cos(e.rotation||0),sn=-Math.sin(e.rotation||0),dx=p.x-e.x,dz=p.z-e.z,t=clamp(dx*co+dz*sn,-.7*e.scale,.7*e.scale);return Math.hypot(dx-co*t,dz-sn*t);};
    let crowding=0;for(const e of s.entities){if(e.id===excludeId||ELEMENTS[e.type].creature)continue;let d=distance(candidate,e);
      if(candidate.type==='log'&&e.type==='log'){const a=endpoint(candidate,-1),b=endpoint(candidate,1),c=endpoint(e,-1),f=endpoint(e,1),cross=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);d=cross(a,b,c)*cross(a,b,f)<0&&cross(c,f,a)*cross(c,f,b)<0?0:Math.min(lineDistance(a,e),lineDistance(b,e),lineDistance(c,candidate),lineDistance(f,candidate));}
      else if(candidate.type==='log')d=lineDistance(e,candidate);else if(e.type==='log')d=lineDistance(candidate,e);
      if(d<rootRadius(candidate)+rootRadius(e)+.035)return{ok:false,reason:'Leave space beside the roots, trunk, stone or branch.',blockedId:e.id};
      if(ELEMENTS[candidate.type].category==='plants'&&ELEMENTS[e.type].category==='plants'&&distance(candidate,e)<(objectRadius(candidate)+objectRadius(e))*.48)crowding++;
    }return{ok:true,crowding};
  }
  function placement(s,type,x,z,excludeId=null,options={}){
    const def=ELEMENTS[type];if(def?.creature&&!WILDLIFE_ENABLED)return{ok:false,reason:'Wildlife is paused while we focus on plants and terrain.'};
    if(!def||def.tool||!Number.isFinite(x)||!Number.isFinite(z)||!insideFootprint(x,z,s,.14))return{ok:false,reason:'Choose a spot inside the glass.'};
    if(excludeId===null&&s.entities.filter(e=>WILDLIFE_ENABLED||!ELEMENTS[e.type].creature).length>=MAX_ENTITIES)return{ok:false,reason:'This world is full. Remove an element to make room.'};
    const conditions=localConditions(x,z,s);if(conditions.submerged&&!['bee','butterfly','firefly','rock','crystal','log'].includes(type))return{ok:false,reason:'Choose dry land or the edge of the pond.',conditions};
    const existing=s.entities.find(e=>e.id===excludeId),candidate={type,x,z,rotation:existing?.rotation??options.rotation??0,scale:existing?.scale||(def.scale||1)*clamp(options.size||1,.6,1.5)},room=def.creature?{ok:true}:spacing(candidate,s,excludeId);if(!room.ok)return{...room,conditions};
    if(WILDLIFE_ENABLED&&!def.creature){const existing=s.entities.find(e=>e.id===excludeId),candidate={type,scale:existing?.scale||(def.scale||1)*clamp(options.size||1,.6,1.5)};if(s.entities.some(e=>ELEMENTS[e.type].creature&&!['bee','butterfly','firefly'].includes(e.type)&&distance({x,z},animalPosition(e,s))<objectRadius(candidate)+animalRadius(e)+.04))return{ok:false,reason:'Leave this animal room beside the mature plant or object.',conditions};}
    const cost=excludeId!==null||s.mode==='sandbox'?0:COSTS[type]||0;if(s.seeds<cost)return{ok:false,reason:'Need more seeds? Tap the seed balance for a free refill or Free build.',conditions,cost};
    return{ok:true,conditions,cost,crowding:room.crowding||0,fit:suitability({type,x,z},s,conditions)};
  }
  // A preview uses the same deterministic specimen as placement, without
  // spending seeds, reserving an ID, or changing the saved world.
  function previewEntity(s,type,x,z,options={}){
    const def=ELEMENTS[type];if(!def||def.tool||def.creature&&!WILDLIFE_ENABLED)return null;
    const random=rng(s.seed+s.nextId+'placed');return{id:s.nextId,type,x,z,rotation:Number.isFinite(options.rotation)?options.rotation:random()*Math.PI*2,scale:(def.scale||1)*clamp(options.size||1,.6,1.5),growth:def.category==='plants'?.40:1,health:.94,variant:Math.floor(random()*3),phase:random()*Math.PI*2,origin:'player',paid:s.mode==='sandbox'?0:COSTS[type]||0,harvest:0};
  }
  function place(s,type,x,z,options={}){
    const check=placement(s,type,x,z,null,options);if(!check.ok)return check;
    const def=ELEMENTS[type],e=previewEntity(s,type,x,z,options);e.paid=check.cost;s.nextId++;
    s.seeds-=check.cost;s.entities.push(e);s.placed++;if(def.category==='plants'){s.stats.planted++;s.quests.plant=true;}if(def.creature){if(!s.stats.lifeTypes.includes(type))s.stats.lifeTypes.push(type);s.quests.life=true;}if(!s.seen.includes(type))s.seen.push(type);return{ok:true,entity:e,events:updateProgress(s)};
  }
  // Plan additions without changing a saved garden or spending seeds. A renderer
  // may reject sites whose mature foliage would reach the glass or a solid object.
  function fernSites(s,count=3,{size=.85,accept=()=>true}={}){
    const random=rng(s.seed+'fern-understory'+s.nextId),v=vesselSpec(s),probe={...s,mode:'sandbox',entities:s.entities.slice()},sites=[];
    for(let i=0;i<200&&sites.length<clamp(count,0,12);i++){
      const angle=random()*Math.PI*2,r=Math.sqrt(random())*3.8,x=Math.cos(angle)*r*v.x,z=Math.sin(angle)*r*v.z,rotation=random()*Math.PI*2;
      if(!placement(probe,'fern',x,z,null,{size,rotation}).ok)continue;
      const e=previewEntity(probe,'fern',x,z,{size,rotation});if(!accept(e))continue;
      sites.push(e);probe.entities.push(e);probe.nextId++;
    }return sites;
  }
  function relocate(s,id,x,z){const e=s.entities.find(e=>e.id===id);if(!e)return{ok:false,reason:'Choose an element to move.'};const check=placement(s,e.type,x,z,id);if(!check.ok)return check;e.x=x;e.z=z;return{ok:true,entity:e,events:updateProgress(s)};}
  function remove(s,id){const i=s.entities.findIndex(e=>e.id===id);if(i<0)return 0;const e=s.entities[i],refund=Math.floor((e.paid||0)*.5);s.seeds=clamp(s.seeds+refund,0,9999);s.entities.splice(i,1);return refund;}
  function trimBonsai(s,id){
    const e=s.entities.find(e=>e.id===id);if(e?.type!=='tree')return{ok:false,reason:'Choose a juniper bonsai to trim.'};
    if(s.careMode==='pet'&&!s.careState.alive)return{ok:false,reason:'Revive your little world before trimming.'};
    const next=clamp(Math.round(((e.pruning??1)-.16)*100)/100,.52,1);
    if(next===(e.pruning??1)&&!e.regrowing)return{ok:false,reason:'This bonsai is already at its smallest trim.'};
    e.pruning=next;e.regrowing=false;return{ok:true,entity:e};
  }
  function regrowBonsai(s,id){
    const e=s.entities.find(e=>e.id===id);if(e?.type!=='tree'||!(e.pruning<1)||e.regrowing)return{ok:false,reason:'This tree is already growing freely.'};
    if(s.careMode==='pet'&&!s.careState.alive)return{ok:false,reason:'Revive your little world before regrowing.'};
    e.regrowing=true;return{ok:true,entity:e};
  }
  function trimBranch(s,id,branch,regrow=false){const e=s.entities.find(e=>e.id===id&&e.type==='tree');if(!e||!Number.isInteger(branch)||branch<0||branch>10)return{ok:false,reason:'Choose a juniper branch.'};if(s.careMode==='pet'&&!s.careState.alive)return{ok:false,reason:'Revive your garden before pruning.'};e.branchPruning??=Array(11).fill(1);e.branchRegrowing??=Array(11).fill(false);if(regrow)e.branchRegrowing[branch]=true;else{e.branchPruning[branch]=Math.max(.4,Math.round((e.branchPruning[branch]-.2)*100)/100);e.branchRegrowing[branch]=false;}return{ok:true,entity:e};}
  function sculpt(s,x,z,type,radius,amount=.08,falloff=2){if(!['raise','lower','smooth','pond'].includes(type)||![x,z,radius,amount].every(Number.isFinite)||radius<=0||amount<=0)return false;const source=type==='smooth'?s.heights.slice():null,previousWater=s.water;let changed=false;for(let i=0;i<s.heights.length;i++){const p=vertexPoint(i,s),r=p.ring/GRID_RINGS*RADIUS,d=Math.hypot(p.x-x,p.z-z);if(d>radius||r>RADIUS-.06)continue;const f=(1-d/radius)**clamp(falloff,.5,4),old=s.heights[i];if(type==='raise')s.heights[i]=clamp(old+amount*f,.12,2.9);if(type==='lower')s.heights[i]=clamp(old-amount*f,.12,2.9);if(type==='smooth'){const nearby=neighbors(i),average=(source[i]+nearby.reduce((sum,j)=>sum+source[j],0))/(nearby.length+1);s.heights[i]=old+(average-old)*f*Math.min(.9,amount/.095*.34);}if(type==='pond'){s.water=s.baseWater=Math.max(s.water,.52);s.heights[i]=Math.max(.12,old-(Math.max(.25,old-.19))*f*.5*Math.min(2,amount/.095));if(s.soil)s.soil[i]=Math.max(s.soil[i],.80);}if(Math.abs(s.heights[i]-old)>1e-6)changed=true;}changed=changed||s.water!==previousWater;if(changed)s.terrainRevision++;return changed;}
  function newCare(){return{food:.95,water:.95,clean:.95,vitality:1,alive:true,ageHours:0};}
  function careStatus(s){const p=s.careState||newCare();if(s.careMode!=='pet')return 'Self-sustaining';if(!p.alive)return 'Life lost';if(p.vitality<.3)return 'Critical';const low=Math.min(p.food,p.water,p.clean);return low<.25?'Needs you':low<.55?'Check in soon':'Content';}
  // Care uses real hours. It is independent of rapid growth, simulation speed, and pause.
  // At most a week needs stepping: an unattended pet has already reached zero by then.
  function advanceCare(s,hours){
    if(!Number.isFinite(hours)||hours<=0)return[];const p=s.careState||(s.careState=newCare());
    if(s.careMode!=='pet'){Object.assign(p,{food:1,water:1,clean:1,vitality:1,alive:true});return[];}
    const wasAlive=p.alive,wasLow=Math.min(p.food,p.water,p.clean)<.25;p.ageHours+=Math.min(hours,87600);
    let remaining=Math.min(hours,168);while(remaining>1e-8&&p.alive){const step=Math.min(.25,remaining);p.food=clamp(p.food-step*.026);p.water=clamp(p.water-step*.032);p.clean=clamp(p.clean-step*.020);const low=Math.min(p.food,p.water,p.clean);p.vitality=clamp(p.vitality+step*(low<.25?-.065*(1-low/.25):low>.35?.045:0));if(p.vitality<=0)p.alive=false;remaining-=step;}
    if(wasAlive&&!p.alive)return[{type:'care',title:'Your little world lost its life. Revive it in Care, or choose Self-sustaining.'}];
    if(!wasLow&&Math.min(p.food,p.water,p.clean)<.25)return[{type:'care',title:'Your little world needs food, water, or a tidy-up.'}];return[];
  }
  function setCareMode(s,mode){if(!['self','pet'].includes(mode))return false;if(s.careMode===mode)return false;s.careMode=mode;s.careState=newCare();s.careUpdatedAt=0;s.health=.9;for(const e of s.entities)if(WILDLIFE_ENABLED||!ELEMENTS[e.type].creature)e.health=Math.max(e.health,.85);return true;}
  function care(s,type){
    if(type==='revive'){s.careState=newCare();s.careUpdatedAt=0;s.health=.9;for(const e of s.entities)if(WILDLIFE_ENABLED||!ELEMENTS[e.type].creature)e.health=Math.max(e.health,.85);}
    else if(type==='feed'){s.careState.food=1;}
    else if(type==='tidy'){s.careState.clean=1;}
    else{const change=type==='vent'?-.13:.13;s.soil=s.soil.map(v=>clamp(v+change,.03,.99));s.moisture=averageMoisture(s.soil);if(type==='mist')s.careState.water=1;if(type==='vent')s.careState.clean=clamp(s.careState.clean+.2);s.quests.mist=true;}
    if(s.careState.alive&&Math.min(s.careState.food,s.careState.water,s.careState.clean)>.35)s.careState.vitality=clamp(s.careState.vitality+.08);
    s.stats.care++;return updateProgress(s);
  }
  function recordSculpt(s){s.stats.sculpted++;return updateProgress(s);}
  function isReady(e){return ELEMENTS[e.type]?.category==='plants'&&e.growth>=.8&&e.health>=.55&&(e.harvest||0)>=1;}
  const yieldFor=e=>e.type==='tree'?7:e.type==='flower'?5:4;
  function harvestBatch(s,id=null,limit=Infinity){
    const ripe=s.entities.filter(e=>(id===null||e.id===id)&&isReady(e));
    if(!Number.isFinite(limit))return ripe;
    const batch=[];
    // For a chapter, pick the player's own plants first. Keep the rest
    // on their stems until the player chooses Harvest all.
    for(const e of ripe.sort((a,b)=>Number(b.origin==='player')-Number(a.origin==='player'))){
      if(limit<=0)break;
      batch.push(e);limit-=yieldFor(e);
    }
    return batch;
  }
  function harvest(s,id=null,limit=Infinity){if(s.careMode==='pet'&&!s.careState.alive)return{seeds:0,count:0,events:[]};let seeds=0,count=0;for(const e of harvestBatch(s,id,limit)){e.harvest=0;seeds+=yieldFor(e);count++;}s.seeds=clamp(s.seeds+seeds,0,9999);s.xp+=count*8;s.stats.harvested+=seeds;return{seeds,count,events:updateProgress(s)};}
  function rank(s){let index=0;for(let i=0;i<RANKS.length;i++)if(s.xp>=RANKS[i][1])index=i;return{level:index+1,name:RANKS[index][0],next:RANKS[index+1]?.[1]||null,progress:RANKS[index+1]?(s.xp-RANKS[index][1])/(RANKS[index+1][1]-RANKS[index][1]):1};}
  function missionProgress(s,index=s.mission){const m=MISSIONS[index];if(!m)return{value:1,target:1,ratio:1};const values={roots:s.stats.planted,land:Math.min(1,s.stats.sculpted)+Math.min(1,s.stats.care),neighbors:WILDLIFE_ENABLED?s.stats.lifeTypes.length:new Set(s.entities.filter(e=>e.origin==='player'&&['moss','clover','grass','succulent'].includes(e.type)).map(e=>e.type)).size,harvest:s.stats.harvested,grow:s.entities.filter(e=>e.origin==='player'&&ELEMENTS[e.type].category==='plants'&&e.growth>=.8).length,connections:s.discoveries.length,diversity:new Set(s.entities.filter(e=>e.origin==='player'&&RECIPES[s.biome].includes(e.type)).map(e=>e.type)).size,balance:s.stats.bestBalance/(1/3)};const target=m.id==='diversity'?RECIPES[s.biome].length:m.target,value=clamp(values[m.id]||0,0,target);return{value,target,ratio:clamp(value/target)};}
  function habitatChecks(s,e,c=localConditions(e.x,e.z,s)){
    return {shade:['fern','moss'].includes(e.type)&&c.shade>.08,pollination:WILDLIFE_ENABLED?((e.type==='flower'&&c.pollination)||(['butterfly','bee'].includes(e.type)&&s.entities.some(p=>p.type==='flower'&&distance(p,e)<2.4))):e.type==='flower'&&s.entities.some(p=>['clover','grass'].includes(p.type)&&distance(p,e)<1.4),compost:e.type==='mushroom'&&c.wood>.10,wetland:e.type==='moss'&&c.shore,night:(WILDLIFE_ENABLED?e.type==='firefly'&&s.entities.some(p=>p.type==='moss'&&distance(p,e)<2.2):e.type==='moss'&&c.moisture>.7)&&(s.clock>=19||s.clock<6)};
  }
  // Rank open sites using the same microclimate, neighbours and mature
  // clearance checks as manual planting. Searching never reserves an ID.
  function plantingSites(s,type,{rotation=0,size=1,accept=()=>true}={}){
    if(ELEMENTS[type]?.category!=='plants'||(s.mode==='journey'&&s.seeds<COSTS[type]))return [];
    const spec=vesselSpec(s),candidates=[],sites=[],offset=rng(s.seed+' sites '+s.nextId)()*Math.PI*2;
    const probe=previewEntity(s,type,0,0,{rotation,size});
    for(let i=0;i<300;i++){
      const angle=i*2.39996323+offset,r=Math.sqrt((i+.5)/300)*4.66;
      const x=Math.cos(angle)*r*spec.x,z=Math.sin(angle)*r*spec.z;
      const check=placement(s,type,x,z,null,{rotation,size});
      if(!check.ok)continue;
      const e={...probe,x,z},c=check.conditions,habitats=habitatChecks(s,e,c);
      const discovery=Object.keys(habitats).find(k=>habitats[k]&&!s.discoveries.includes(k));
      let space=1;
      for(const other of s.entities)if(!ELEMENTS[other.type].creature)space=Math.min(space,distance(other,e)-rootRadius(other));
      // Keep discovery hints, but do not reward a poor habitat over a
      // healthy site. Use the mature canopy when estimating available room.
      let overlap=0;
      const reach=objectRadius({...e,growth:1.18})*.48;
      for(const other of s.entities)if(ELEMENTS[other.type].category==='plants'){
        const gap=distance(other,e)-reach-objectRadius(other)*.48;
        if(gap<0)overlap=Math.max(overlap,-gap);
      }
      const fit=suitability(e,s,{...c,light:c.clearLight});
      const score=fit*1.55+space*.33-check.crowding*.11-overlap*.20+(discovery?fit*.9:0);
      candidates.push({e,score,discovery,conditions:c,fit,crowded:overlap>.22});
    }
    for(const site of candidates.sort((a,b)=>b.score-a.score)){
      if(sites.some(other=>distance(other.e,site.e)<1.25)||!accept(site.e))continue;
      sites.push(site);
      if(sites.length===4)break;
    }
    return sites;
  }
  function gardenStep(s){
    const mission=MISSIONS[s.mission]?.id,desert=s.biome==='desert';
    const own=s.entities.filter(e=>e.origin==='player'&&ELEMENTS[e.type].category==='plants');
    const has=type=>s.entities.some(e=>e.type===type),missing=types=>types.find(type=>!own.some(e=>e.type===type));
    const plant=type=>({action:'suggest',type});
    if(s.careMode==='pet'&&!s.careState.alive)return {action:'revive'};
    if(!mission){
      const plans=gardenPlans(s),plan=plans[s.stats.plan];
      if(plan?.left.length)return {...plant(plan.left[0]),plan};
      return {action:'plans',plans,plan};
    }
    if(s.mode==='sandbox')return {action:'explore'};
    if(mission==='roots')return plant(missing(desert?['succulent','grass','flower']:['moss','fern','flower'])||'clover');
    if(mission==='land'){
      if(!s.stats.sculpted)return {action:'raise'};
      return {action:s.moisture>BIOMES[s.biome].moisture+.05?'vent':'mist'};
    }
    if(mission==='neighbors')return plant(missing(desert?['succulent','grass']:['clover','moss'])||'grass');
    if(mission==='diversity')return plant(missing(RECIPES[s.biome])||'flower');
    if(mission==='connections'){
      const unknown=id=>!s.discoveries.includes(id);
      if(unknown('pollination'))return plant(has('grass')||has('clover')?'flower':desert?'grass':'clover');
      if(unknown('wetland')&&s.water>0&&s.heights.some(h=>h<s.water))return plant('moss');
      if(unknown('compost')&&has('log'))return plant('mushroom');
      if(unknown('shade')){
        if(!has('tree'))return plant('tree');
        if(s.entities.some(e=>e.type==='tree'&&e.growth>=.8))return plant('fern');
        return {action:s.paused?'resume':s.speed===1?'faster':'watch',waitingForTree:true};
      }
      return {action:'discoveries'};
    }
    if(mission==='harvest'&&s.entities.some(isReady))return {action:'harvest',limit:Math.max(1,MISSIONS[s.mission].target-s.stats.harvested)};
    if(mission==='grow'&&own.length<2||mission==='harvest'&&!s.entities.some(e=>ELEMENTS[e.type].category==='plants'))return plant(desert?'succulent':'fern');
    if(mission==='balance'&&s.health<.75)return {action:'care'};
    return {action:s.paused?'resume':s.speed===1?'faster':'watch'};
  }
  function updateProgress(s){
    const events=[];for(const e of s.entities){if(!s.seen.includes(e.type))s.seen.push(e.type);if(s.discoveries.length===5||e.origin!=='player'||!WILDLIFE_ENABLED&&ELEMENTS[e.type].creature)continue;
      const checks=habitatChecks(s,e);
      for(const k of Object.keys(DISCOVERIES))if(checks[k]&&!s.discoveries.includes(k)){s.discoveries.push(k);s.xp+=20;s.seeds=clamp(s.seeds+5,0,9999);events.push({type:'discovery',id:k,title:DISCOVERIES[k].name});}}
    while(s.mission<MISSIONS.length&&missionProgress(s).ratio>=1){const m=MISSIONS[s.mission++];s.xp+=m.xp;s.seeds=clamp(s.seeds+m.reward,0,9999);events.push({type:'mission',title:m.title,reward:m.reward});}return events;
  }
  function neighbors(index){if(index===0)return[1,25,49,73];const {ring,seg}=vertexPoint(index),at=(r,a)=>r===0?0:1+(r-1)*GRID_SEGMENTS+(a+GRID_SEGMENTS)%GRID_SEGMENTS;return[at(ring,seg-1),at(ring,seg+1),at(ring-1,seg),at(Math.min(GRID_RINGS,ring+1),seg)];}
  // Polar cells get wider toward the glass. Measure every exchange in
  // water volume and convert back to moisture for each receiving cell.
  function cellArea(i){
    if(i===0)return GRID_SEGMENTS/8;
    const ring=Math.ceil(i/GRID_SEGMENTS);
    return ring===GRID_RINGS?ring*.5-.125:ring;
  }
  function averageMoisture(soil){
    let volume=0,area=0;
    for(let i=0;i<soil.length;i++){const w=cellArea(i);volume+=w*soil[i];area+=w;}
    return volume/area;
  }
  // Grid topology only depends on the vessel footprint. Index the soil by
  // square metre so each plant visits just the cells within reach of its roots.
  const soilGrids=new WeakMap();
  function soilGrid(s){
    const spec=vesselSpec(s);
    if(soilGrids.has(spec))return soilGrids.get(spec);
    const count=GRID_RINGS*GRID_SEGMENTS+1,field=()=>new Float64Array(count);
    const grid={area:field(),x:field(),z:field(),near:[],bins:new Map(),cover:field(),uptake:field(),erosion:field()};
    for(let i=0;i<count;i++){
      const {x,z}=vertexPoint(i,s),key=Math.floor(x)*64+Math.floor(z);
      grid.x[i]=x;grid.z[i]=z;grid.area[i]=cellArea(i);grid.near.push(neighbors(i));
      if(!grid.bins.has(key))grid.bins.set(key,[]);
      grid.bins.get(key).push(i);
    }
    soilGrids.set(spec,grid);
    return grid;
  }
  function plantWaterDemand(s,grid){
    const {bins,cover,uptake,x,z}=grid;
    cover.fill(0);uptake.fill(0);
    for(const e of s.entities){
      const def=ELEMENTS[e.type];
      if(def.category!=='plants')continue;
      const size=e.scale*Math.min(1,e.growth);
      const canopy=e.type==='tree'?canopyRadius(e):e.type==='moss'?.85*size:0;
      const root=.18+size*(e.type==='tree'?.78:.42),reach=Math.max(root,canopy);
      const draw=.035*def.water*size*e.health;
      for(let col=Math.floor(e.x-reach);col<=e.x+reach;col++){
        for(let row=Math.floor(e.z-reach);row<=e.z+reach;row++){
          const indices=bins.get(col*64+row);
          if(!indices)continue;
          for(const i of indices){
            const dx=x[i]-e.x,dz=z[i]-e.z,d2=dx*dx+dz*dz;
            if(d2>=reach*reach)continue;
            const d=Math.sqrt(d2);
            if(d<canopy)cover[i]=Math.max(cover[i],(1-d/canopy)*(e.type==='tree'?.35:.18)*Math.min(e.growth,1));
            if(d<root)uptake[i]+=draw*(1-d/root);
          }
        }
      }
    }
  }
  function hydrology(s,days,weather,grid,clock,day,away){
    const {near,cover,uptake,area,erosion}=grid;
    const old=s.soil,next=old.slice(),phase=season({biome:s.biome,day});
    const sunlight=Math.max(0,Math.sin((clock-6)*Math.PI/12))*s.sun*weather.light;
    const drying=(.025+.115*sunlight)*(.85+.35*weather.wind)*phase.evap;
    // Water can soak in during a break without reshaping the player's landscaping.
    const eroding=!away&&s.wildGrowth&&weather.rain>.3;
    if(eroding)erosion.fill(0);
    let altered=false;
    for(let i=0;i<old.length;i++){
      const h=s.heights[i],a=area[i];
      let lowest=i;
      for(const j of near[i]){
        if(s.heights[j]<s.heights[lowest])lowest=j;
        if(j>=i)continue;
        const downhill=h-s.heights[j],b=area[j];
        const runoff=downhill*.07*(downhill>0?old[i]:old[j]);
        const volume=days*Math.min(a,b)*((old[i]-old[j])*.105+runoff);
        next[i]-=volume/a;
        next[j]+=volume/b;
      }
      const available=clamp((old[i]-.03)/.25);
      const evaporate=drying*(.7+h*.16)*(1-cover[i])*available;
      const transpire=uptake[i]*sunlight*available;
      // Throughfall under a crown lags open ground. Near saturation,
      // excess water drains away rather than forcing every cell to 99%.
      const infiltration=1-.58*clamp((old[i]-.68)/.31);
      const rain=weather.rain*.36*(1-.36*cover[i])*infiltration,shore=clamp((s.water+.32-h)/.32)*.42;
      next[i]+=days*(rain+shore-evaporate-transpire);
      const slope=h-s.heights[lowest];
      if(eroding&&old[i]>.6&&slope>.10&&i>0&&i<old.length-GRID_SEGMENTS){
        const amount=Math.min(.004,slope*.06*days*weather.rain);
        erosion[i]-=amount;erosion[lowest]+=amount;altered=altered||amount>.000001;
      }
    }
    for(let i=0;i<next.length;i++)next[i]=clamp(next[i],s.heights[i]<s.water?.94:.03,.99);
    s.soil=next;
    if(altered){for(let i=0;i<s.heights.length;i++)s.heights[i]=clamp(s.heights[i]+erosion[i],.12,2.9);s.terrainRevision++;}
    s.moisture=averageMoisture(next);
    if(s.baseWater>0)s.water=clamp(s.water+days*(weather.rain*.022-drying*.08),s.baseWater-.045,s.baseWater+.10);
  }
  // Windblown seed or fungal spores use the same site tests and population
  // budget as the ordinary offspring. The seed stream survives a reload.
  function volunteer(s,r){
    const sky=weatherAt(s),phase=atmosphere(s,sky);
    const hosts=s.entities.filter(e=>e.type==='log'||e.type==='clover'||e.type==='grass');
    if(!hosts.length)return null;
    for(let i=0;i<12;i++){
      const host=hosts[Math.floor(r()*hosts.length)],fungus=host.type==='log';
      if(!fungus&&(phase.bloom<.32||phase.sun<.25))continue;
      const a=r()*2*Math.PI,d=.44+r()*.72,x=host.x+Math.cos(a)*d,z=host.z+Math.sin(a)*d;
      if(!insideFootprint(x,z,s,.64))continue;
      const c=localConditions(x,z,s);
      if(c.submerged||s.entities.some(e=>!ELEMENTS[e.type].creature&&distance(e,{x,z})<.40))continue;
      if(fungus?c.wood<.13||c.moisture<.64||c.light>.68:c.moisture<.33||c.moisture>.8||c.light<.49)continue;
      const type=fungus?'mushroom':'flower',candidate={type,x,z,scale:ELEMENTS[type].scale*.78,rotation:a};
      if(!spacing(candidate,s).ok)continue;
      const e={...candidate,id:s.nextId++,growth:.23,health:.94,variant:fungus?2:1,phase:a,
        origin:'spread',paid:0,harvest:0,discovery:fungus?'Amber mushrooms':'Golden meadow flowers'};
      s.entities.push(e);
      return e;
    }
    return null;
  }
  function spread(s){
    const ticket=s.spreadSerial++,r=rng(s.seed+'spread'+ticket),parents=s.entities.filter(e=>['moss','clover','flower','succulent','grass'].includes(e.type)&&e.growth>.85&&e.health>.72);
    if(!s.wildGrowth||s.entities.filter(e=>WILDLIFE_ENABLED||!ELEMENTS[e.type].creature).length>=MAX_ENTITIES||s.entities.filter(e=>e.origin==='spread'&&(WILDLIFE_ENABLED||!ELEMENTS[e.type].creature)).length>=30)return null;
    if(ticket%4===2){const rare=volunteer(s,r);if(rare)return rare;}
    if(!parents.length)return null;
    for(let k=0;k<5;k++){const parent=parents[Math.floor(r()*parents.length)],a=r()*Math.PI*2,d=.5+r()*.65,x=parent.x+Math.cos(a)*d,z=parent.z+Math.sin(a)*d;if(!insideFootprint(x,z,s,.25)||heightAt(x,z,s)<s.water+.03||s.entities.some(e=>(WILDLIFE_ENABLED||!ELEMENTS[e.type].creature)&&distance(ELEMENTS[e.type].creature?animalPosition(e,s):e,{x,z})<(ELEMENTS[e.type].creature?animalRadius(e)+objectRadius({...parent,scale:parent.scale*1.02}):.38)))continue;const candidate={type:parent.type,x,z,scale:parent.scale,rotation:0};if(!spacing(candidate,s).ok||suitability(candidate,s)<.7)continue;const e={...candidate,id:s.nextId++,rotation:r()*Math.PI*2,scale:clamp(parent.scale*(.82+r()*.20),.12,2),growth:.23,health:.9,variant:parent.variant,phase:r()*Math.PI*2,origin:'spread',paid:0,harvest:0};s.entities.push(e);return e;}
    return null;
  }
  function advance(s,dt,away=false){
    if(s.paused||!Number.isFinite(dt)||dt<=0)return[];const days=dt*s.speed/160,events=[];s.clock+=days*24;while(s.clock>=24){s.day++;s.clock-=24;}const weather=weatherAt(s);beginSpatial(s,weather);s.hydroRemainder+=days;
    if(s.hydroRemainder>=.0125){
      const grid=soilGrid(s);
      plantWaterDemand(s,grid);
      let steps=0;
      while(s.hydroRemainder>=.0125&&steps++<400){
        const hour=s.day*24+s.clock-(s.hydroRemainder-.00625)*24;
        const tick={seed:s.seed,biome:s.biome,weather:s.weather,day:Math.floor(hour/24),clock:hour%24};
        hydrology(s,.0125,weatherAt(tick),grid,tick.clock,tick.day,away);
        s.hydroRemainder-=.0125;
      }
    }
    let health=0,n=0;
    const daylight=Math.max(0,Math.sin((s.clock-6)*Math.PI/12)),phase=season(s),growthRate=s.growthRate||12;
    const foraging=s.visitors!==false&&weather.rain<.28&&s.clock>7&&s.clock<18&&phase.name!=='Winter';
    const active=s.careMode!=='pet'||s.careState.alive;for(const e of s.entities)if(ELEMENTS[e.type].category==='plants'){
      const c=localConditions(e.x,e.z,s,e),fit=suitability(e,s,c),pollinated=e.type==='flower'?Math.max(c.pollination,foraging&&e.growth>.76&&e.health>.67&&c.light>.24&&!c.submerged?.55:0):0;
      // Forgiving health in relaxed care, but growth still responds to wet
      // roots, shade and the biological clock, independently of display light.
      const light=e.type==='mushroom'?1:.52+.48*daylight;
      const vigor=(s.careMode==='self'?.35+.65*fit:fit)*(c.submerged?.35:1);
      if(active)e.growth=clamp(e.growth+days*.38*growthRate*vigor*(1+c.nutrients+pollinated*.22)*phase.growth*light,.12,1.18);
      const target=s.careMode==='self'?Math.max(.8,fit):fit;
      // Returning after a break can help a plant recover, never cost health.
      if(!away||target>e.health)e.health=clamp(target+(e.health-target)*Math.exp(-days*.9),s.careMode==='self'?.8:.05,1);
      // Deliberate regrowth in relaxed mode must recover even in deep shade.
      const regrowth=days*growthRate*phase.growth*light*(s.careMode==='self'?Math.max(.82,fit):fit);
      if(e.type==='tree'&&e.regrowing&&active){e.pruning=clamp(e.pruning+.06*regrowth,.52,1);if(e.pruning===1)e.regrowing=false;}
      if(e.type==='tree'&&e.branchRegrowing&&active)for(let branch=0;branch<11;branch++)if(e.branchRegrowing[branch]){e.branchPruning[branch]=clamp(e.branchPruning[branch]+.08*regrowth,.4,1);if(e.branchPruning[branch]===1)e.branchRegrowing[branch]=false;}
      // Established wild plants ripen more slowly and at different times.
      const rate=e.origin==='player'?growthRate:Math.min(growthRate,1)*(.5+.35*Math.sin(e.phase)**2);
      if(active&&e.growth>=.8&&e.health>=.55&&!c.submerged)e.harvest=clamp((e.harvest||0)+days*rate*(.55+fit*.75)*(1+pollinated*.30),0,1);
      health+=e.health;n++;
    }
    s.health=(n?health/n:.85)*(s.careMode==='pet'?s.careState.vitality:1);for(const e of s.entities)if(WILDLIFE_ENABLED&&ELEMENTS[e.type].creature)e.health=s.careMode==='pet'?s.careState.vitality:1;s.stats.balance=s.health>=.75?s.stats.balance+days:0;s.stats.bestBalance=Math.max(s.stats.bestBalance,s.stats.balance);if(s.careMode!=='pet'||s.careState.alive)s.spreadClock+=days;
    while(s.spreadClock>=.65){s.spreadClock-=.65;const e=spread(s);if(e)events.push({type:'birth',entity:e,title:e.discovery||ELEMENTS[e.type].label+' has self-seeded'});}
    const progress=updateProgress(s);spatialFrames.delete(s);return events.concat(progress);
  }
  function validate(o){
    if(!o||![1,2].includes(o.version)||!Object.hasOwn(BIOMES,o.biome)||!Array.isArray(o.heights)||o.heights.length!==1+GRID_RINGS*GRID_SEGMENTS||o.heights.some(x=>!Number.isFinite(x)||x<.1||x>3.2)||!Array.isArray(o.entities)||(o.entities.length>(WILDLIFE_ENABLED?MAX_ENTITIES:MAX_ENTITIES*2)||!WILDLIFE_ENABLED&&(o.entities.filter(e=>ELEMENTS[e.type]?.creature).length>MAX_ENTITIES||o.entities.filter(e=>!ELEMENTS[e.type]?.creature).length>MAX_ENTITIES)))throw Error('This file is not a valid Verdant world.');
    for(const [key,choices,fallback]of[['vesselShape',VESSEL_SHAPES,'bowl'],['vesselSize',VESSEL_SIZES,'standard'],['baseStyle',BASE_STYLES,'stone']]){if(o[key]!==undefined&&!Object.hasOwn(choices,o[key]))throw Error('This world uses an unsupported terrarium design.');o[key]??=fallback;}
    if(o.gardenId!==undefined&&(typeof o.gardenId!=='string'||!/^[-\w]{1,80}$/.test(o.gardenId)))throw Error('Invalid garden identity.');if(o.gardenName!==undefined&&(typeof o.gardenName!=='string'||o.gardenName.length>48))throw Error('Invalid garden name.');o.batteryMode=o.batteryMode===true;
    for(const e of o.entities)if(e.type==='tree'){if(e.branchPruning!==undefined&&(!Array.isArray(e.branchPruning)||e.branchPruning.length!==11||e.branchPruning.some(n=>!Number.isFinite(n)||n<.4||n>1)))throw Error('Invalid branch pruning.');if(e.branchRegrowing!==undefined&&(!e.branchPruning||!Array.isArray(e.branchRegrowing)||e.branchRegrowing.length!==11||e.branchRegrowing.some(n=>typeof n!=='boolean')))throw Error('Invalid branch regrowth.');}
    const ids=new Set();for(const e of o.entities){if(!Object.hasOwn(ELEMENTS,e.type)||ELEMENTS[e.type].tool||!['x','z','rotation','scale','growth','health','phase','variant','id'].every(k=>Number.isFinite(e[k]))||(ELEMENTS[e.type].creature?Math.hypot(e.x,e.z)>RADIUS+.1:Math.hypot(e.x/vesselSpec(o).x,e.z/vesselSpec(o).z)>RADIUS+.1)||e.scale<.1||e.scale>3||e.growth<.1||e.growth>1.3||e.health<0||e.health>1||!Number.isInteger(e.variant)||e.variant<0||e.variant>2||!Number.isSafeInteger(e.id)||e.id<1||e.id>=Number.MAX_SAFE_INTEGER-1||ids.has(e.id))throw Error('This world contains invalid elements.');ids.add(e.id);}
    for(const key of ['clock','day','moisture','sun','speed','water','nextId','pondX','pondZ'])if(!Number.isFinite(o[key]))throw Error('This world is missing its climate data.');
    if(o.moisture<0||o.moisture>1||o.sun<0||o.sun>1||o.clock<0||o.clock>=24||!Number.isSafeInteger(o.day)||o.day<0||!Number.isSafeInteger(o.nextId)||o.nextId<1||o.nextId>=Number.MAX_SAFE_INTEGER||o.water<-.6||o.water>1.1||typeof o.seed!=='string'||o.seed.length>32)throw Error('This world has invalid climate data.');
    const legacy=o.version===1;o.version=2;o.mode=legacy?'sandbox':o.mode==='sandbox'?'sandbox':'journey';o.quests={plant:!!o.quests?.plant,mist:!!o.quests?.mist,life:!!o.quests?.life};
    const finite=(x,defaultValue,min=0,max=99999)=>Number.isFinite(x)?clamp(x,min,max):defaultValue;o.speed=[1,5,20].includes(o.speed)?o.speed:1;o.lighting=['day','cycle','night'].includes(o.lighting)?o.lighting:'day';o.growthRate=[1,6,12,24].includes(o.growthRate)?o.growthRate:12;o.graphics=['auto','performance','cinematic'].includes(o.graphics)?o.graphics:'auto';o.brush=finite(o.brush,.85,.4,1.5);o.health=finite(o.health,.5,0,1);o.nextId=Math.max(Math.floor(o.nextId),1,...o.entities.map(e=>e.id+1));o.paused=!!o.paused;o.placed=finite(o.placed,0);o.seeds=finite(o.seeds,48,0,9999);o.xp=finite(o.xp,0);o.mission=Math.floor(finite(o.mission,0,0,MISSIONS.length));
    o.discoveries=Array.isArray(o.discoveries)?[...new Set(o.discoveries.filter(k=>Object.hasOwn(DISCOVERIES,k)))]:[];o.seen=Array.isArray(o.seen)?[...new Set(o.seen.filter(k=>Object.hasOwn(ELEMENTS,k)&&!ELEMENTS[k].tool))]:[...new Set(o.entities.map(e=>e.type))];
    const stats=o.stats||{};o.stats={planted:finite(stats.planted,o.quests.plant?1:0),care:finite(stats.care,o.quests.mist?1:0),sculpted:finite(stats.sculpted,0),lifeTypes:Array.isArray(stats.lifeTypes)?[...new Set(stats.lifeTypes.filter(k=>Object.hasOwn(ELEMENTS,k)&&ELEMENTS[k].creature))]:[],harvested:finite(stats.harvested,0),balance:finite(stats.balance,0),bestBalance:finite(stats.bestBalance,0)};
    if([0,1,2].includes(stats.plan))o.stats.plan=stats.plan;
    o.careMode=o.careMode==='pet'?'pet':'self';const pet=o.careState||newCare();o.careState={food:finite(pet.food,.95,0,1),water:finite(pet.water,.95,0,1),clean:finite(pet.clean,.95,0,1),vitality:finite(pet.vitality,1,0,1),alive:pet.alive!==false&&pet.vitality!==0,ageHours:finite(pet.ageHours,0,0,87600)};o.careUpdatedAt=finite(o.careUpdatedAt,0,0,Number.MAX_SAFE_INTEGER);
    if(o.soil!==undefined&&(!Array.isArray(o.soil)||o.soil.length!==o.heights.length||o.soil.some(x=>!Number.isFinite(x)||x<0||x>1)))throw Error('This world has invalid soil moisture data.');if(!o.soil)o.soil=initialSoil(o);
    o.landform=profile(o.seed,o.biome);o.weather=['auto','clear','rain'].includes(o.weather)?o.weather:'auto';o.wildGrowth=o.wildGrowth!==false;o.glassVisible=o.glassVisible!==false;o.motion=['auto','full','reduced'].includes(o.motion)?o.motion:'auto';o.maturePreview=o.maturePreview!==false;o.baseWater=finite(o.baseWater,o.water,-.6,.9);o.hydroRemainder=finite(o.hydroRemainder,0,0,5);o.spreadClock=finite(o.spreadClock,0,0,.65);o.spreadSerial=Math.floor(finite(o.spreadSerial,0));o.terrainRevision=Math.floor(finite(o.terrainRevision,0));
    for(const e of o.entities)if(e.type==='tree'&&((e.pruning!==undefined&&(!Number.isFinite(e.pruning)||e.pruning<.52||e.pruning>1))||(e.regrowing!==undefined&&(typeof e.regrowing!=='boolean'||e.regrowing&&e.pruning===undefined))))throw Error('This world has invalid bonsai trimming data.');
    for(const e of o.entities){if(!['Amber mushrooms','Golden meadow flowers'].includes(e.discovery))delete e.discovery;e.origin=['wild','player','spread'].includes(e.origin)?e.origin:'wild';e.paid=finite(e.paid,0,0,20);e.harvest=finite(e.harvest,0,0,1);}return o;
  }
  const api={atmosphere,visitorTargets,plantAdvice,returnVisit,clamp,hash,rng,noise,BIOMES,ELEMENTS,RADIUS,VESSEL_PROFILE,VESSEL_SHAPES,VESSEL_SIZES,BASE_STYLES,vesselSpec,vesselRadius,insideFootprint,resizeVessel,GRID_RINGS,GRID_SEGMENTS,MAX_ENTITIES,PLANTS,CREATURES,RECIPES,rootRadius,spacing,canopyRadius,WILDLIFE_ENABLED,visualHour,COSTS,STARTER_SEEDS,SEED_REFILL_AT,canRefillSeeds,refillSeeds,fernSites,plantingSites,hillSites,gardenPlans,gardenStep,DISCOVERIES,MISSIONS,RANKS,generate,profile,heightAt,surfaceAt,renderScale,animalRadius,animalHeight,terrainPenalty,objectRadius,setAnimalPositions,animalPosition,vertexPoint,localConditions,plantConditions,weatherAt,season,habitatTarget,sculpt,suitability,placement,previewEntity,place,relocate,remove,trimBonsai,regrowBonsai,trimBranch,care,newCare,advanceCare,careStatus,setCareMode,recordSculpt,isReady,harvestBatch,yieldFor,harvest,rank,missionProgress,updateProgress,advance,validate};
  if(typeof module!=='undefined')module.exports=api;else root.TerrariumCore=api;
})(typeof window!=='undefined'?window:globalThis);
