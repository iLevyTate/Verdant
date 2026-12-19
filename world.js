(function(root){
'use strict';
const C=TerrariumCore,B=BABYLON,V=B.Vector3,TAU=Math.PI*2;
const color=h=>B.Color3.FromHexString(h),rgb=h=>{const c=color(h);return[c.r,c.g,c.b];};
class Geometry{
 constructor(detail=false){this.p=[];this.i=[];this.c=[];this.detail=detail;}
 vertex(p,c){const i=this.p.length/3;this.p.push(...p);this.c.push(c[0],c[1],c[2],1);return i;}
 tri(a,b,c){this.i.push(a,c,b);}
 ellipsoid(p,r,c,seg=7,rings=4,jitter=0,random=()=>.5){if(this.detail){seg=Math.max(seg,12);rings=Math.max(rings,7);jitter*=.45;}const start=this.p.length/3;for(let j=0;j<=rings;j++){const ph=j/rings*Math.PI;for(let k=0;k<=seg;k++){const a=k/seg*TAU,d=1+(random()-.5)*jitter,shade=.86+.18*Math.cos(ph)+.06*Math.cos(a);this.vertex([p[0]+Math.sin(ph)*Math.cos(a)*r[0]*d,p[1]+Math.cos(ph)*r[1]*d,p[2]+Math.sin(ph)*Math.sin(a)*r[2]*d],c.map(x=>x*shade));}}for(let j=0;j<rings;j++)for(let k=0;k<seg;k++){let q=start+j*(seg+1)+k;this.tri(q,q+1,q+seg+1);this.tri(q+1,q+seg+2,q+seg+1);}}
 tube(a,b,r1,r2,c,seg=6){let axis=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=V.Cross(axis,Math.abs(axis.y)<.9?V.Up():V.Right()).normalize(),v=V.Cross(axis,u).normalize(),start=this.p.length/3;for(let k=0;k<2;k++)for(let j=0;j<=seg;j++){const ang=j/seg*TAU,rad=k?r2:r1,off=u.scale(Math.cos(ang)*rad).add(v.scale(Math.sin(ang)*rad)),q=k?b:a;this.vertex([q[0]+off.x,q[1]+off.y,q[2]+off.z],c.map(x=>x*(.86+.17*Math.cos(ang))));}for(let j=0;j<seg;j++){let q=start+j;this.tri(q,q+1,q+seg+1);this.tri(q+1,q+seg+2,q+seg+1);}for(let j=1;j<seg-1;j++){this.tri(start,start+j+1,start+j);this.tri(start+seg+1,start+seg+1+j,start+seg+2+j);}}
 leaf(a,b,width,c,lift=.045){let d=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),side=V.Cross(d,V.Up()).normalize().scale(width),m=a.map((x,i)=>x+(b[i]-x)*.48),tip=b.slice();m[1]+=lift;const ids=[this.vertex(a,c.map(x=>x*.82)),this.vertex([m[0]+side.x,m[1]-.015,m[2]+side.z],c),this.vertex([m[0],m[1]+.018,m[2]],c.map(x=>x*1.1)),this.vertex(tip,c.map(x=>x*.95)),this.vertex([m[0]-side.x,m[1]-.015,m[2]-side.z],c.map(x=>x*.89))];this.tri(ids[0],ids[1],ids[2]);this.tri(ids[1],ids[3],ids[2]);this.tri(ids[0],ids[2],ids[4]);this.tri(ids[2],ids[3],ids[4]);}
 cap(p,r,c){const start=this.p.length/3,seg=14,rings=5;for(let j=0;j<=rings;j++){const ph=j/rings*Math.PI*.55;for(let k=0;k<=seg;k++){const a=k/seg*TAU;this.vertex([p[0]+Math.sin(ph)*r*Math.cos(a),p[1]+Math.cos(ph)*r*.55,p[2]+Math.sin(ph)*r*Math.sin(a)],c.map(x=>x*(.9+.12*Math.cos(ph))));}}for(let j=0;j<rings;j++)for(let k=0;k<seg;k++){let q=start+j*(seg+1)+k;this.tri(q,q+1,q+seg+1);this.tri(q+1,q+seg+2,q+seg+1);}}
 mesh(name,scene,mat){const mesh=new B.Mesh(name,scene),data=new B.VertexData,normals=[];B.VertexData.ComputeNormals(this.p,this.i,normals);data.positions=this.p;data.indices=this.i;data.normals=normals;data.colors=this.c;data.applyToMesh(mesh);mesh.material=mat;mesh.isPickable=false;return mesh;}
}
// The long circumference needs many segments. The thin glass tube only
// needs a few across its width, with smooth analytical normals.
function fineRing(name,{diameter,thickness,tessellation},scene){
 const sides=8,positions=[],normals=[],uvs=[],indices=[];
 for(let i=0;i<=tessellation;i++){
  const a=i/tessellation*TAU,x=Math.cos(a),z=Math.sin(a);
  for(let j=0;j<=sides;j++){
   const b=j/sides*TAU,u=Math.cos(b),v=Math.sin(b),r=(diameter+thickness*u)/2;
   positions.push(x*r,v*thickness/2,z*r);
   normals.push(x*u,v,z*u);
   uvs.push(i/tessellation,j/sides);
   if(i<tessellation&&j<sides){
    const k=i*(sides+1)+j,n=k+sides+1;
    indices.push(k,n,k+1,n,n+1,k+1);
   }
  }
 }
 const mesh=new B.Mesh(name,scene),data=new B.VertexData;
 Object.assign(data,{positions,normals,uvs,indices});
 data.applyToMesh(mesh);
 return mesh;
}
function buildModel(type,variant,scene,mat){
 const g=new Geometry(type!=='rock'&&type!=='crystal'),r=C.rng(type+variant),leaf=rgb(['#648a45','#7f9c50','#4f7e45'][variant]),light=rgb(['#9eb562','#b0c574','#87ae5f'][variant]),stem=rgb('#536f36'),bark=rgb('#806147');
 if(type==='fern'){
  for(let j=0;j<9;j++){const a=j/9*TAU+r()*.4,L=.65+r()*.6,H=.55+r()*.45;let prev=[0,.04,0];for(let k=1;k<=11;k++){const t=k/11,p=[Math.cos(a)*L*t,H*Math.sin(t*1.7)+.06,Math.sin(a)*L*t];g.tube(prev,p,.013*(1-t*.5),.009,stem,4);prev=p;if(k<11)for(const side of[-1,1]){const size=(Math.sin(t*Math.PI)*.22+.035),tip=[p[0]+Math.cos(a+Math.PI/2)*size*side+Math.cos(a)*.13,p[1]+.04,p[2]+Math.sin(a+Math.PI/2)*size*side+Math.sin(a)*.13];g.leaf(p,tip,.065*(1-t*.5),k%3?leaf:light,.035);}}}
 }else if(type==='moss'){
  for(let i=0;i<17;i++){const a=r()*TAU,d=Math.sqrt(r())*.56,s=.13+r()*.15;g.ellipsoid([Math.cos(a)*d,s*.35,Math.sin(a)*d],[s,s*.64,s],i%3?leaf:light,7,3,.25,r);}for(let i=0;i<15;i++){const a=r()*TAU,d=r()*.6,p=[Math.cos(a)*d,.04,Math.sin(a)*d];g.leaf(p,[p[0]+.04,.20+r()*.12,p[2]+.03],.025,light);}
 }else if(type==='clover'){
  for(let i=0;i<12;i++){const a=r()*TAU,d=Math.sqrt(r())*.56,p=[Math.cos(a)*d,.24+r()*.33,Math.sin(a)*d];g.tube([p[0],0,p[2]],p,.009,.006,stem,4);for(let j=0;j<3;j++){const th=j/3*TAU+a,t=[p[0]+Math.cos(th)*.23,p[1]+.035,p[2]+Math.sin(th)*.23];g.leaf(p,t,.11,i%2?light:leaf,.025);}}}
 else if(type==='flower'){
  const petals=[rgb('#eee6bd'),rgb('#f1d192'),rgb('#dfb6b0')][variant];for(let i=0;i<6;i++){const a=r()*TAU,d=Math.sqrt(r())*.55,p=[Math.cos(a)*d,.50+r()*.63,Math.sin(a)*d];g.tube([p[0],.01,p[2]],p,.012,.008,stem,5);for(let j=0;j<2;j++){let q=[p[0],p[1]*(.3+j*.25),p[2]];g.leaf(q,[q[0]+Math.cos(a+j*2)*.25,q[1]+.12,q[2]+Math.sin(a+j*2)*.25],.06,leaf);}for(let j=0;j<6;j++){const th=j/6*TAU;g.ellipsoid([p[0]+Math.cos(th)*.10,p[1]+.015,p[2]+Math.sin(th)*.10],[.09,.035,.075],petals,6,3);}g.ellipsoid([p[0],p[1]+.05,p[2]],[.065,.045,.065],rgb('#c6a64b'),7,3);}}
 else if(type==='mushroom'){
  for(let i=0;i<5;i++){const a=r()*TAU,d=r()*.48,h=.25+r()*.45,p=[Math.cos(a)*d,h,Math.sin(a)*d],s=.14+r()*.15;g.tube([p[0],.01,p[2]],p,.035,.025,rgb('#ded3af'),7);g.cap(p,s,rgb(['#c7a15a','#b9854b','#d1b36e'][variant]));for(let j=0;j<5;j++){let th=r()*TAU,dd=r()*.75*s;g.ellipsoid([p[0]+Math.cos(th)*dd,h+s*.55*Math.sqrt(1-dd*dd/(s*s))+.002,p[2]+Math.sin(th)*dd],[.018,.008,.016],rgb('#e7d8a5'),5,2);}}}
 else if(type==='tree'){
  const path=[[0,0,0],[.02,.55,.02],[-.12,1.1,0],[.04,1.55,.03],[-.04,2.08,.04]];for(let i=0;i<path.length-1;i++)g.tube(path[i],path[i+1],.14-i*.028,.11-i*.023,bark,8);for(let j=0;j<6;j++){const a=j/6*TAU,h=1.12+j*.15,tip=[Math.cos(a)*(.5+r()*.3),h+.45,Math.sin(a)*(.5+r()*.3)];g.tube([0,h,0],tip,.06,.018,bark,7);for(let k=0;k<4;k++){const th=r()*TAU,d=r()*.37;g.ellipsoid([tip[0]+Math.cos(th)*d,tip[1]+r()*.27,tip[2]+Math.sin(th)*d],[.34+r()*.14,.22+r()*.12,.32+r()*.17],k%3?leaf:light,8,4,.18,r);}}g.ellipsoid([-.04,2.15,.04],[.43,.32,.4],leaf,8,4,.12,r);for(let k=0;k<5;k++){const a=k/5*TAU;g.tube([0,.08,0],[Math.cos(a)*.35,.02,Math.sin(a)*.35],.07,.015,bark,5);}}
 else if(type==='grass'){
  const gold=rgb('#b1ac6e');for(let i=0;i<36;i++){const a=r()*TAU,d=r()*.35,H=.4+r()*.65,p=[Math.cos(a)*d,0,Math.sin(a)*d];g.leaf(p,[p[0]+Math.cos(a)*.35,H,p[2]+Math.sin(a)*.35],.025,i%4?gold:leaf,H*.12);}}
 else if(type==='cactus'){
  const green=rgb(['#7b9964','#97ab76','#6f8f65'][variant]);const cactus=(x,y,z,h,rad)=>{g.tube([x,y,z],[x,y+h-rad*.6,z],rad,rad*.94,green,12);g.ellipsoid([x,y+h-rad*.6,z],[rad,rad*.8,rad],green,12,4);for(let j=0;j<8;j++){const a=j/8*TAU;g.tube([x+Math.cos(a)*(rad+.004),y+.03,z+Math.sin(a)*(rad+.004)],[x+Math.cos(a)*(rad*.94+.004),y+h-rad*.6,z+Math.sin(a)*(rad*.94+.004)],.008,.006,rgb('#b7c090'),4);}};cactus(0,0,0,1.55,.22);g.tube([0,.6,0],[-.42,.6,0],.12,.12,green,9);cactus(-.42,.6,0,.52,.12);g.tube([0,.85,.02],[.37,.85,.02],.11,.11,green,9);cactus(.37,.85,.02,.35,.11);if(variant===1)for(let j=0;j<5;j++){const a=j/5*TAU;g.ellipsoid([Math.cos(a)*.08,1.60,Math.sin(a)*.08],[.06,.06,.06],rgb('#d8ac8b'),5,3);}}
 else if(type==='succulent'){
  for(let ring=0;ring<4;ring++){const count=9-ring,L=.58-ring*.10;for(let j=0;j<count;j++){const a=j/count*TAU+ring*.4,p=[0,.08+ring*.065,0],tip=[Math.cos(a)*L,.14+ring*.12,Math.sin(a)*L];g.leaf(p,tip,.12,ring%2?light:leaf,.13);g.leaf([p[0],p[1]-.025,p[2]],[tip[0],tip[1]-.015,tip[2]],.11,leaf,-.01);}}}
 else if(type==='rock'){
  for(let j=0;j<3;j++){const s=j===0?.45:.15+r()*.2,x=j===0?0:(r()-.5)*1.1,z=j===0?0:(r()-.5)*.8;g.ellipsoid([x,s*.46,z],[s*1.15,s*.8,s*.88],rgb(['#9b9d8b','#a7a797','#8a9382'][variant]),7,3,.43,r);}if(variant===1)for(let j=0;j<6;j++){let a=r()*TAU;g.ellipsoid([Math.cos(a)*.25,.37+r()*.05,Math.sin(a)*.18],[.15,.05,.12],leaf,5,3);}}
 else if(type==='log'){
  const path=[[-.72,.15,0],[-.2,.24,.06],[.38,.29,-.02],[.85,.37,.1]];for(let i=0;i<3;i++)g.tube(path[i],path[i+1],.16-i*.025,.145-i*.025,bark,9);g.tube([-.05,.24,.03],[.08,.55,.4],.08,.025,bark,7);g.tube([.4,.3,0],[.6,.62,-.3],.055,.018,bark,6);for(let j=0;j<8;j++){const a=r()*TAU;g.ellipsoid([-.3+r()*.5,.34,Math.cos(a)*.09],[.18,.04,.09],leaf,5,3);}}
 else if(type==='crystal'){
  for(let j=0;j<6;j++){const a=r()*TAU,d=r()*.35,h=.35+r()*.6,w=.08+r()*.10,x=Math.cos(a)*d,z=Math.sin(a)*d;g.tube([x,0,z],[x,h,z],w,w,rgb(['#b4c6ba','#c5bbc8','#b9cec5'][variant]),5);g.tube([x,h,z],[x+.01,h+w*1.8,z],w,0,rgb('#d9dfce'),5);}}
 const mesh=g.mesh('prototype-'+type+'-'+variant,scene,mat);mesh.isVisible=false;mesh.doNotSyncBoundingInfo=false;return mesh;
}
// Small height bands conservatively enclose the entire model, not just its trunk.
// The vessel is convex, so keeping every band corner inside also contains its triangles.
function plantEnvelope(positions){
 let low=Infinity,high=-Infinity;for(let i=1;i<positions.length;i+=3){low=Math.min(low,positions[i]);high=Math.max(high,positions[i]);}
 const bands=Array.from({length:10},()=>[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]);
 for(let i=0;i<positions.length;i+=3){const x=positions[i],y=positions[i+1],z=positions[i+2],b=bands[Math.min(9,Math.floor((y-low)/Math.max(.001,high-low)*10))];b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.min(b[2],z);b[3]=Math.max(b[3],x);b[4]=Math.max(b[4],y);b[5]=Math.max(b[5],z);}
 const points=[];for(const b of bands)if(Number.isFinite(b[0]))for(const x of[b[0],b[3]])for(const y of[b[1],b[4]])for(const z of[b[2],b[5]])points.push(x,y,z);return points;
}
function bonsaiPositions(source,pruning,branches=[],amounts=[]){
 const positions=new Float32Array(source);for(let i=0;i<positions.length;i+=3){const y=source[i+1],reach=1-(1-pruning)*C.clamp((y-.55)/.7)*.75;positions[i]*=reach;positions[i+2]*=reach;if(y>.75)positions[i+1]=.75+(y-.75)*pruning;}for(const branch of branches){const amount=amounts[branch.id]??1;if(amount>=1)continue;const y=branch.pivot[1],reach=1-(1-pruning)*C.clamp((y-.55)/.7)*.75,pivot=[branch.pivot[0]*reach,y>.75?.75+(y-.75)*pruning:y,branch.pivot[2]*reach];for(let i=branch.start;i<branch.start+branch.count;i++)for(let k=0;k<3;k++)positions[i*3+k]=pivot[k]+(positions[i*3+k]-pivot[k])*amount;}return positions;
}
function vesselFit(envelope,x,y,z,sx,sy,yaw,roll=0,state){
 // Most foliage is well inside the vessel. Certify that case with a cached
 // cylinder before transforming height-band corners or allocating scratch data.
 let bound=envelope.fitBounds;if(!bound){bound={radius:0,low:Infinity,high:-Infinity,absY:0};for(let i=0;i<envelope.length;i+=3){bound.radius=Math.max(bound.radius,Math.hypot(envelope[i],envelope[i+2]));bound.low=Math.min(bound.low,envelope[i+1]);bound.high=Math.max(bound.high,envelope[i+1]);bound.absY=Math.max(bound.absY,Math.abs(envelope[i+1]));}envelope.fitBounds=bound;}
 const spec=C.vesselSpec(state),minimum=Math.min(spec.x,spec.z),cr=roll?Math.cos(roll):1,sr=roll?Math.sin(roll):0,radial=bound.radius*Math.abs(sx),tilt=radial*Math.abs(sr),bottom=y+Math.min(bound.low*sy*cr,bound.high*sy*cr)-tilt,top=y+Math.max(bound.low*sy*cr,bound.high*sy*cr)+tilt;
 let room=Math.min(C.vesselRadius(bottom,state),C.vesselRadius(top,state));for(const [height,radius]of spec.profile)if(height>bottom&&height<top)room=Math.min(room,radius);
 if(top<=spec.top-.065&&Math.hypot(x/spec.x,z/spec.z)+(radial+bound.absY*Math.abs(sy*sr))/minimum<=room-.045/minimum)return 1;
 const cy=Math.cos(yaw),sn=Math.sin(yaw),points=[];
 for(let i=0;i<envelope.length;i+=3){const px=envelope[i]*sx,py=envelope[i+1]*sy,pz=envelope[i+2]*sx,rx=px*cr-py*sr;points.push(rx*cy+pz*sn,px*sr+py*cr,-rx*sn+pz*cy);}
 const fits=scale=>{for(let i=0;i<points.length;i+=3){const h=y+points[i+1]*scale;if(h>spec.top-.065)return false;const radius=C.vesselRadius(h,state)-.045/minimum,px=(x+points[i]*scale)/spec.x,pz=(z+points[i+2]*scale)/spec.z;if(px*px+pz*pz>radius*radius)return false;}return true;};
 if(fits(1))return 1;let low=0,high=1;for(let i=0;i<13;i++){const mid=(low+high)/2;if(fits(mid))low=mid;else high=mid;}return low;
}
// Condensation: beads of varied size, densest under the cooler rim, over a
// faint haze. Lathe UVs run upward, and the canvas is drawn upside down to
// match. Seeded, so every garden fogs the same way.
function dropletTexture(scene){
 const size=512,texture=new B.DynamicTexture('condensation droplets',{width:size,height:size},scene,true),ctx=texture.getContext(),r=C.rng('condensation droplets');ctx.clearRect(0,0,size,size);
 const haze=ctx.createLinearGradient(0,0,0,size);haze.addColorStop(1,'rgba(236,242,238,.24)');haze.addColorStop(.45,'rgba(236,242,238,.08)');haze.addColorStop(0,'rgba(236,242,238,0)');ctx.fillStyle=haze;ctx.fillRect(0,0,size,size);
 for(let i=0;i<2600;i++){const y=r()*size,top=y/size,x=r()*size,rad=.8+Math.pow(r(),3)*6.5;if(r()>.15+.85*top*top)continue;const g=ctx.createRadialGradient(x-rad*.3,y-rad*.35,rad*.1,x,y,rad);g.addColorStop(0,'rgba(255,255,255,.92)');g.addColorStop(.35,'rgba(226,236,230,.45)');g.addColorStop(.85,'rgba(140,162,150,.4)');g.addColorStop(1,'rgba(90,110,100,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,rad,rad*1.1,0,0,TAU);ctx.fill();}
 texture.hasAlpha=true;texture.uScale=8;texture.update(true);return texture;
}
// One stratum of the soil cross-section: a closed solid of revolution from y0 to
// y1 whose radius follows radiusAt(y). Rings fall on every bend of that radius, so
// the side never bulges past the curve it follows. Side UVs wrap once around and
// run upward, as on Babylon's cylinders, so the scanned maps keep their scale.
function stratum(name,y0,y1,radiusAt,bends,scene,segments=112){
 const steps=Math.max(1,Math.ceil((y1-y0)/.04)),ys=[];for(let k=0;k<=steps;k++)ys.push(y0+(y1-y0)*k/steps);for(const y of bends)if(y>y0&&y<y1&&ys.every(v=>Math.abs(v-y)>1e-4))ys.push(y);ys.sort((a,b)=>a-b);
 const positions=[],normals=[],uvs=[],indices=[],ring=segments+1;
 for(const y of ys){const r=radiusAt(y),lo=Math.max(y0,y-.004),hi=Math.min(y1,y+.004),slope=(radiusAt(hi)-radiusAt(lo))/(hi-lo),n=Math.hypot(1,slope);for(let k=0;k<=segments;k++){const a=k/segments*TAU,cs=Math.cos(a),sn=Math.sin(a);positions.push(cs*r,y,sn*r);normals.push(cs/n,-slope/n,sn/n);uvs.push(k/segments,(y-y0)/(y1-y0));}}
 for(let j=0;j<ys.length-1;j++)for(let k=0;k<segments;k++){const a=j*ring+k,b=a+ring;indices.push(a,a+1,b,a+1,b+1,b);}
 for(const [y,up]of[[y0,-1],[y1,1]]){const centre=positions.length/3,r=radiusAt(y);positions.push(0,y,0);normals.push(0,up,0);uvs.push(.5,.5);for(let k=0;k<=segments;k++){const a=k/segments*TAU;positions.push(Math.cos(a)*r,y,Math.sin(a)*r);normals.push(0,up,0);uvs.push(.5+Math.cos(a)/2,.5+Math.sin(a)/2);}for(let k=0;k<segments;k++)if(up>0)indices.push(centre,centre+k+1,centre+k+2);else indices.push(centre,centre+k+2,centre+k+1);}
 const mesh=new B.Mesh(name,scene),data=new B.VertexData;Object.assign(data,{positions,normals,uvs,indices});data.applyToMesh(mesh);return mesh;
}
class TerrariumWorld{
 constructor(canvas,state){
  this.canvas=canvas;this.state=state;this.templates={};this.visuals=new Map;this.animals=[];this.floating=[];this.terrain=null;this.time=0;this.raining=0;this.night=0;this.lastClimate=-100;this.brushRadius=.85;this.quality=window.innerWidth<700?1:2;
  // The rendering pipeline already resolves edges with FXAA and uses 4×
  // MSAA for Cinematic. Avoid multisampling the final full-screen copy too.
  this.engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:true,powerPreference:'high-performance',adaptToDeviceRatio:false});this.engine.setHardwareScalingLevel(Math.max(1,window.devicePixelRatio/1.6));this.scene=new B.Scene(this.engine);const s=this.scene;s.clearColor=B.Color4.FromHexString('#ecede4ff');s.ambientColor=color('#b6bca2');s.skipPointerMovePicking=true;s.skipPointerDownPicking=true;s.skipPointerUpPicking=true;
  this.camera=new B.ArcRotateCamera('camera',-Math.PI/2-.13,.94,18,new V(0,1.05,0),s);this.camera.lowerBetaLimit=.4;this.camera.upperBetaLimit=1.42;this.camera.lowerRadiusLimit=9;this.camera.upperRadiusLimit=48;this.camera.wheelDeltaPercentage=.015;this.camera.pinchDeltaPercentage=.008;this.camera.panningSensibility=0;this.camera.inertia=.77;this.camera.attachControl(canvas,true);this.camera.inputs.attached.pointers.buttons=[0,1,2];this.camera.angularSensibilityX=350;this.camera.angularSensibilityY=420;this.camera.fov=.68;this.camera.minZ=.1;this.camera.maxZ=180;
  this.hemi=new B.HemisphericLight('soft skylight',new V(.2,1,0),s);this.hemi.intensity=.27;this.hemi.diffuse=color('#fff5db');this.hemi.groundColor=color('#80946a');this.sun=new B.DirectionalLight('sun',new V(.45,-1,.45),s);this.sun.position=new V(-7,13,-7);this.sun.intensity=.90;this.sun.diffuse=color('#fff6e8');this.fill=new B.HemisphericLight('bounce',new V(-1,.3,-1),s);this.fill.intensity=.17;this.fill.diffuse=color('#bfdaff');
  this.shadow=new B.ShadowGenerator(root.VerdantGraphics?.effectiveQuality(state.graphics)==='performance'?512:this.quality===1?1024:2048,this.sun);this.shadow.useBlurExponentialShadowMap=true;this.shadow.blurKernel=this.quality===1?12:24;this.shadow.normalBias=.007;this.shadow.bias=.00022;this.shadow.darkness=.23;this.sun.shadowMinZ=1;this.sun.shadowMaxZ=34;this.sun.autoUpdateExtends=true;
  this.mat=new B.StandardMaterial('soft botanical colors',s);this.mat.diffuseColor=B.Color3.White();this.mat.specularColor=new B.Color3(.025,.025,.025);this.mat.backFaceCulling=false;
  this.makeStage();this.makeVessel();this.makeEffects();this.wilds=root.VerdantWilds?.create(this,Geometry);this.rebuild(state);this.resize();if(root.VerdantGraphics)root.VerdantGraphics.configure(this,state.graphics);
  this.engine.onContextLostObservable?.add(()=>{this.contextLost=true;window.dispatchEvent?.(new Event('verdant:renderer-lost'));});this.engine.onContextRestoredObservable?.add(()=>{this.contextLost=false;this.renderDirty=true;window.dispatchEvent?.(new Event('verdant:renderer-restored'));});this.engine.onResizeObservable?.add(()=>{this.canvasCleared=true;});this.engine.runRenderLoop(()=>this.renderFrame());this.handleResize=()=>this.requestResize();window.addEventListener('resize',this.handleResize);if(window.ResizeObserver){this.layoutObserver=new window.ResizeObserver(this.handleResize);for(const node of document.querySelectorAll('.safe-viewport,.topbar,.world-heading,.kit,.vitals,.journal,.inspector,.desktop-rail,.scene-actions,.interaction-hint,.bottom-bar,.phone-context,.phone-dock'))this.layoutObserver.observe(node);}
 }
 material(name,hex,alpha=1){const m=new B.StandardMaterial(name,this.scene);m.diffuseColor=color(hex);m.specularColor=new B.Color3(.02,.02,.02);m.alpha=alpha;return m;}
 makeStage(){
  const s=this.scene;this.floor=B.MeshBuilder.CreateGround('quiet studio',{width:200,height:200},s);this.floor.position.y=-1.51;this.floor.material=this.material('studio ivory','#ecede4');this.floor.material.disableLighting=true;this.floor.material.emissiveColor=color('#ecede4');this.floor.receiveShadows=true;this.floor.isPickable=false;
  // The unlit floor only repeated the background. It stays for layout, but
  // drawing it could split the studio into two tones on low-precision targets.
  this.floor.isVisible=false;
  this.base=B.MeshBuilder.CreateCylinder('stone display plinth',{height:.16,diameterTop:10.7,diameterBottom:10.8,tessellation:128},s);this.base.position.y=-1.4;this.base.material=this.material('limestone','#d1cfbb');this.base.isPickable=false;
  this.baseLip=fineRing('plinth bevel',{diameter:10.66,thickness:.045,tessellation:96},s);this.baseLip.position.y=-1.32;this.baseLip.material=this.material('plinth edge','#dad9c5');this.baseLip.isPickable=false;
  const tex=new B.DynamicTexture('contact shadow texture',{width:256,height:256},s,false),ctx=tex.getContext(),grad=ctx.createRadialGradient(128,128,30,128,128,124);grad.addColorStop(0,'rgba(22,34,21,.64)');grad.addColorStop(.66,'rgba(22,34,21,.46)');grad.addColorStop(.82,'rgba(22,34,21,.17)');grad.addColorStop(1,'rgba(35,43,30,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);tex.hasAlpha=true;tex.update();
  // A circular surface and explicit texture alpha prevent a visible square
  // even on renderers that handle transparent ground textures differently.
  this.contactShadow=B.MeshBuilder.CreateDisc('soft contact shadow',{radius:6.6,tessellation:96},s);this.contactShadow.rotation.x=Math.PI/2;const sh=this.material('soft shadow','#ffffff');sh.diffuseTexture=tex;sh.emissiveTexture=tex;sh.useAlphaFromDiffuseTexture=true;sh.transparencyMode=B.Material.MATERIAL_ALPHABLEND;sh.disableDepthWrite=true;sh.disableLighting=true;sh.emissiveColor=B.Color3.White();sh.alpha=.86;sh.backFaceCulling=false;this.contactShadow.material=sh;this.contactShadow.isPickable=false;this.fitStage();
 }
 fitStage(){const spec=C.vesselSpec(this.state),bare=this.state.baseStyle==='none',dark=this.state.baseStyle==='slate';for(const mesh of[this.base,this.baseLip]){mesh.scaling.set(spec.x,1,spec.z);mesh.setEnabled(!bare);}this.base.material.diffuseColor=color(dark?'#4c5350':'#d1cfbb');this.baseLip.material.diffuseColor=color(dark?'#646c67':'#dad9c5');this.contactShadow.scaling.set(spec.x,spec.z,1);this.contactShadow.position.x=.2*spec.x;this.contactShadow.position.z=.14*spec.z;this.floor.position.y=bare?-1.32:-1.51;this.contactShadow.position.y=this.floor.position.y+.01;}
 makeVessel(){
  const s=this.scene,spec=C.vesselSpec(this.state),profile=spec.profile.map(([y,r])=>new V(r,y,0));for(const mesh of this.glassMeshes||[])mesh.dispose();this.glassMeshes=[];this.vesselKey=spec.shape+':'+spec.size;
  const glass=this.glassMaterial||(this.glassMaterial=root.VerdantGraphics?root.VerdantGraphics.glass(s):this.material('almost invisible glass','#d4e6d5',.065));glass.backFaceCulling=false;glass.disableDepthWrite=true;
  this.vessel=B.MeshBuilder.CreateLathe('open glass vessel',{shape:profile,tessellation:112,sideOrientation:B.Mesh.FRONTSIDE,cap:B.Mesh.NO_CAP},s);this.vessel.material=glass;this.vessel.isPickable=false;this.vessel.renderingGroupId=2;this.glassMeshes.push(this.vessel);s.setRenderingAutoClearDepthStencil(1,false,false,false);s.setRenderingAutoClearDepthStencil(2,false,false,false);
  this.vessel.scaling.set(spec.x,1,spec.z);
  // Light crosses more glass at grazing angles, so a real vessel reads by its
  // faintly green, darker silhouette. Opacity follows the viewing angle only.
  const body=this.glassBodyMaterial||(this.glassBodyMaterial=new B.StandardMaterial('glass silhouette',s));body.diffuseColor=color('#73907d');body.emissiveColor=B.Color3.Black();body.disableLighting=true;body.alpha=0;body.backFaceCulling=false;body.disableDepthWrite=true;body.opacityFresnelParameters??=new B.FresnelParameters({bias:.4,power:6,leftColor:new B.Color3(.3,.3,.3),rightColor:B.Color3.Black()});
  const silhouette=this.vessel.clone('glass silhouette');silhouette.material=body;silhouette.isPickable=false;silhouette.renderingGroupId=2;this.glassMeshes.push(silhouette);
  const fog=this.condensationMaterial||(this.condensationMaterial=new B.StandardMaterial('condensation',s));if(!fog.diffuseTexture){fog.diffuseTexture=dropletTexture(s);fog.useAlphaFromDiffuseTexture=true;fog.diffuseColor=color('#f4f8f4');fog.emissiveColor=color('#c9d6cf').scale(.45);fog.specularColor=new B.Color3(.7,.75,.72);fog.specularPower=90;fog.backFaceCulling=false;fog.disableDepthWrite=true;}fog.alpha=this.condensationLevel||0;
  this.condensation=this.vessel.clone('condensation on glass');this.condensation.scaling.set(spec.x*.994,1,spec.z*.994);this.condensation.material=fog;this.condensation.isPickable=false;this.condensation.renderingGroupId=2;this.condensation.isVisible=fog.alpha>.015;this.glassMeshes.push(this.condensation);
  const edge=this.glassEdgeMaterial||(this.glassEdgeMaterial=new B.StandardMaterial('polished glass edges',s));edge.diffuseColor=color('#e5efdf');edge.emissiveColor=color('#b3c6b1').scale(.22);edge.specularColor=B.Color3.White();edge.specularPower=96;edge.alpha=.78;edge.disableDepthWrite=true;
  for(const [y,r,t]of[[spec.top,C.vesselRadius(spec.top,this.state),.045],[-1.28,C.vesselRadius(-1.28,this.state),.045],[spec.top-.035,C.vesselRadius(spec.top-.035,this.state),.022]]){const rim=fineRing('glass rim',{diameter:r*2,thickness:t,tessellation:128},s);rim.position.y=y;rim.scaling.set(spec.x,1,spec.z);rim.material=edge;rim.isPickable=false;rim.renderingGroupId=2;this.glassMeshes.push(rim);}
  const radius=C.vesselRadius(spec.top,this.state),lip=B.MeshBuilder.CreateLathe('glass opening thickness',{shape:[new V(radius-.035,spec.top-.09,0),new V(radius-.035,spec.top,0),new V(radius,spec.top,0)],tessellation:112,cap:B.Mesh.NO_CAP,sideOrientation:B.Mesh.DOUBLESIDE},s);lip.scaling.set(spec.x,1,spec.z);lip.material=glass;lip.isPickable=false;lip.renderingGroupId=2;this.glassMeshes.push(lip);
  const highlight=this.glassHighlightMaterial||(this.glassHighlightMaterial=this.material('reflected window','#ffffff',.29));highlight.disableLighting=true;highlight.emissiveColor=color('#ffffff');highlight.backFaceCulling=false;highlight.disableDepthWrite=true;
  for(const [angle,width,a0,a1]of[[-2.89,.018,.23,.85],[-.40,.026,.34,.92],[-2.80,.045,.56,.80],[-.49,.009,.40,.82]]){const paths=[[],[]];for(let j=0;j<=20;j++){const y=-1.3+(spec.top+1.3)*(a0+(a1-a0)*j/20),R=C.vesselRadius(y,this.state)+.008;let fade=Math.sin(j/20*Math.PI)**.35;for(let k=0;k<2;k++){const a=angle+(k?1:-1)*width*fade;paths[k].push(new V(Math.cos(a)*R*spec.x,y,Math.sin(a)*R*spec.z));}}const strip=B.MeshBuilder.CreateRibbon('soft glass reflection',{pathArray:paths,sideOrientation:B.Mesh.FRONTSIDE},s);strip.material=highlight;strip.isPickable=false;strip.renderingGroupId=2;this.glassMeshes.push(strip);}
 }
 setGlassVisible(visible){this.renderDirty=true;for(const mesh of this.glassMeshes)mesh.setEnabled(visible!==false);}
 makeEffects(){
  const s=this.scene;
  const brushMat=this.material('brush indicator','#d7edb0',.7);brushMat.emissiveColor=color('#b9d887').scale(.4);brushMat.disableLighting=true;brushMat.disableDepthWrite=true;
  this.brush=B.MeshBuilder.CreateTorus('placement ring',{diameter:.8,thickness:.018,tessellation:56},s);this.brush.material=brushMat;this.brush.isPickable=false;this.brush.isVisible=false;this.brush.renderingGroupId=1;
  this.readyMarkers=new Map;this.readyMaterial=this.material('seeds ready','#d7c47a',.85);this.readyMaterial.emissiveColor=color('#bcad60').scale(.40);this.readyMaterial.disableDepthWrite=true;
  this.readySource=B.MeshBuilder.CreateTorus('harvest ring source',{diameter:.7,thickness:.024,tessellation:32},s);this.readySource.material=this.readyMaterial;this.readySource.isVisible=false;this.readySource.isPickable=false;
  this.focus=B.MeshBuilder.CreateTorus('selected element',{diameter:1,thickness:.025,tessellation:48},s);this.focus.material=brushMat;this.focus.isPickable=false;this.focus.isVisible=false;this.focus.renderingGroupId=1;
  this.previewMaterial=this.material('placement preview','#c5e0ab',.35);this.previewMaterial.emissiveColor=color('#8caf6b').scale(.25);this.previewMaterial.backFaceCulling=false;this.previewMaterial.disableDepthWrite=true;
  this.matureMaterial=this.material('mature canopy outline','#b6d19a',.10);this.matureMaterial.emissiveColor=color('#8caf6b').scale(.25);this.matureMaterial.backFaceCulling=false;this.matureMaterial.disableDepthWrite=true;this.matureMaterial.wireframe=true;
  this.rain=[];const rm=this.material('little raindrops','#b5d8ca',.65);rm.emissiveColor=color('#7caeaa').scale(.25);this.rainSource=B.MeshBuilder.CreateCylinder('raindrop source',{height:.18,diameter:.016,tessellation:4},s);this.rainSource.material=rm;this.rainSource.isPickable=false;this.rainSource.isVisible=false;for(let j=0;j<65;j++){const drop=this.rainSource.createInstance('rain '+j);drop.isPickable=false;drop.isVisible=false;this.rain.push(drop);}
 }
 template(type,variant,detail=null){const quality=root.VerdantGraphics?.effectiveQuality(this.state.graphics)||this.state.graphics,level=detail||(quality==='cinematic'?'cinematic':quality==='performance'?'performance':'overview'),key=type+variant+'-'+quality+'-'+level;if(!this.templates[key])this.templates[key]=root.VerdantBotany?.build(type,variant,this.scene,level)||buildModel(type,variant,this.scene,this.mat);return this.templates[key];}
 qualityFor(e,current=null){const quality=root.VerdantGraphics?.effectiveQuality(this.state.graphics)||this.state.graphics;if(quality==='cinematic')return'cinematic';if(quality==='performance')return'performance';
  // Practice frames a single shoot. Zooming the camera must not rebuild
  // the whole background at close-up detail, or leave the shoot blurry.
  if(this.growthView)return e.id===this.growthView.id?'cinematic':'overview';
  if(this.closeupId===e.id)return'cinematic';
  // A close-up radius describes the subject alone. Distant neighbours
  // should stay at garden detail instead of all rebuilding in Cinematic.
  const distance=this.closeupId?Math.hypot(e.x-this.camera.target.x,e.z-this.camera.target.z):0;
  if(distance>2.5)return'overview';
  const height=e.type==='tree'?2.3:e.type==='cactus'?1.6:e.type==='moss'?.3:1.1,pixels=height*e.scale*Math.max(.4,e.growth||1)*this.engine.getRenderHeight()*this.camera.viewport.height/(2*Math.tan(this.camera.fov/2)*Math.max(.7,this.camera.radius,distance))*(this.detailBudget||1);if(current==='cinematic'&&pixels>185||pixels>240)return'cinematic';if(current==='medium'&&pixels>75||pixels>115)return'medium';return'overview';}
 refreshDetail(){for(const v of [...this.visuals.values()]){const detail=this.qualityFor(v.entity,v.detail);if(detail===v.detail)continue;const growth=v.displayGrowth;this.disposeVisual(v);const next=this.addEntity(v.entity,detail);if(!next)continue;next.displayGrowth=growth;next.emerging=v.emerging;next.bloom=v.bloom;if(C.ELEMENTS[next.entity.type].category==='plants')this.updatePlant(next);}this.refreshReflectionList();this.renderDirty=true;}

 rebuild(state){
  this.raining=0;this.contactKey=null;this.growthView=null;this.wilds?.reset();this.splash=null;
  for(const drop of this.rain){drop.isVisible=false;drop.fallSpeed=undefined;}
  this.renderDirty=true;this.surfaceSerial=(this.surfaceSerial||0)+1;this.state=state;const vessel=C.vesselSpec(state),vesselChanged=this.vesselKey!==vessel.shape+':'+vessel.size;if(vesselChanged)this.makeVessel();this.fitStage();this.navigationBounds=new Map();this.showBrush(null);this.focus.isVisible=false;this.selectedId=null;const wasCloseup=this.closeup;this.closeup=false;this.closeupId=null;this.closeupBounds=null;for(const m of this.readyMarkers.values())m.dispose();this.readyMarkers.clear();for(const v of this.visuals.values())this.disposeVisual(v);this.visuals.clear();this.animals=[];if(this.groundDetails){this.groundDetails.mesh.material.dispose();this.groundDetails.mesh.dispose();this.groundDetails=null;}if(this.terrain)this.terrain.dispose();if(this.skirt)this.skirt.dispose();if(this.water)this.water.dispose();if(this.layers)for(const m of this.layers){const material=m.material;m.dispose();if(material!==this.mat&&!material?.metadata?.retained)material?.dispose();}this.layers=[];this.shadow.getShadowMap().renderList=[];this.buildTerrain();this.buildWater();for(const e of state.entities)this.addEntity(e);C.setAnimalPositions(state,this.animals.map(v=>({id:v.entity.id,x:v.root.position.x,y:v.root.position.y,z:v.root.position.z})));this.setGlassVisible(state.glassVisible);this.groundDetails=root.VerdantGraphics?.basic?null:root.VerdantBotany?.groundScatter(this.scene,state);this.lastTerrainRevision=state.terrainRevision;this.lastTerrainRefresh=this.time;this.lastSoil=state.soil;this.lastWaterTint=state.water;this.lastSoilTint=state.moisture;this.lastSeason=C.season(state).name;this.updateClimate(true);this.refreshReflectionList();if(root.VerdantGraphics&&this.graphicsMode&&this.graphicsMode!==(root.VerdantGraphics.effectiveQuality(state.graphics)))root.VerdantGraphics.configure(this,state.graphics);if(vesselChanged){this.resize();this.resetCamera();}else if(wasCloseup)this.resetCamera();
 }
 // Keep the root and full bloom in frame without zooming as the seedling grows.
 frameSeedling(e){
  if(this.growthView?.id!==e.id)this.detailCameraRadius=null;
  this.growthView=e;
  const camera=this.camera,aspect=this.engine.getAspectRatio(camera);
  this.setGlassVisible(false);
  camera.setTarget(new V(e.x,C.heightAt(e.x,e.z,this.state)+.43,e.z),false,false,true);
  camera.lowerRadiusLimit=.7;
  camera.beta=.74;
  // In wide and near-square viewports, leave room above the mature petals.
  camera.radius=Math.max(2.32,1.94/Math.min(1,aspect));
  this.renderDirty=true;
 }
 buildTerrain(){
  const s=this.state,spec=C.vesselSpec(s),biome=C.BIOMES[s.biome],positions=[],uvs=[];for(let i=0;i<s.heights.length;i++){const p=C.vertexPoint(i,s);positions.push(p.x,s.heights[i],p.z);uvs.push(.5+p.x/10,.5+p.z/10);}
  const indices=[];for(let k=0;k<C.GRID_SEGMENTS;k++)indices.push(0,1+k,1+(k+1)%C.GRID_SEGMENTS);for(let r=1;r<C.GRID_RINGS;r++)for(let k=0;k<C.GRID_SEGMENTS;k++){let a=1+(r-1)*C.GRID_SEGMENTS+k,b=1+(r-1)*C.GRID_SEGMENTS+(k+1)%C.GRID_SEGMENTS,c=1+r*C.GRID_SEGMENTS+k,d=1+r*C.GRID_SEGMENTS+(k+1)%C.GRID_SEGMENTS;indices.push(a,c,b,b,c,d);}
  const mesh=new B.Mesh('living soil',this.scene),data=new B.VertexData,normals=[];B.VertexData.ComputeNormals(positions,indices,normals);data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs;data.colors=this.terrainColors(positions,true);data.applyToMesh(mesh,true);mesh.material=root.VerdantGraphics.terrainMaterial(this.scene,s.biome);mesh.receiveShadows=true;mesh.isPickable=true;mesh.metadata={ground:true};this.terrain=mesh;mesh.setVerticesData('verdantSoil',this.soilSurfaceData(positions),true,4);this.terrainPositions=positions;this.terrainIndices=indices;
  this.buildSkirt();
  // A planted terrarium is built in strata: drainage stones against the glass,
  // a thin charcoal filter, then substrate with perlite and bark. Each stratum
  // follows the inside of the glass, which narrows toward its base, and stops at
  // the soil column above. Grains are fitted against that same wall, so none
  // passes through the glass, sinks below its floor or floats in front of the
  // soil. Every value is seeded, so the cross-section is identical each time a
  // world loads.
  const look={woodland:{stones:['#a39d8f','#8b8679','#b9b19f','#77746b','#958c7a'],bed:'#6f6a5f',filter:'#2c2926',chips:['#1e1c1a','#33302c','#46423b'],soil:'#5d4936',flecks:['#ece8dc','#dcd7c9'],bark:['#7b5a3c','#5f452f']},tropical:{stones:['#b0714b','#9c6140','#c1835a','#8a573a','#a8694a'],bed:'#76503a',filter:'#272422',chips:['#1d1b19','#302d29','#423e37'],soil:'#4a3a2b',flecks:['#ebe7da','#dcd6c7'],bark:['#6e4d33','#563c28']},desert:{stones:['#b59c78','#9a8566','#cdb995','#857258','#bfa47c'],bed:'#9b8467',filter:'#7c6a52',chips:['#6a5a45','#857154','#5b4c3a'],soil:'#c4a476',flecks:['#ebe0c6','#d6c39e'],bark:['#9a7d5a','#86694a']}}[s.biome]||{};
  const floor=spec.profile[0][0],column=5.015,glassAt=y=>C.vesselRadius(y,s),wall=y=>Math.min(glassAt(y)-.035,column),bends=spec.profile.map(p=>p[0]);
  for(let i=1;i<spec.profile.length;i++){const [ya,ra]=spec.profile[i-1],[yb,rb]=spec.profile[i],da=ra-.035-column,db=rb-.035-column;if(da*db<0)bends.push(ya+(yb-ya)*da/(da-db));}
  // The drainage band rises into the straight part of the soil column, so its
  // stones show from the usual camera angle, not only where the bowl curves under.
  const drainTop=-.66,filterTop=-.60,layers=[{name:'drainage',y0:floor,y1:drainTop,inset:.09,c:look.bed,map:'rock_01',scale:5},{name:'filter',y0:drainTop,y1:filterTop,inset:0,c:look.filter,map:'rock_01',scale:9},{name:'soil',y0:filterTop,y1:-.42,inset:0,c:look.soil,map:s.biome==='desert'?'sand_01':'forest_ground_04',scale:6}];
  for(const l of layers){const m=stratum('visible substrate',l.y0,l.y1,y=>wall(y)-l.inset,bends,this.scene);m.scaling.set(spec.x,1,spec.z);m.material=root.VerdantGraphics.scannedMaterial(this.scene,'substrate '+s.biome+' '+l.name,l.map,l.scale);m.material.albedoColor=color(l.c).scale(1.25);m.isPickable=false;m.receiveShadows=true;this.layers.push(m);}
  // The radius at which a grain of half-width rx and half-height ry, centred at
  // y, meets edge() without crossing it anywhere along its height.
  const fit=(edge,y,rx,ry)=>{let best=Infinity;for(let k=-6;k<=6;k++){const t=k/6;best=Math.min(best,edge(y+t*ry)-rx*Math.sqrt(1-t*t));}return best-.004;};
  // Vertex jitter can push a grain past its nominal size, so the fit allows for it.
  // Stones sit against the wall; surface grains stand proud of it by `show` of their width.
  // Give each tiny grain a shared pole and closed seam. Independent
  // jitter at duplicate poles left gaps and zero-area triangles.
  const gravel=(p,radii,tint,seg,rings,jitter)=>{
   let prev;
   for(let j=0;j<=rings;j++){
    const phi=j*Math.PI/rings,row=[],pole=j===0||j===rings;
    for(let k=0;k<=seg;k++){
     const a=k*TAU/seg,d=1+(r()-.5)*jitter;
     if(k===seg||pole&&k)continue;
     const shade=.86+.18*Math.cos(phi)+.06*Math.cos(a),rho=d*Math.sin(phi);
     row.push(g.vertex([p[0]+rho*Math.cos(a)*radii[0],p[1]+d*Math.cos(phi)*radii[1],p[2]+rho*Math.sin(a)*radii[2]],tint.map(x=>x*shade)));
    }
    if(prev)for(let k=0;k<seg;k++){
     const next=(k+1)%seg;
     if(j>1)g.tri(prev[k],prev[next],row[k]??row[0]);
     if(!pole)g.tri(prev[next]??prev[0],row[next],row[k]);
    }
    prev=row;
   }
  };
  const g=new Geometry,r=C.rng(s.seed+'soil'),tone=(hex,spread)=>{const c=rgb(hex),k=1+(r()-.5)*spread;return c.map(x=>Math.min(1,x*k));},grain=(y0,y1,size0,size1,shape,colors,spread,seg,rings,jitter,show=0)=>{const a=r()*TAU,u=r(),sz=size0+r()*(size1-size0),grow=1+jitter/2,rx=sz*Math.max(shape[0],shape[2])*grow,ry=sz*shape[1]*grow,low=Math.max(y0,floor+ry+.004),y=low+u*Math.max(0,y1-low),rad=Math.min(fit(wall,y,rx,ry)+show*rx,fit(glassAt,y,rx,ry)-.02);gravel([Math.cos(a)*rad,y,Math.sin(a)*rad],[sz*shape[0],sz*shape[1],sz*shape[2]],tone(colors[Math.floor(r()*colors.length)],spread),seg,rings,jitter);};
  for(let j=0;j<2000;j++)grain(floor,drainTop-.01,.045,.105,s.biome==='tropical'?[1,.94,1]:[1.15,.72,.95],look.stones,.18,5,3,s.biome==='tropical'?.06:.3);
  for(let j=0;j<230;j++)grain(drainTop+.005,filterTop-.005,.018,.045,[1.2,.7,1],look.chips,.25,4,2,.55,.8);
  for(let j=0,n=s.biome==='desert'?35:95;j<n;j++)grain(filterTop+.02,-.45,.009,.024,[1,1,1],look.flecks,.08,5,3,.15,.8);
  for(let j=0;j<45;j++)grain(filterTop+.02,-.45,.014,.032,[2.1,.55,.9],look.bark,.2,5,2,.25,.8);
  const grains=g.mesh('gravel and mineral grains',this.scene,this.mat);grains.scaling.set(spec.x,1,spec.z);this.layers.push(grains);
 }
 // Look past foreground rocks and taller plants without hiding a neighbour.
 // Only probe on entry. Growth and viewport changes keep the player's orbit.
 chooseView(id,center,size){
  const camera=this.camera,alpha=camera.alpha;
  const low=['moss','clover','succulent'].includes(this.visuals.get(id).entity.type);
  const blockers=[this.terrain];
  for(const [key,v] of this.visuals){
   if(key===id||!v.root.getBoundingInfo)continue;
   v.root.computeWorldMatrix(true);blockers.push(v.root);
  }
  let best=-1,choice;
  for(const beta of (low?[.68,.42]:[1,.68,.42])){
   for(const turn of [0,1,-1,2,-2,3]){
    const angle=alpha+turn*Math.PI/3,s=Math.sin(angle),c=Math.cos(angle);
    const direction=new V(c*Math.sin(beta),Math.cos(beta),s*Math.sin(beta));
    let score=0;
    for(const side of [0,-1,1]){
     const offset=side*size*.15,point=center.add(new V(-s*offset,0,c*offset));
     const ray=new B.Ray(point,direction,camera.radius);
     const blocked=blockers.some(mesh=>{
      const box=mesh.getBoundingInfo().boundingBox;
      return ray.intersectsBoxMinMax(box.minimumWorld,box.maximumWorld)&&ray.intersectsMesh(mesh,true).hit;
     });
     if(!blocked)score+=side===0?3:1;
    }
    if(score>best){choice={alpha:angle,beta};best=score;}
    if(best===5)return choice;
   }
  }
  return choice;
 }
 // Cache local occlusion separately from the wetness tint. Low objects
 // shelter the soil from diffuse skylight even on an overcast day.
 contactLight(p){
  const entities=this.state.entities.filter(e=>!C.ELEMENTS[e.type].creature);
  const key=entities.map(e=>[e.id,e.type,e.x,e.z,e.rotation,e.scale,Math.round(e.growth*8)].join('/')).join('|');
  if(this.contactKey===key)return this.contactData;
  this.contactKey=key;
  const field=this.contactData=new Float32Array(p.length/3).fill(1);
  const radii={fern:.86,moss:.71,clover:.64,tree:.58,rock:.84,log:.30,flower:.59,cactus:.46,mushroom:.52};
  for(const e of entities){
    const scale=e.scale*(C.ELEMENTS[e.type].decoration?1:e.growth),radius=(radii[e.type]||.57)*scale;
    const log=e.type==='log',cos=Math.cos(e.rotation),sin=Math.sin(e.rotation),bounds=log?scale:radius;
    for(let i=0;i<p.length;i+=3){
      let x=p[i]-e.x,z=p[i+2]-e.z;
      if(Math.abs(x)>bounds||Math.abs(z)>bounds)continue;
      if(log){const along=C.clamp(x*cos-z*sin,-.7*scale,.7*scale);x-=along*cos;z+=along*sin;}
      const f=1-(x*x+z*z)/(radius*radius);
      if(f>0)field[i/3]*=1-.67*f*f;
    }
  }
  return field;
 }
 terrainColors(p,rebuild=false){
  const contacts=this.contactLight(p);
  const s=this.state,colors=[];if(rebuild||!this.terrainTones||this.terrainTones.length!==p.length/3*2){const tones=this.terrainTones=new Float64Array(p.length/3*2),n=C.hash(s.seed);for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2],slope=Math.abs(C.heightAt(x+.12,z,s)-C.heightAt(x-.12,z,s))+Math.abs(C.heightAt(x,z+.12,s)-C.heightAt(x,z-.12,s));tones[i/3*2]=.93+C.noise(x*.7,z*.7,n+458)*.15;tones[i/3*2+1]=C.clamp(slope*.7,0,.12);}}
  for(let i=0;i<p.length;i+=3){const wet=s.soil?.[i/3]??s.moisture,mineral=this.terrainTones[i/3*2+1];let shade=this.terrainTones[i/3*2]-Math.max(0,wet-.5)*.24;shade*=contacts[i/3];if(p[i+1]<s.water+.05)shade*=.76;colors.push(shade*(1+mineral),shade*(1-mineral*.18),shade*(1-mineral*.55),1);}return colors;
 }
 soilSurfaceData(positions){const normals=this.terrain?.getVerticesData(B.VertexBuffer.NormalKind)||[],values=[];for(let i=0;i<positions.length;i+=3){const wet=this.state.soil?.[i/3]??this.state.moisture,slope=Math.hypot(normals[i]||0,normals[i+2]||0),shore=this.state.water>0?Math.exp(-Math.abs(positions[i+1]-this.state.water)*20):0;const h=positions[i+1],x=positions[i],z=positions[i+2],s=this.state;
    const cover=s.biome==='desert'||h<s.water?0:C.clamp((wet-.48)*2.4)*(1-C.clamp(slope*.97))*(.40+C.noise(x*1.23,z*1.23,71)*.72);
    values.push(wet,slope,shore,cover);}return values;}
 refreshTerrainTint(){this.contactDirty=false;this.renderDirty=true;this.terrain.updateVerticesData('verdantSoil',this.soilSurfaceData(this.terrainPositions));this.terrain.updateVerticesData(B.VertexBuffer.ColorKind,this.terrainColors(this.terrainPositions));this.lastTerrainRefresh=this.time;this.lastSoil=this.state.soil;this.lastWaterTint=this.state.water;this.lastSoilTint=this.state.moisture;this.lastSeason=C.season(this.state).name;}

 buildSkirt(){
  const g=new Geometry,s=this.state,spec=C.vesselSpec(s),n=C.GRID_SEGMENTS,start=1+(C.GRID_RINGS-1)*n,uvs=[];
  for(let k=0;k<n;k++){
   const a=k/n*TAU,b=(k+1)/n*TAU,y=s.heights[start+k],yn=s.heights[start+(k+1)%n],r=C.RADIUS,base=g.p.length/3;
   for(const [x,h,z,c,u]of[[Math.cos(a)*r,-.43,Math.sin(a)*r,[.64,.62,.58],k/n],[Math.cos(b)*r,-.43,Math.sin(b)*r,[.64,.62,.58],(k+1)/n],[Math.cos(a)*r,y-.075,Math.sin(a)*r,[.79,.78,.73],k/n],[Math.cos(b)*r,yn-.075,Math.sin(b)*r,[.79,.78,.73],(k+1)/n],[Math.cos(a)*r,y,Math.sin(a)*r,[.91,.90,.85],k/n],[Math.cos(b)*r,yn,Math.sin(b)*r,[.91,.90,.85],(k+1)/n]]){g.vertex([x*spec.x,h,z*spec.z],c);uvs.push(u*3,h*.9);}
   g.tri(base,base+2,base+1);g.tri(base+1,base+2,base+3);g.tri(base+2,base+4,base+3);g.tri(base+3,base+4,base+5);
  }
  // The wall has no verdantSoil vertex buffer. Keep its shader separate from
  // the live soil surface so their differing attributes cannot share bind state.
  this.skirt=g.mesh('cross section of the earth',this.scene,root.VerdantGraphics.terrainMaterial(this.scene,s.biome,true));this.skirt.setVerticesData(B.VertexBuffer.UVKind,uvs);this.skirt.receiveShadows=true;
 }
 refreshTerrain(){
  this.renderDirty=true;this.lastTerrainRevision=this.state.terrainRevision;const p=this.terrainPositions;let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(let i=0;i<this.state.heights.length;i++){const j=i*3,height=this.state.heights[i];if(Math.abs(p[j+1]-height)>1e-8){minX=Math.min(minX,p[j]);maxX=Math.max(maxX,p[j]);minZ=Math.min(minZ,p[j+2]);maxZ=Math.max(maxZ,p[j+2]);}p[j+1]=height;}
  if(!Number.isFinite(minX)){this.refreshTerrainTint();if(this.water)this.water.position.y=this.state.water;return;}
  const spec=C.vesselSpec(this.state),margin=C.RADIUS/C.GRID_RINGS*Math.max(spec.x,spec.z)*2,bounds={minX:minX-margin,maxX:maxX+margin,minZ:minZ-margin,maxZ:maxZ+margin};
  this.terrain.updateVerticesData(B.VertexBuffer.PositionKind,p);const normals=[];B.VertexData.ComputeNormals(p,this.terrainIndices,normals);this.terrain.updateVerticesData(B.VertexBuffer.NormalKind,normals);this.terrainTones=null;this.refreshTerrainTint();this.terrain.refreshBoundingInfo();this.skirt.dispose();this.buildSkirt();
  if(this.water){this.water.position.y=this.state.water;this.updateWaterBed(bounds);}
  if(this.groundDetails){const d=this.groundDetails;for(const a of d.anchors){if(a.x<bounds.minX||a.x>bounds.maxX||a.z<bounds.minZ||a.z>bounds.maxZ)continue;const dy=C.heightAt(a.x,a.z,this.state)-a.y;for(let i=a.start;i<a.start+a.count;i++)d.positions[i*3+1]=d.base[i*3+1]+dy;}d.mesh.updateVerticesData(B.VertexBuffer.PositionKind,d.positions);d.mesh.refreshBoundingInfo();}
  for(const e of this.state.entities){const v=this.visuals.get(e.id),r=C.objectRadius(e);if(v&&!C.ELEMENTS[e.type].creature&&e.x+r>=bounds.minX&&e.x-r<=bounds.maxX&&e.z+r>=bounds.minZ&&e.z-r<=bounds.maxZ){v.localTerrainRevision=this.state.terrainRevision;v.root.position.y=C.heightAt(e.x,e.z,this.state);if(C.ELEMENTS[e.type].category==='plants')this.updatePlant(v);else this.fitDecoration(v);}}
  this.refreshReflectionList();
 }

 buildWater(){
  B.Effect.ShadersStore.terrariumWaterVertexShader='precision highp float; attribute vec3 position; uniform mat4 worldViewProjection; uniform mat4 world; varying vec3 vWorld; void main(){vWorld=(world*vec4(position,1.)).xyz; gl_Position=worldViewProjection*vec4(position,1.);}';
  B.Effect.ShadersStore.terrariumWaterFragmentShader=`precision highp float;
varying vec3 vWorld;
uniform mat4 reflectionViewProjection;
uniform sampler2D pondReflection,terrainHeights;
uniform float reflectionEnabled,time,brightness,waterLevel,outputGamma;
uniform vec3 cameraPosition,lightDirection,impacts[6],pondWind;
uniform vec2 terrainSpan;
void main(){
  vec2 p=vWorld.xz;
  vec4 heightSample=texture2D(terrainHeights,(p/terrainSpan)*(95./96.)+.5);
  float floorY=(heightSample.r*65280.+heightSample.g*255.)/65535.*3.2;
  float depth=max(0.,waterLevel-floorY);
  vec2 dir=pondWind.xy;
  vec2 crossWave=vec2(-dir.y,dir.x);
  float along=dot(p,dir),across=dot(p,crossWave);
  vec2 slope=dir*cos(along*6.-time*.85)*.035+crossWave*sin(across*9.-time*.39)*.016;
  slope*=pondWind.z*smoothstep(0.,.09,depth);
  float crest=0.;
  for(int i=0;i<6;i++){
    float age=impacts[i].z;
    if(age>=1.)continue;
    vec2 radial=p-impacts[i].xy;
    float r=length(radial);
    // The wave slows in the shallows. Short waves fade before the wider wake.
    float wave=r-age*mix(.52,.89,smoothstep(0.,.19,depth));
    // Weaken the wave as it spreads and enters the shallows.
    float amplitude=exp(-wave*wave*165.)*(1.-age)*smoothstep(0.,.06,depth)/(1.+3.*r);
    float wake=wave+.105;
    float trailing=exp(-wake*wake*130.)*(1.-age)*(1.-age)*smoothstep(0.,.08,depth);
    slope+=radial/max(.01,r)*(sin(wave*57.)*amplitude*.24+sin(wake*45.)*trailing*.065);
    crest+=max(0.,cos(wave*57.))*amplitude;
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 view=normalize(cameraPosition-vWorld);
  float cosine=max(0.,dot(view,n));
  float f=.020+.98*pow(1.-cosine,5.);
  vec3 reflected=reflect(-view,n);
  vec3 sky=mix(vec3(.28,.42,.40),vec3(.84,1.04,1.18),smoothstep(.1,.86,reflected.y));
  vec4 clip=reflectionViewProjection*vec4(vWorld,1.);
  vec2 uv=clip.xy/max(.0001,clip.w)*vec2(.5,-.5)+.5+slope*.04;
  sky=mix(sky,texture2D(pondReflection,clamp(uv,vec2(0.),vec2(1.))).rgb,reflectionEnabled*.78);
  float path=depth/max(.48,cosine);
  float extinction=1.-exp(-path*3.4);
  vec3 scatter=mix(vec3(.19,.42,.36),vec3(.024,.17,.19),extinction);
  float spec=pow(max(0.,dot(n,normalize(view+lightDirection))),140.)*1.7;
  float opacity=clamp(.12+extinction*.72+f*.38,.10,.94);
  vec3 c=mix(scatter,sky,f/opacity)+vec3(spec+crest*.12);
  vec3 linearColor=max(vec3(0.),c*brightness);
  gl_FragColor=vec4(mix(linearColor,pow(linearColor,vec3(1./2.2)),outputGamma),opacity);
}`;
  this.rippleData=new Float32Array(18);
  for(let i=2;i<18;i+=3)this.rippleData[i]=1;
  this.rippleIndex=0;
  if(!this.waterMaterial)this.waterMaterial=new B.ShaderMaterial('clear depth tinted pond',this.scene,{vertex:'terrariumWater',fragment:'terrariumWater'},{attributes:['position'],uniforms:['worldViewProjection','world','time','brightness','cameraPosition','waterLevel','outputGamma','terrainSpan','reflectionViewProjection','reflectionEnabled','impacts','lightDirection','pondWind'],samplers:['terrainHeights','pondReflection'],needAlphaBlending:true});if(!this.emptyReflection){this.emptyReflection=B.RawTexture.CreateRGBATexture(new Uint8Array([128,148,132,255]),1,1,this.scene);this.emptyReflection.gammaSpace=false;}this.waterMaterial.setTexture('pondReflection',this.pondReflection||this.emptyReflection);this.waterMaterial.setFloat('reflectionEnabled',this.pondReflection?1:0);this.waterMaterial.setMatrix('reflectionViewProjection',this.reflectionMatrix||B.Matrix.Identity());this.waterMaterial.backFaceCulling=false;this.waterMaterial.disableDepthWrite=true;this.waterMaterial.setFloat('outputGamma',this.scene.imageProcessingConfiguration.applyByPostProcess?0:1);this.waterMaterial.setFloat('time',0);this.waterMaterial.setArray3('impacts',this.rippleData);this.waterMaterial.setVector3('lightDirection',this.sun.direction.scale(-1));this.waterMaterial.setFloat('brightness',1);this.waterMaterial.setFloat('waterLevel',this.state.water);this.updateWaterBed();
  this.water=B.MeshBuilder.CreateDisc('pond surface',{radius:C.RADIUS-.025,tessellation:128},this.scene);this.water.rotation.x=Math.PI/2;this.water.position.y=this.state.water;const spec=C.vesselSpec(this.state);this.water.scaling.set(spec.x,spec.z,1);this.water.material=this.waterMaterial;this.water.isPickable=false;this.water.renderingGroupId=1;
 }
 updateWaterBed(bounds=null){const spec=C.vesselSpec(this.state),size=96,data=this.waterHeightData||(this.waterHeightData=new Uint8Array(size*size*4)),spanX=10.08*spec.x,spanZ=10.08*spec.z,minX=bounds?C.clamp(Math.floor((bounds.minX/spanX+.5)*(size-1))-1,0,size-1):0,maxX=bounds?C.clamp(Math.ceil((bounds.maxX/spanX+.5)*(size-1))+1,0,size-1):size-1,minZ=bounds?C.clamp(Math.floor((bounds.minZ/spanZ+.5)*(size-1))-1,0,size-1):0,maxZ=bounds?C.clamp(Math.ceil((bounds.maxZ/spanZ+.5)*(size-1))+1,0,size-1):size-1;for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){const h=C.clamp(C.heightAt((x/(size-1)-.5)*10.08*spec.x,(z/(size-1)-.5)*10.08*spec.z,this.state)/3.2),packed=Math.round(h*65535),i=(z*size+x)*4;data[i]=packed>>8;data[i+1]=packed&255;data[i+3]=255;}if(!this.waterHeightTexture){this.waterHeightTexture=B.RawTexture.CreateRGBATexture(data,size,size,this.scene,false,false,B.Texture.BILINEAR_SAMPLINGMODE);this.waterHeightTexture.gammaSpace=false;this.waterHeightTexture.wrapU=this.waterHeightTexture.wrapV=B.Texture.CLAMP_ADDRESSMODE;}else this.waterHeightTexture.update(data);this.waterMaterial?.setTexture('terrainHeights',this.waterHeightTexture);this.waterMaterial?.setVector2('terrainSpan',new B.Vector2(10.08*spec.x,10.08*spec.z));}
 addEntity(e,detail=null){const def=C.ELEMENTS[e.type];if(def.creature)return C.WILDLIFE_ENABLED?this.makeCreature(e):null;detail=detail||this.qualityFor(e);const source=this.template(e.type,e.variant,detail),unique=source.metadata?.roots?.length||['moss','succulent'].includes(e.type)||e.type==='tree'&&((e.pruning??1)<1||e.branchPruning?.some(n=>n<1)),mesh=unique?source.clone(e.type+'-'+e.id):source.createInstance(e.type+'-'+e.id);if(unique)mesh.makeGeometryUnique();mesh.isVisible=true;mesh.isPickable=true;mesh.position=new V(e.x,C.heightAt(e.x,e.z,this.state),e.z);mesh.rotation.y=e.rotation;mesh.metadata={entityId:e.id};this.shadow.addShadowCaster(mesh);const v={root:mesh,entity:e,source,detail,localTerrainRevision:this.state.terrainRevision,baseRotation:e.rotation};this.contactDirty=true;this.visuals.set(e.id,v);if(def.category==='plants')this.updatePlant(v);else this.fitDecoration(v);this.renderDirty=true;return v;}

 updatePlant(v,growth=v.displayGrowth??v.entity.growth){
  const e=v.entity,source=v.source||this.template(e.type,e.variant);source.plantEnvelope??=plantEnvelope(source.getVerticesData(B.VertexBuffer.PositionKind));
  if(e.type==='tree'){
   const pruning=Math.floor((e.pruning??1)*100+.000001)/100,branchKey=JSON.stringify((e.branchPruning||[]).map(n=>Math.floor(n*100)/100));
   if((v.pruning!==pruning||v.branchKey!==branchKey)&&(pruning<1||e.branchPruning?.some(n=>n<1)||v.pruning<1||v.branchKey&&v.branchKey!=='[]')){if(v.root.getClassName()==='InstancedMesh'){const old=v.root,mesh=source.clone(e.type+'-'+e.id);mesh.makeGeometryUnique();mesh.position.copyFrom(old.position);mesh.rotation.copyFrom(old.rotation);mesh.scaling.copyFrom(old.scaling);mesh.isVisible=true;mesh.isPickable=true;mesh.metadata={entityId:e.id};this.shadow.removeShadowCaster(old);old.dispose();this.shadow.addShadowCaster(mesh);v.root=mesh;}const positions=bonsaiPositions(source.getVerticesData(B.VertexBuffer.PositionKind),pruning,source.metadata?.branches,e.branchPruning),normals=[];B.VertexData.ComputeNormals(positions,v.root.getIndices(),normals);v.root.setVerticesData(B.VertexBuffer.PositionKind,positions,true);const organSource=source.getVerticesData('verdantOrgan');if(organSource){const anchors=new Float32Array(organSource.length/4*3),organs=new Float32Array(organSource);for(let i=0;i<anchors.length/3;i++)for(let k=0;k<3;k++)anchors[i*3+k]=organSource[i*4+k];const deformed=bonsaiPositions(anchors,pruning,source.metadata?.branches,e.branchPruning);for(let i=0;i<anchors.length/3;i++)for(let k=0;k<3;k++)organs[i*4+k]=deformed[i*3+k];v.root.setVerticesData('verdantOrgan',organs,true,4);}v.root.setVerticesData(B.VertexBuffer.NormalKind,normals,true);v.root.refreshBoundingInfo();v.envelope=plantEnvelope(positions);v.pruning=pruning;v.branchKey=branchKey;v.plantFit=null;}v.pruning=pruning;v.branchKey=branchKey;
  }
  // Placement previews reuse a mesh across multiple specimen IDs.
  if(v.variationId!==e.id||v.variationSeed!==this.state.seed){
   v.variationId=e.id;v.variationSeed=this.state.seed;
   v.variation=(C.hash(this.state.seed+' specimen '+e.id)%1000)/1000;
  }
  const variation=v.variation,fit=(.82+e.health*.18)*(.98+variation*.04),sx=e.scale*growth*fit,sy=e.scale*growth*(.73+e.health*.27)*(1.025-variation*.05),p=v.root.position,roll=v.root.rotation.z;
  const roots=source.metadata?.roots;
  if(roots?.length){
   const key=this.surfaceSerial+':'+p.y+':'+(v.localTerrainRevision??this.state.terrainRevision)+':'+e.x+':'+e.z+':'+e.scale+':'+e.rotation+':'+Math.round(growth*20)+':'+Math.round(e.health*20)+':'+Math.round(roll*200);
   if(v.rootKey!==key){
    const base=source.getVerticesData(B.VertexBuffer.PositionKind),positions=v.rootPositions||(v.rootPositions=new Float32Array(base)),co=Math.cos(e.rotation),sn=Math.sin(e.rotation),cr=Math.cos(roll),sr=Math.sin(roll),ax=sx,ay=Math.max(.001,sy),corners=[];
    for(const root of roots){const rx=root.x*ax*cr,rz=root.z*ax,x=p.x+rx*co+rz*sn,z=p.z-rx*sn+rz*co,offset=C.clamp((C.heightAt(x,z,this.state)-p.y-root.x*ax*sr)/(ay*cr),-.6/ay,.6/ay);for(let i=root.start;i<root.start+root.count;i++)positions[i*3+1]=base[i*3+1]+offset;const b=root.bounds;for(const x of[b[0],b[3]])for(const y of[b[1],b[4]])for(const z of[b[2],b[5]])corners.push(x,y+offset,z);}
    // Each complete stem/leaf cluster translates rigidly, preserving normals.
    if(v.rootKey===undefined)v.root.setVerticesData(B.VertexBuffer.PositionKind,positions,true);else v.root.updateVerticesData(B.VertexBuffer.PositionKind,positions);
    // Leaves must follow their stem's ground offset too, or the shader would
    // bend them from a point that no longer lies on the stem.
    const organs=source.getVerticesData('verdantOrgan');if(organs){const moved=v.rootOrgans||(v.rootOrgans=new Float32Array(organs));for(const root of roots){const offset=positions[root.start*3+1]-base[root.start*3+1];for(let i=root.start;i<root.start+root.count;i++)if(organs[i*4+3]>=0)moved[i*4+1]=organs[i*4+1]+offset;}if(v.rootKey===undefined)v.root.setVerticesData('verdantOrgan',moved,true,4);else v.root.updateVerticesData('verdantOrgan',moved);}
    v.root.refreshBoundingInfo();v.envelope=plantEnvelope(corners);v.plantFit=null;v.rootKey=key;
   }
  }
  if(['moss','succulent'].includes(e.type)){
   // Growth multiplies both the horizontal and vertical axes. A local slope
   // therefore needs new vertices only when the ground, pose, or health changes.
   const health=Math.round(e.health*20)/20,key=this.surfaceSerial+':'+p.y+':'+health+':'+(v.localTerrainRevision??this.state.terrainRevision)+':'+e.x+':'+e.z+':'+e.scale+':'+e.rotation;
   if(v.conformKey!==key){const positions=new Float32Array(source.getVerticesData(B.VertexBuffer.PositionKind)),R=Math.max(.2,e.scale*.5),dx=(C.heightAt(e.x+R,e.z,this.state)-C.heightAt(e.x-R,e.z,this.state))/(2*R),dz=(C.heightAt(e.x,e.z+R,this.state)-C.heightAt(e.x,e.z-R,this.state))/(2*R),co=Math.cos(e.rotation),sn=Math.sin(e.rotation),ratio=(.82+health*.18)/(.73+health*.27),bound=.22/Math.max(.1,e.scale);for(let i=0;i<positions.length;i+=3){const x=positions[i]*co+positions[i+2]*sn,z=-positions[i]*sn+positions[i+2]*co;positions[i+1]+=C.clamp((x*dx+z*dz)*ratio,-bound,bound);}const normals=[];B.VertexData.ComputeNormals(positions,v.root.getIndices(),normals);v.root.setVerticesData(B.VertexBuffer.PositionKind,positions,true);v.root.setVerticesData(B.VertexBuffer.NormalKind,normals,true);v.root.refreshBoundingInfo();v.envelope=plantEnvelope(positions);v.plantFit=null;v.conformKey=key;}
  }
  const previous=v.plantFit;
  if(!previous||previous.x!==p.x||previous.y!==p.y||previous.z!==p.z||previous.sx!==sx||previous.sy!==sy||previous.yaw!==e.rotation||previous.roll!==roll){
   let limit=vesselFit(v.envelope||source.plantEnvelope,p.x,p.y,p.z,sx,sy,e.rotation,roll,this.state);
   // Trimming must shrink a constrained bonsai, rather than enlarging its trunk
   // to fill the space that pruning just freed.
   if(e.type==='tree'&&v.pruning<1)limit=Math.min(limit,vesselFit(source.plantEnvelope,p.x,p.y,p.z,sx,sy,e.rotation,roll,this.state));
   v.vesselScale=limit;v.plantFit={x:p.x,y:p.y,z:p.z,sx,sy,yaw:e.rotation,roll};
  }v.root.scaling.set(sx*v.vesselScale,sy*v.vesselScale,sx*v.vesselScale);v.root.metadata.verdantState=[growth,e.phase,Math.max(.1,sx*v.vesselScale),v.droop||0];if(v.root.instancedBuffers)v.root.instancedBuffers.verdantState=new B.Vector4(growth,e.phase,Math.max(.1,sx*v.vesselScale),v.droop||0);
 }
 fitDecoration(v){const e=v.entity,source=v.source||this.template(e.type,e.variant);source.plantEnvelope??=plantEnvelope(source.getVerticesData(B.VertexBuffer.PositionKind));const factor=vesselFit(source.plantEnvelope,e.x,v.root.position.y,e.z,e.scale,e.scale,e.rotation||0,0,this.state);v.root.scaling.setAll(e.scale*factor);}
 refreshPlant(e){this.refreshReflectionList();this.renderDirty=true;const v=this.visuals.get(e.id);if(v&&C.ELEMENTS[e.type].category==='plants')this.updatePlant(v);}
 canPlacePlant(e){
  const y=C.heightAt(e.x,e.z,this.state),variants=e.variant===undefined?[0,1,2]:[e.variant];
  for(const variant of variants){const source=this.template(e.type,variant,'cinematic');source.plantEnvelope??=plantEnvelope(source.getVerticesData(B.VertexBuffer.PositionKind));const envelope=e.type==='tree'&&e.pruning<1&&!e.regrowing?plantEnvelope(bonsaiPositions(source.getVerticesData(B.VertexBuffer.PositionKind),e.pruning)):source.plantEnvelope;
   // Reserve room for healthy mature growth and the strongest wind sway.
   for(const tilt of['fern','flower','grass','clover'].includes(e.type)?[-.05,.05]:[0])if(vesselFit(envelope,e.x,y,e.z,e.scale*1.25,e.scale*1.25,e.rotation||0,tilt,this.state)<1)return{ok:false,reason:'Leave room for this plant’s mature canopy inside the glass. Move inward or choose a smaller size.'};
  }return this.canPlaceObject(e);
 }
 canPlaceObject(e){const room=C.spacing(e,this.state,e.id);if(!room.ok)return room;
  const variants=e.variant===undefined?[0,1,2]:[e.variant],growth=C.ELEMENTS[e.type].category==='plants'?1.18:1,scale=e.scale*growth,y=C.heightAt(e.x,e.z,this.state),matrix=B.Matrix.Compose(new V(scale,scale,scale),B.Quaternion.RotationYawPitchRoll(e.rotation||0,0,0),new V(e.x,y,e.z));
  for(const variant of variants){const box=this.template(e.type,variant).getBoundingInfo().boundingBox,points=box.vectors.map(p=>V.TransformCoordinates(p,matrix)),min=new V(Infinity,Infinity,Infinity),max=new V(-Infinity,-Infinity,-Infinity);for(const p of points){min.minimizeInPlace(p);max.maximizeInPlace(p);}
    if(C.ELEMENTS[e.type].decoration){const spec=C.vesselSpec(this.state);for(const p of points)if(p.y>spec.top-.06||Math.hypot(p.x/spec.x,p.z/spec.z)>C.vesselRadius(p.y,this.state)-.045/Math.min(spec.x,spec.z))return{ok:false,reason:'Leave room for the whole object inside the glass. Move inward or choose a smaller size.'};}
   for(const animal of this.animals){const p=animal.root.position,a=animal.entity,r=C.animalRadius(a)+.04,h=C.animalHeight(a),flight=['bee','butterfly','firefly'].includes(a.type);if(p.y+h<min.y||p.y-(flight?h:0)>max.y)continue;const dx=Math.max(min.x-p.x,p.x-max.x,0),dz=Math.max(min.z-p.z,p.z-max.z,0);if(Math.hypot(dx,dz)<r)return{ok:false,reason:'Leave room beside this animal for the mature plant or object.'};}
  }return{ok:true};
 }
 makeCreature(e){
  if(['bee','frog','bunny'].includes(e.type)&&root.VerdantCreatures){const v=root.VerdantCreatures.create(e,this.scene,{Geometry,material:this.mat,shadow:this.shadow,state:this.state,graphics:root.VerdantGraphics});root.VerdantCreatures.reset(v,this.state,this);this.visuals.set(e.id,v);this.animals.push(v);return v;}
  const rootNode=new B.TransformNode(e.type+'-'+e.id,this.scene),g=new Geometry,m=this.mat;let wings=[];
  if(e.type==='butterfly'){
   g.ellipsoid([0,0,0],[.025,.027,.13],rgb('#5e543d'),6,4);g.tube([-.01,.02,-.1],[-.05,.08,-.17],.005,.003,rgb('#64563c'),4);g.tube([.01,.02,-.1],[.05,.08,-.17],.005,.003,rgb('#64563c'),4);
   for(const side of[-1,1]){const wg=new Geometry,wingColor=rgb(['#d9b06c','#d6c78f','#b0c7b4'][e.variant]);wg.leaf([0,0,-.04],[side*.30,.025,-.22],.115,wingColor,.025);wg.leaf([0,0,.04],[side*.24,.02,.19],.10,wingColor,.018);wg.ellipsoid([side*.18,.025,-.11],[.04,.005,.04],rgb('#786c4b'),7,3);const wing=wg.mesh('butterfly wing',this.scene,m);wing.parent=rootNode;wings.push(wing);}
  }else if(e.type==='snail'){
   g.ellipsoid([0,.065,0],[.12,.065,.31],rgb('#b6af7b'),9,4);g.ellipsoid([0,.23,.04],[.19,.19,.18],rgb('#af8d5f'),12,7);g.ellipsoid([0,.13,-.23],[.09,.08,.11],rgb('#b7b286'),7,4);for(const side of[-1,1]){g.tube([side*.05,.14,-.24],[side*.08,.25,-.32],.009,.005,rgb('#959865'),4);g.ellipsoid([side*.08,.25,-.32],[.014,.014,.014],rgb('#4d5b3e'),5,3);}let prev=null;for(let j=0;j<40;j++){const a=j/39*Math.PI*4.2,r=.14*(1-j/44),p=[Math.cos(a)*r,.23+Math.sin(a)*r,-.125];if(prev)g.tube(prev,p,.012,.011,rgb('#7e623f'),4);prev=p;}
  }else if(e.type==='ladybug'){
   g.ellipsoid([0,.08,0],[.12,.08,.15],rgb('#b7624e'),9,5);g.ellipsoid([0,.08,-.14],[.075,.055,.07],rgb('#454e3e'),7,4);g.tube([0,.16,-.08],[0,.16,.11],.007,.006,rgb('#464d3b'),4);for(const side of[-1,1])for(let j=0;j<3;j++){g.ellipsoid([side*.063,.15,-.055+j*.055],[.021,.009,.021],rgb('#414737'),5,3);g.tube([side*.05,.04,-.08+j*.075],[side*.17,.015,-.1+j*.09],.007,.004,rgb('#515a42'),4);}
  }else{
   g.ellipsoid([0,0,0],[.03,.03,.07],rgb('#6a7748'),6,4);g.ellipsoid([0,.01,-.07],[.025,.025,.025],rgb('#3a4b31'),5,3);const glowMat=this.material('firefly light '+e.id,'#e5df96');glowMat.emissiveColor=color('#e1d987');glowMat.disableLighting=true;const orb=B.MeshBuilder.CreateSphere('firefly lantern',{diameter:.075,segments:6},this.scene);orb.material=glowMat;orb.position.z=.055;orb.parent=rootNode;orb.isPickable=false;
  }
  const body=g.mesh('little '+e.type,this.scene,m);body.parent=rootNode;if(['snail','ladybug'].includes(e.type))this.shadow.addShadowCaster(body);rootNode.position.set(e.x,1.5,e.z);rootNode.scaling.setAll((e.type==='snail'?.95:1.15)*e.scale);const v={root:rootNode,entity:e,wings,parts:{wings},phase:e.phase,time:e.phase,baseX:e.x,baseZ:e.z};root.VerdantCreatures.reset(v,this.state,this);for(const mesh of rootNode.getChildMeshes()){mesh.isPickable=true;mesh.metadata={entityId:e.id};}v.lantern=rootNode.getChildMeshes().find(m=>m.name==='firefly lantern');this.visuals.set(e.id,v);this.animals.push(v);return v;
 }
 disposeVisual(v){for(const mesh of v.root.getChildMeshes())this.shadow.removeShadowCaster(mesh);if(v.root instanceof B.AbstractMesh)this.shadow.removeShadowCaster(v.root);for(const child of v.root.getChildMeshes())if(child.material?.name.startsWith('firefly light'))child.material.dispose();v.root.dispose(false);}
 removeEntity(id){this.contactDirty=true;const marker=this.readyMarkers.get(id);if(marker){marker.dispose();this.readyMarkers.delete(id);}if(this.selectedId===id){this.selectedId=null;this.focus.isVisible=false;}const v=this.visuals.get(id);if(v){this.disposeVisual(v);this.visuals.delete(id);this.animals=this.animals.filter(a=>a!==v);}}
 animate(){
  if(this.animals.length){this.navigationFrame=(this.navigationFrame||0)+1;this.navigationBounds.clear();}
  const t=this.time,s=this.state,spec=C.vesselSpec(s),weather=C.weatherAt(s),active=!s.paused&&!(s.careMode==='pet'&&!s.careState.alive),reduced=this.reducedMotion();this.motionReduced=reduced;this.scene.metadata??={};this.scene.metadata.verdantMotion={time:t,x:weather.windX,z:weather.windZ,wind:reduced?0:(active?weather.wind:0)+(this.gust||0)*1.8};if(Math.abs((this.detailCameraRadius||0)-this.camera.radius)>.6){this.detailCameraRadius=this.camera.radius;this.refreshDetail();}
  // Babylon's delta spans one screen refresh. Battery mode draws every other
  // refresh, so motion advances by the time since the last draw instead.
  const delta=Math.min(this.frameDelta??this.engine.getDeltaTime()/1000,.06),effectDelta=Math.min(this.frameDelta??this.engine.getDeltaTime()/1000,.1);this.waterMaterial.setFloat('outputGamma',this.scene.imageProcessingConfiguration.applyByPostProcess?0:1);this.waveTime=(this.waveTime||0)+(active&&!reduced?effectDelta:0);this.waterMaterial.setFloat('time',reduced?0:this.waveTime);
  this.waterMaterial.setVector3('pondWind',new V(weather.windX,weather.windZ,reduced?0:weather.wind));
  this.waterMaterial.setVector3('cameraPosition',this.camera.position);this.waterMaterial.setFloat('brightness',(1-this.night*.78)*(.55+s.sun*.72)*weather.light);this.waterMaterial.setFloat('waterLevel',s.water);if(this.pondReflection){this.pondReflection.mirrorPlane.d=s.water;this.waterMaterial.setMatrix('reflectionViewProjection',this.reflectionMatrix||B.Matrix.Identity());}this.water.position.y=s.water;
  if(active)this.animTime=(this.animTime||0)+Math.min(this.frameDelta??this.engine.getDeltaTime()/1000,.05)*Math.sqrt(s.speed);const at=this.animTime||0;
  if(this.lastTerrainRevision!==s.terrainRevision)this.refreshTerrain();
  if(this.slowOrbit&&!reduced)this.camera.alpha+=delta*.055;
  this.animateCare(delta,reduced);
  this.scene.metadata.seasons=C.atmosphere(s,weather);
  this.wilds?.animate(delta,weather,active,reduced);
  for(const e of s.entities){
   if(C.ELEMENTS[e.type].category!=='plants')continue;
   const v=this.visuals.get(e.id);
   if(!v)continue;
   const last=v.displayGrowth??e.growth;
   if(v.bloom&&!reduced){
    // Ease the accelerated practice bloom from its last displayed size.
    // Rendering never changes ripeness, the clock or the player's save.
    const u=C.clamp((v.bloom.elapsed+=effectDelta)/1.65);
    v.displayGrowth=v.bloom.from+(e.growth-v.bloom.from)*u*u*(3-2*u);
    if(u===1)v.bloom=null;
   }else{
    v.bloom=null;
    v.displayGrowth=reduced||Math.abs(e.growth-last)<.0001?e.growth:last+(e.growth-last)*(1-Math.exp(-delta*(v.emerging?2.4:10)));
   }
   if(v.emerging&&Math.abs(e.growth-v.displayGrowth)<.01)v.emerging=false;
   // Wind and touch run in the vertex shader. A resting plant needs no
   // new geometry, growth uniforms or world matrix between simulation ticks.
   if(e.type!=='tree'&&v.displayGrowth===v.drawGrowth&&e.health===v.drawHealth&&v.droop===v.drawDroop&&
      e.scale===v.drawScale&&e.rotation===v.drawRotation&&e.x===v.drawX&&e.z===v.drawZ&&v.drawTerrain===s.terrainRevision)continue;
   v.root.rotation.z=0;
   this.updatePlant(v);
   v.drawGrowth=v.displayGrowth;v.drawHealth=e.health;v.drawDroop=v.droop;
   v.drawScale=e.scale;v.drawRotation=e.rotation;v.drawX=e.x;v.drawZ=e.z;v.drawTerrain=s.terrainRevision;
  }
  for(const v of this.animals)root.VerdantCreatures.animate(v,delta,s,this);
  if(this.animals.length)C.setAnimalPositions(s,this.animals.map(v=>({id:v.entity.id,x:v.root.position.x,y:v.root.position.y,z:v.root.position.z})));

  this.animateRain(effectDelta,weather,spec,active,reduced);
  for(const e of s.entities){if(this.selectedId===e.id&&C.isReady(e)&&!(s.careMode==='pet'&&!s.careState.alive)){let marker=this.readyMarkers.get(e.id);if(!marker){marker=this.readySource.createInstance('seeds ready '+e.id);marker.isVisible=true;marker.isPickable=false;this.readyMarkers.set(e.id,marker);}marker.isVisible=this.selectedId===e.id&&!(document.body.classList.contains?.('ui-hidden')||false);marker.position.set(e.x,C.heightAt(e.x,e.z,s)+.05,e.z);marker.scaling.setAll(.80+(reduced?0:Math.sin(t*1.7+e.phase)*.08));}else if(this.readyMarkers.has(e.id)){this.readyMarkers.get(e.id).dispose();this.readyMarkers.delete(e.id);}}
  if(this.selectedId){const e=s.entities.find(e=>e.id===this.selectedId),v=this.visuals.get(this.selectedId);if(e&&v){this.focus.isVisible=!(document.body.classList.contains?.('ui-hidden')||false);this.focus.position.set(v.root.position.x,C.heightAt(v.root.position.x,v.root.position.z,s)+.055,v.root.position.z);}else this.focus.isVisible=false;}
  if(this.contactDirty||t-(this.lastTerrainRefresh||0)>.6&&(this.lastSoil!==s.soil||this.lastWaterTint!==s.water||this.lastSeason!==C.season(s).name))this.refreshTerrainTint();
  if(this.closeupId){const v=this.visuals.get(this.closeupId);if(v&&C.ELEMENTS[v.entity.type].creature)this.camera.setTarget(v.root.position.add(this.closeupOffset),false,false,true);else if(v){v.root.computeWorldMatrix(true);const box=v.root.getBoundingInfo().boundingBox,size=box.extendSizeWorld.length()*2,old=this.closeupBounds;if(!old||V.Distance(box.centerWorld,old.center)>.025||Math.abs(size/Math.max(.001,old.size)-1)>.04)this.lookCloser(this.closeupId,true);}}
  if(this.brush.isVisible&&!reduced)this.brush.rotation.y=t*.15;this.updateClimate(false,weather);
 }
 animateRain(dt,weather,spec,active,reduced){
  const s=this.state,shower=this.raining>0;
  this.raining=Math.max(0,this.raining-dt);
  const amount=reduced?0:shower?1:active?weather.rain:0;
  if(amount>0)this.wilds?.scanRain();
  if(this.splash){
    this.splash.age+=dt;
    if(this.splash.age>.5||reduced)this.splash=null;
  }
  this.scene.metadata??={};this.scene.metadata.leafImpact=this.splash;
  for(let i=2;i<this.rippleData.length;i+=3){
    this.rippleData[i]=reduced?1:Math.min(1,this.rippleData[i]+dt);
  }
  for(let j=0;j<this.rain.length;j++){
    const drop=this.rain[j];
    if(reduced||!active&&!shower){drop.isVisible=false;continue;}
    if(!drop.isVisible){
      if(j>=amount*this.rain.length)continue;
      const angle=Math.random()*TAU,r=Math.sqrt(Math.random())*Math.min(4.72,C.vesselRadius(spec.top,s)-.14);
      drop.position.set(Math.cos(angle)*r*spec.x,spec.top+.1+Math.random()*1.15,Math.sin(angle)*r*spec.z);
      // Aim part of the practice mist over the plant in the close-up.
      // Reuse the existing drops and the same collision/drag simulation.
      if(shower&&this.growthView&&j%4===0){
        const p=this.growthView,span=.58*Math.sqrt(Math.random());
        drop.position.x=p.x+span*Math.cos(angle);
        drop.position.z=p.z+span*Math.sin(angle);
      }
      drop.fallSpeed=1.4+Math.random()*2.2;
      drop.scaling.x=drop.scaling.z=shower?.68:1;
      drop.dripping=false;
      drop.isVisible=true;
    }
    // Exact integral of acceleration under linear drag. Resolve the tip
    // against whichever surface it reaches first, including a raised bank.
    // Drops arriving from above the emitter have already reached terminal speed.
    const before=drop.position.y-.09*drop.scaling.y;
    const terminal=6.4,k=2.2,aboveCloud=drop.position.y>spec.top+1.25;
    const v0=aboveCloud?terminal:(drop.fallSpeed??terminal),decay=Math.exp(-k*dt);
    drop.fallSpeed=terminal+(v0-terminal)*decay;
    drop.position.y-=terminal*dt+(v0-terminal)*(1-decay)/k;
    const drift=.32*weather.wind;
    const dx=drift*weather.windX,dz=drift*weather.windZ;
    drop.position.x+=dx*dt;
    drop.position.z+=dz*dt;
    drop.rotation.z=Math.atan2(dx,drop.fallSpeed);
    drop.rotation.x=-Math.atan2(dz,Math.hypot(drop.fallSpeed,dx));
    drop.scaling.y=drop.fallSpeed*(shower?.073:1/7);
    const {x,y,z}=drop.position;
    if(!C.insideFootprint(x,z,s,.08)||Math.hypot(x/spec.x,z/spec.z)>C.vesselRadius(y,s)-.04){drop.isVisible=false;continue;}
    const bed=C.heightAt(x,z,s);
    const tip=y-.09*drop.scaling.y;
    const leaf=!drop.dripping&&this.wilds?.intercept(x,z,before,tip);
    if(leaf&&leaf.y>Math.max(bed,s.water)){
      if(!this.splash||this.splash.age>.15)this.splash={x:leaf.x,y:leaf.y,z:leaf.z,age:0};
      // Some drops stick. Heavier ones run off the blade with little of
      // their original downward momentum and can still hit the pond below.
      if(j%3!==0){drop.isVisible=false;continue;}
      drop.dripping=true;drop.fallSpeed=.28;drop.scaling.y=.04;
      drop.position.set(leaf.x,leaf.y,leaf.z);
      continue;
    }
    if(tip<=Math.max(bed,s.water)){
      if(bed<s.water){
        const i=this.rippleIndex*3;
        this.rippleData[i]=x;this.rippleData[i+1]=z;this.rippleData[i+2]=0;
        this.rippleIndex=(this.rippleIndex+1)%6;
      }
      drop.isVisible=false;
    }
  }
  this.waterMaterial.setArray3('impacts',this.rippleData);
 }
 updateClimate(force=false,weather=C.weatherAt(this.state)){
  const h=C.visualHour(this.state),elevation=Math.sin((h-6)*Math.PI/12);
  const dusk=C.clamp((.22-elevation)/.44),night=dusk*dusk*(3-2*dusk),processing=!!this.scene.imageProcessingConfiguration.applyByPostProcess;
  if(!force&&Math.abs(night-this.night)<.008&&Math.abs(h-(this.lastVisualHour||0))<.08&&this.lastWeather===weather.kind&&this.lastSun===this.state.sun&&Math.abs(this.lastWeatherLight-weather.light)<.003&&this.lastPostProcessing===processing&&this.lastClimateDay===this.state.day)return;
  this.lastClimateDay=this.state.day;this.lastVisualHour=h;this.renderDirty=true;this.lastWeather=weather.kind;this.lastSun=this.state.sun;this.lastWeatherLight=weather.light;this.lastPostProcessing=processing;this.night=night;
  const bg=B.Color3.Lerp(color('#ecede4'),color('#1c2d24'),night),stage=root.VerdantGraphics?.stageColor?.(this,bg)||{scene:processing?bg.toLinearSpace():bg,display:bg};this.scene.clearColor=new B.Color4(stage.scene.r,stage.scene.g,stage.scene.b,1);this.floor.material.diffuseColor=bg;this.floor.material.emissiveColor=bg;this.stageDisplay=stage.display.toHexString();document.documentElement?.style?.setProperty?.('--stage',this.stageDisplay);document.querySelector?.('meta[name=theme-color]')?.setAttribute('content',this.stageDisplay);
  // Direct light is warm at low altitude. Clouds scatter it into a cooler
  // sky fill. The moon follows the opposite arc, continuous across midnight.
  const altitude=Math.abs(elevation),cloud=1-weather.light,warm=(1-night)*(1-altitude)**3;
  this.hemi.intensity=(.54+cloud*.84)*(1-night*.42);
  this.hemi.diffuse=B.Color3.Lerp(color('#d6e9ff'),color('#9abaff'),night);
  this.hemi.groundColor=color('#887054');
  this.fill.intensity=.14-night*.09;
  this.scene.environmentIntensity=.84*(1-night*.58);
  this.sun.intensity=(3.95*(1-night)*(.38+altitude*.62)+1.05*night)*(.46+this.state.sun*.83)*weather.light**1.7;
  const sunlight=B.Color3.Lerp(color('#ffeed0'),color('#ff9457'),warm);
  this.sun.diffuse=B.Color3.Lerp(sunlight,color('#81b1ff'),night);
  this.shadow.darkness=.12+cloud*.66+night*.12;
  // A lower winter sun lengthens the midday shadow. Tropical and
  // desert vessels stay closer to the equatorial path.
  const tilt=Math.cos((this.state.day+this.state.clock/24-9)*TAU/24)*(this.state.biome==='woodland'?.18:.04);
  const east=Math.cos((h-6)*Math.PI/12);
  this.sun.direction=new V(east*1.65*(1-night*2)+.2,-(.28+(.72+tilt)*altitude),.46-tilt*.65).normalize();
  this.sun.position=this.sun.direction.scale(-16);
  this.waterMaterial.setVector3('lightDirection',this.sun.direction.scale(-1));
  document.body.classList.toggle('night-ui',night>.53);
 }
 mist(){this.raining=4;this.mistFog=1;this.ventClear=0;this.renderDirty=true;}
 vent(){this.gust=1;this.mistFog=0;this.ventClear=5;this.renderDirty=true;}
 // Wilting follows the same local soil moisture, species preference and
 // health that drive growth, so care visibly changes what the simulation sees.
 careTargets(){
  const s=this.state,dead=s.careMode==='pet'&&!s.careState.alive,pet=s.careMode==='pet'?C.clamp((.42-s.careState.water)*2.2):0;
  const conditions=C.plantConditions(s);
  for(const e of s.entities){const def=C.ELEMENTS[e.type],v=this.visuals.get(e.id);if(!v||def.category!=='plants')continue;const c=conditions.get(e.id);v.droopTarget=dead?1:C.clamp(Math.max((def.water-c.moisture-.06)*2.6,pet,(.78-e.health)*1.6));}
 }
 animateCare(delta,reduced){
  const s=this.state;if(this.time-(this.lastCareCheck??-1)>.4||this.lastCareSoil!==s.soil||this.lastCareWater!==s.careState?.water){this.lastCareCheck=this.time;this.lastCareSoil=s.soil;this.lastCareWater=s.careState?.water;this.careTargets();}
  // Leaves recover turgor within seconds of water and lose it slowly.
  for(const v of this.visuals.values()){if(v.droopTarget===undefined)continue;const now=v.droop??v.droopTarget,next=reduced?v.droopTarget:now+(v.droopTarget-now)*Math.min(1,delta*(v.droopTarget<now?1.8:.45));if(Math.abs(next-now)>1e-4)this.renderDirty=true;v.droop=Math.abs(next-v.droopTarget)<1e-3?v.droopTarget:next;}
  if(this.gust>0){this.gust=reduced?0:this.gust*Math.exp(-delta/1.4);if(this.gust<.01)this.gust=0;this.renderDirty=true;}
  // A damped spring gives touched foliage one soft overshoot before it settles.
  const t=this.touch;if(t){if(reduced)t.value=t.velocity=0;else{for(let i=0,n=Math.max(1,Math.ceil(delta/.016));i<n;i++){const dt=delta/n;t.velocity+=(40*(t.target-t.value)-7*t.velocity)*dt;t.value+=t.velocity*dt;}if(t.target||Math.abs(t.value)>1e-3||Math.abs(t.velocity)>1e-3)this.renderDirty=true;else t.value=t.velocity=0;}this.scene.metadata.verdantTouch={x:t.x,z:t.z,radius:.95,strength:C.clamp(t.value,-1.2,1.6)};}
  // Warm, wet soil fogs the glass. Misting beads it at once; venting clears it.
  if(this.condensation){const humid=C.clamp((s.moisture-.6)*1.6)*.5;this.mistFog=(this.mistFog||0)*Math.exp(-delta/16);this.ventClear=Math.max(0,(this.ventClear||0)-delta);const target=Math.min(1,(this.ventClear>0?0:humid)+this.mistFog*.8),level=this.condensationLevel??target,next=reduced?target:level+(target-level)*Math.min(1,delta*(target>level?1.4:this.ventClear>0?2.2:.35));if(Math.abs(next-level)>1e-3)this.renderDirty=true;this.condensationLevel=next;this.condensation.material.alpha=next*.54;this.condensation.isVisible=next>.015&&s.glassVisible!==false;}
 }
 // The first plant whose stem axis the pointer ray passes through, and the
 // point where it does, so brushing parts the leaves under the pointer rather
 // than the soil visible behind them.
 foliageAt(clientX,clientY){
  const rect=this.canvas.getBoundingClientRect(),ray=this.scene.createPickingRay(clientX-rect.left,clientY-rect.top,B.Matrix.Identity(),this.camera),o=ray.origin,d=ray.direction,flat=d.x*d.x+d.z*d.z;if(flat<1e-6)return null;let best=null;
  for(const v of this.visuals.values()){const e=v.entity;if(C.ELEMENTS[e.type].category!=='plants')continue;const box=v.root.getBoundingInfo().boundingBox,base=v.root.position,reach=Math.max(.22,Math.min(box.extendSizeWorld.x,box.extendSizeWorld.z)),t=Math.max(0,((base.x-o.x)*d.x+(base.z-o.z)*d.z)/flat),x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<base.y-.1||y>box.maximumWorld.y+.1||Math.hypot(x-base.x,z-base.z)>reach)continue;if(!best||t<best.t)best={t,x,z};}
  return best&&{x:best.x,z:best.z};
 }
 plantNear(x,z,radius){for(const v of this.visuals.values()){const e=v.entity;if(C.ELEMENTS[e.type].category==='plants'&&Math.hypot(e.x-x,e.z-z)<radius+.6*(e.scale||1))return v;}return null;}
 brushFoliage(p){const t=this.touch||(this.touch={x:0,z:0,value:0,velocity:0,target:0});if(!p||this.reducedMotion()){t.target=0;return;}const near=this.plantNear(p.x,p.z,.5);t.target=near?.55:0;if(near||Math.abs(t.value)<.03){t.x=p.x;t.z=p.z;}this.renderDirty=true;}
 nudge(id,strength=1){const e=this.state.entities.find(e=>e.id===id);if(!e||C.ELEMENTS[e.type]?.category!=='plants'||this.reducedMotion())return;const t=this.touch||(this.touch={x:0,z:0,value:0,velocity:0,target:0}),a=Math.random()*TAU;t.x=e.x+Math.cos(a)*.3;t.z=e.z+Math.sin(a)*.3;t.velocity+=5*strength;this.renderDirty=true;}
 bloomSeedling(id){
  const v=this.visuals.get(id);
  if(!v||this.growthView?.id!==id||this.reducedMotion())return;
  v.bloom={from:v.displayGrowth??v.entity.growth,elapsed:0};
 }
 sprout(id){const v=this.visuals.get(id);if(!v||this.reducedMotion())return;v.displayGrowth=(v.entity.growth||.2)*.12;v.emerging=true;this.nudge(id,.45);}
 pointAt(clientX,clientY){const rect=this.canvas.getBoundingClientRect();const hit=this.scene.pick(clientX-rect.left,clientY-rect.top,m=>m===this.terrain);if(!hit?.hit)return null;hit.pickedPoint.y=C.heightAt(hit.pickedPoint.x,hit.pickedPoint.z,this.state);return hit.pickedPoint;}
 showBrush(p,type,radius){this.renderDirty=true;if(!p){this.brush.isVisible=false;if(this.preview)this.preview.isVisible=false;if(this.matureGhost)this.matureGhost.isVisible=false;return;}this.brush.isVisible=true;const r=['raise','lower','smooth','pond'].includes(type)?radius:.38;this.brush.scaling.set(r*2.5,1,r*2.5);this.brush.position.set(p.x,Math.max(p.y??C.heightAt(p.x,p.z,this.state),this.state.water)+.025,p.z);}
 pickBranch(clientX,clientY,id){const rect=this.canvas.getBoundingClientRect(),hit=this.scene.pick(clientX-rect.left,clientY-rect.top,m=>m.metadata?.entityId!==undefined);if(!hit?.hit||hit.pickedMesh.metadata.entityId!==id)return null;const visual=this.visuals.get(id),indices=hit.pickedMesh.getIndices(),vertices=indices?.slice(hit.faceId*3,hit.faceId*3+3);return visual?.source.metadata?.branches?.find(b=>vertices?.some(i=>i>=b.start&&i<b.start+b.count))?.id??null;}
 pickEntity(clientX,clientY){const rect=this.canvas.getBoundingClientRect();const hit=this.scene.pick(clientX-rect.left,clientY-rect.top,m=>m.metadata?.entityId!==undefined);return hit?.hit?hit.pickedMesh.metadata.entityId:null;}
 projectSite(e,canopy=false){
  const w=window.innerWidth,h=window.innerHeight,v=this.camera.viewport.toGlobal(w,h);
  const view=new B.Viewport(v.x,h-v.y-v.height,v.width,v.height);
  const point=new V(e.x,C.heightAt(e.x,e.z,this.state)+.045,e.z);
  const p=V.Project(point,B.Matrix.IdentityReadOnly,this.scene.getTransformMatrix(),view);
  if(canopy&&this.brush.isVisible&&(e.type==='raise'||this.matureGhost?.isVisible)){
    // Project the same world-space radius as the ground brush. The pin and
    // footprint stay legible when a slope hides the lower half of the brush.
    const radius=this.brush.scaling.x*.4,a=this.camera.alpha;
    point.x+=radius*Math.sin(a);point.z-=radius*Math.cos(a);
    const edge=V.Project(point,B.Matrix.IdentityReadOnly,this.scene.getTransformMatrix(),view);
    p.width=Math.max(1,Math.round(2*Math.abs(edge.x-p.x)));
    p.height=Math.max(1,Math.round(p.width*Math.cos(this.camera.beta)));
  }
  return p.z>0&&p.z<1&&p.x>view.x&&p.x<view.x+view.width&&p.y>view.y&&p.y<view.y+view.height?p:null;
 }
 focusEntity(id){this.selectedId=id;this.focus.isVisible=!!id;}
 moveEntity(e){this.contactDirty=true;this.renderDirty=true;const v=this.visuals.get(e.id);if(v){if(C.ELEMENTS[e.type].creature){root.VerdantCreatures.reset(v,this.state,this);C.setAnimalPositions(this.state,this.animals.map(v=>({id:v.entity.id,x:v.root.position.x,y:v.root.position.y,z:v.root.position.z})));}else{v.root.position.set(e.x,C.heightAt(e.x,e.z,this.state),e.z);v.root.rotation.set(0,e.rotation,0);if(C.ELEMENTS[e.type].category==='plants')this.updatePlant(v);else this.fitDecoration(v);}}}
 showPreview(p,type,rotation,size,valid=true,existing=null){
  this.showBrush(p,type,.85);if(!p)return;const def=C.ELEMENTS[type];this.brush.material.emissiveColor=color(valid?'#a4bd79':'#c18d74').scale(.4);
  if(!def||def.tool||def.creature){if(this.preview)this.preview.isVisible=false;if(this.matureGhost)this.matureGhost.isVisible=false;return;}
  const specimen=existing?{...existing,x:p.x,z:p.z}:C.previewEntity(this.state,type,p.x,p.z,{rotation,size}),variant=specimen.variant,pruning=type==='tree'?(specimen.pruning??1):1,key=type+variant+'-'+pruning+'-'+this.qualityFor(specimen),source=this.template(type,variant,this.qualityFor(specimen)),plant=def.category==='plants';
  if(this.previewKey!==key){this.preview?.dispose();this.preview=source.clone('placement ghost');if(plant)this.preview.makeGeometryUnique();this.preview.material=this.previewMaterial;this.preview.isPickable=false;this.preview.renderingGroupId=1;this.previewVisual={root:this.preview,source};this.previewKey=key;}
  this.preview.isVisible=true;this.preview.position.set(p.x,C.heightAt(p.x,p.z,this.state),p.z);this.preview.rotation.set(0,specimen.rotation,0);this.previewVisual.entity=specimen;
  if(plant)this.updatePlant(this.previewVisual,specimen.growth);else this.preview.scaling.setAll(specimen.scale);
  this.previewMaterial.emissiveColor=color(valid?'#91b570':'#d2a28b').scale(.30);
  const mature=plant&&this.state.maturePreview!==false;
  if(mature){if(this.matureKey!==key){this.matureGhost?.dispose();this.matureGhost=source.clone('mature canopy guide');this.matureGhost.makeGeometryUnique();this.matureGhost.material=this.matureMaterial;this.matureGhost.isPickable=false;this.matureVisual={root:this.matureGhost,source};this.matureKey=key;}this.matureGhost.isVisible=true;this.matureGhost.position.copyFrom(this.preview.position);this.matureGhost.rotation.copyFrom(this.preview.rotation);this.matureVisual.entity={...specimen,growth:1.18,health:1,pruning:type==='tree'&&specimen.regrowing?1:pruning};this.updatePlant(this.matureVisual,1.18);
    // Scale the footprint ring to this cultivar's grown, glass-constrained mesh.
    const bounds=source.getBoundingInfo().boundingBox,scale=this.matureGhost.scaling;
    const width=Math.max(Math.abs(bounds.minimum.x),Math.abs(bounds.maximum.x))*scale.x;
    const depth=Math.max(Math.abs(bounds.minimum.z),Math.abs(bounds.maximum.z))*scale.z;
    const radius=Math.max(.18,width,depth);
    this.brush.scaling.set(radius*2.5,1,radius*2.5);
    this.matureMaterial.emissiveColor=color(valid?'#91b570':'#d2a28b').scale(.3);}else if(this.matureGhost)this.matureGhost.isVisible=false;
 }
 resetCamera(){this.renderDirty=true;this.closeup=false;this.closeupId=null;this.camera.lowerRadiusLimit=3.5;this.camera.alpha=-Math.PI/2-.13;this.camera.beta=.94;this.camera.radius=this.baseRadius;this.camera.setTarget(this.baseTarget||new V(0,1.05,0),false,false,true);}
 setGraphics(mode){
  const keep={selected:this.selectedId,closeup:this.closeupId,radius:this.camera.radius,alpha:this.camera.alpha,beta:this.camera.beta,base:this.closeupBaseRadius};
  if(root.VerdantGraphics)root.VerdantGraphics.configure(this,mode);this.preview?.dispose();this.matureGhost?.dispose();this.preview=this.matureGhost=null;this.previewVisual=this.matureVisual=null;this.previewKey=this.matureKey=null;const previous=this.templates;this.templates={};this.rebuild(this.state);for(const mesh of Object.values(previous))mesh.dispose();
  if(this.visuals.has(keep.selected))this.focusEntity(keep.selected);
  if(this.visuals.has(keep.closeup)){this.camera.alpha=keep.alpha;this.camera.beta=keep.beta;this.camera.radius=keep.radius;this.closeupBaseRadius=keep.base;this.lookCloser(keep.closeup,true);}
 }
 lookCloser(id,preserve=false){
  const zoom=preserve?this.camera.radius/(this.closeupBaseRadius||this.camera.radius):1;
  let v=this.visuals.get(id);if(!v)return;this.renderDirty=true;this.closeup=true;this.closeupId=id;if(this.qualityFor(v.entity,v.detail)!==v.detail){this.refreshDetail();v=this.visuals.get(id);}const min=new V(Infinity,Infinity,Infinity),max=new V(-Infinity,-Infinity,-Infinity),meshes=v.root.getChildMeshes();if(v.root.getBoundingInfo)meshes.push(v.root);
  for(const mesh of meshes){mesh.computeWorldMatrix(true);const b=mesh.getBoundingInfo().boundingBox;min.minimizeInPlace(b.minimumWorld);max.maximizeInPlace(b.maximumWorld);}const center=min.add(max).scale(.5),points=[];for(const x of[min.x,max.x])for(const y of[min.y,max.y])for(const z of[min.z,max.z])points.push(new V(x,y,z));
  this.closeupOffset=center.subtract(v.root.position);this.camera.lowerRadiusLimit=.7;this.camera.setTarget(center,false,false,true);this.camera.radius=Math.max(.85,V.Distance(min,max)*1.6);
  if(!preserve)Object.assign(this.camera,this.chooseView(id,center,V.Distance(min,max)));
  for(let i=0;i<12;i++){const matrix=this.camera.getViewMatrix(true).multiply(this.camera.getProjectionMatrix(true)),p=points.map(p=>V.Project(p,B.Matrix.IdentityReadOnly,matrix,new B.Viewport(0,0,1,1))),extent=Math.max(...p.map(p=>Math.max(Math.abs(p.x-.5),Math.abs(p.y-.5))));if(extent<=.42)break;this.camera.radius*=Math.max(1.03,extent/.40);}this.closeupBaseRadius=this.camera.radius;this.closeupBounds={center:center.clone(),size:V.Distance(min,max)};this.camera.radius*=zoom;this.camera.upperRadiusLimit=Math.max(this.camera.upperRadiusLimit,this.camera.radius*1.2);
 }
 reducedMotion(){this.motionPreference??=window.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};return this.state.motion==='reduced'||this.state.motion!=='full'&&this.motionPreference.matches;}
 performanceReport(){const m=this.frameStats,count=this.state.entities.filter(e=>C.WILDLIFE_ENABLED||!C.ELEMENTS[e.type].creature).length;return m?.frames>30?Math.round(1/m.frame)+' fps · '+count+' elements':'Measuring live frame rate…';}
 cameraSignature(){const c=this.camera;return[c.alpha,c.beta,c.radius,c.target.x,c.target.y,c.target.z,c.inertialAlphaOffset,c.inertialBetaOffset,c.inertialRadiusOffset,c.inertialPanningX,c.inertialPanningY].join(':');}
 renderFrame(){if(document.hidden||this.contextLost)return;const now=performance.now(),first=this.lastDraw===undefined,elapsed=first?1/60:(now-this.lastDraw)/1000;
  // The first frame always draws; with no previous draw to measure from, the
  // 30 fps battery cap would otherwise hold it back forever. A canvas cleared by a
  // resize is redrawn at once. A few milliseconds of tolerance absorb callback
  // jitter, so the cap keeps every other refresh on a 60 Hz screen.
  if(!first&&!this.canvasCleared&&elapsed<1/(this.state.batteryMode?30:60)-.004)return;const signature=this.cameraSignature(),idle=this.state.paused&&this.reducedMotion();if(idle&&!this.renderDirty&&!this.canvasCleared&&signature===this.lastCameraSignature)return;
  // Resizing a WebGL canvas clears it. Layout and automatic resolution changes are
  // applied here, just before drawing, so a cleared canvas never reaches the screen.
  if(this.resizePending){this.resizePending=false;this.resize();}root.VerdantGraphics?.adapt(this,elapsed);
  const shadowMap=this.shadow.getShadowMap();
  if(this.renderDirty||idle)shadowMap.resetRefreshCounter?.();
  // Babylon skips meshes whose shaders or textures are still loading. A paused, calm
  // view stops drawing after a frame, so keep the request open until a frame starts ready.
  this.lastDraw=now;this.frameDelta=Math.min(.25,elapsed);this.time+=Math.min(elapsed,.1);const start=performance.now();this.animate();const animated=performance.now(),complete=!idle||this.scene.isReady();this.scene.render();this.canvasCleared=false;this.renderDirty=!complete;this.lastCameraSignature=this.cameraSignature();if(elapsed>0&&elapsed<.5){const m=this.frameStats||(this.frameStats={frame:elapsed,animation:0,render:0,frames:0,samples:[]});m.frame+=(elapsed-m.frame)*.06;m.animation+=(animated-start-m.animation)*.06;m.render+=(performance.now()-animated-m.render)*.06;m.frames++;m.samples.push(elapsed*1000);if(m.samples.length>240)m.samples.shift();}}
 recordSimulation(ms){const samples=this.simulationSamples||(this.simulationSamples=[]);samples.push(ms);if(samples.length>240)samples.shift();}
 diagnostics(){const stats=this.frameStats,samples=(stats?.samples||[]).slice().sort((a,b)=>a-b),simulation=(this.simulationSamples||[]).slice().sort((a,b)=>a-b),gpu=this.engineInstrumentation?.gpuFrameTimeCounter?.average;return{renderer:this.engine instanceof B.NullEngine?'NullEngine CPU only':'WebGL '+this.engine.webGLVersion,quality:this.state.graphics,effectiveQuality:this.graphicsMode||this.state.graphics,frameCap:this.state.batteryMode?30:60,frameP50Ms:samples.length?samples[Math.floor(samples.length*.5)]:null,frameP95Ms:samples.length?samples[Math.min(samples.length-1,Math.floor(samples.length*.95))]:null,cpuAnimationMs:stats?.animation??null,cpuRenderSubmissionMs:stats?.render??null,simulationP95Ms:simulation.length?simulation[Math.min(simulation.length-1,Math.floor(simulation.length*.95))]:null,gpuTiming:gpu>0?'available':'unavailable',gpuMs:gpu>0?gpu/1e6:null,drawCalls:this.sceneInstrumentation?.drawCallsCounter?.current??null,shaderCompilationTotalMs:this.engineInstrumentation?.shaderCompilationTimeCounter?.total??null,meshes:this.scene.meshes.length,geometries:this.scene.geometries.length,contextLost:!!this.contextLost};}
 cameraStep(action){const c=this.camera;if(action==='left')c.alpha-=.16;if(action==='right')c.alpha+=.16;if(action==='up')c.beta=C.clamp(c.beta-.1,c.lowerBetaLimit,c.upperBetaLimit);if(action==='down')c.beta=C.clamp(c.beta+.1,c.lowerBetaLimit,c.upperBetaLimit);if(action==='in')c.radius=Math.max(c.lowerRadiusLimit,c.radius*.86);if(action==='out')c.radius=Math.min(c.upperRadiusLimit,c.radius/.86);this.renderDirty=true;}
 constrainedCount(state){let count=0;for(const e of state.entities){if(C.ELEMENTS[e.type].creature)continue;const source=this.template(e.type,e.variant,'cinematic');source.plantEnvelope??=plantEnvelope(source.getVerticesData('position'));const growth=C.ELEMENTS[e.type].category==='plants'?e.growth:1,scale=e.scale*growth;if(vesselFit(source.plantEnvelope,e.x,C.heightAt(e.x,e.z,state),e.z,scale,scale,e.rotation,0,state)<.995)count++;}return count;}
 setupReflections(quality){this.pondReflection?.dispose();this.pondReflection=null;if(quality==='cinematic'&&!(this.engine instanceof B.NullEngine)&&B.MirrorTexture){try{const mirror=new B.MirrorTexture('pond scene reflection',512,this.scene,true);mirror.mirrorPlane=new B.Plane(0,-1,0,this.state.water);mirror.refreshRate=4;mirror.gammaSpace=false;mirror.onBeforeRenderObservable.add(()=>{this.reflectionMatrix=this.scene.getTransformMatrix().clone();});this.pondReflection=mirror;this.refreshReflectionList();}catch{this.pondReflection=null;}}this.waterMaterial?.setTexture('pondReflection',this.pondReflection||this.emptyReflection);this.waterMaterial?.setFloat('reflectionEnabled',this.pondReflection?1:0);}
 refreshReflectionList(){if(this.pondReflection)this.pondReflection.renderList=[this.terrain,this.skirt,...this.layers,this.groundDetails?.mesh,...[...this.visuals.values()].map(v=>v.root)].filter(Boolean);}
 async capturePhoto(edge=1280){if(this.contextLost||this.engine instanceof B.NullEngine)throw Error('A GPU renderer is required.');const limit=C.clamp(edge,640,1920),aspect=C.clamp(window.innerWidth/window.innerHeight,.5,2),size=aspect>=1?{width:limit,height:Math.round(limit/aspect)}:{width:Math.round(limit*aspect),height:limit},viewport=this.camera.viewport;this.camera.viewport=new B.Viewport(0,0,1,1);let timer;try{return await Promise.race([B.Tools.CreateScreenshotUsingRenderTargetAsync(this.engine,this.camera,size,'image/png',1,true),new Promise((resolve,reject)=>{timer=setTimeout(()=>reject(Error('Photo timed out')),15000);})]);}finally{clearTimeout(timer);this.camera.viewport=viewport;this.renderDirty=true;}}

 // A separate animation-frame callback could resize, and so clear, the canvas
 // after this frame's draw. The next renderFrame applies the resize before drawing.
 requestResize(){this.resizePending=true;this.renderDirty=true;}
 viewBounds(w=window.innerWidth,h=window.innerHeight){
  const box=selector=>{const e=document.querySelector?.(selector);if(!e||e.hidden||window.getComputedStyle?.(e)?.display==='none'||selector!=='.safe-viewport'&&window.getComputedStyle?.(e)?.visibility==='hidden')return null;const r=e.getBoundingClientRect?.();return r&&r.width>0&&r.height>0?r:null;},safe=box('.safe-viewport');
  let left=safe?.left||0,top=safe?.top||0,right=safe?.right||w,bottom=safe?.bottom||h;
  const demo=box('#demoCard');
  if(demo){
   if(demo.left>w*.42)right=Math.min(right,demo.left-8);
   else bottom=Math.min(bottom,demo.top-8);
  }else if(!document.body.classList.contains?.('ui-hidden')){
   const dock = box('.phone-dock');
   if (dock && w <= 900) {
     const heading = box('.world-heading'), header = box('.topbar');
     top = Math.max(top, (heading || header)?.bottom + 5 || top);
     const panels = [dock, box('.phone-context'), box('.kit'), box('.vitals'), box('.inspector')].filter(Boolean);
     if (w > h && h < 550) right = Math.min(right, ...panels.map(panel => panel.left - 8));
     else bottom = Math.min(bottom, ...panels.map(panel => panel.top - 8));
     return {left, top, width: Math.max(1, right-left), height: Math.max(1, bottom-top)};
   }
   const phone=w<=900,landscape=phone&&w>h&&h<550,collapsed=document.body.classList.contains?.('tray-collapsed')||false,header=box('.topbar'),heading=box('.world-heading'),kit=box('.kit'),actions=box('.scene-actions'),footer=box('.bottom-bar');
   top=Math.max(top,header?header.bottom+8:phone?(landscape?108:146):90,heading?heading.bottom+12:0);bottom=Math.min(bottom,footer?footer.top-12:phone?h-(landscape?80:80+(collapsed?112:268)+68):h-80);
   if(landscape){left=Math.max(left,actions?actions.right+12:112);const panel=box('.vitals')||box('.inspector');right=Math.min(right,kit?kit.left-12:w-12);if(panel){if(panel.left>w*.4)right=Math.min(right,panel.left-12);else left=Math.max(left,panel.right+12);}}
   else if(phone){bottom=Math.min(bottom,kit?kit.top-12:bottom,actions?actions.top-12:bottom);for(const selector of ['.vitals','.inspector']){const panel=box(selector);if(panel)bottom=Math.min(bottom,panel.top-12);}}
   else{left=Math.max(left,kit?kit.right+18:0);for(const selector of ['.vitals','.journal','.inspector']){const r=box(selector);if(r&&r.left>w*.55)right=Math.min(right,r.left-18);}if(actions){if(actions.left>w*.55&&actions.right>right)right=Math.min(right,actions.left-18);else if(actions.right>left&&actions.left<right)bottom=Math.min(bottom,actions.top-12);}const hint=box('.interaction-hint');if(hint&&hint.right>left&&hint.left<right)bottom=Math.min(bottom,hint.top-10);}
  }
  left=C.clamp(left,0,Math.max(0,w-96));right=C.clamp(right,left+96,w);top=C.clamp(top,0,Math.max(0,h-96));bottom=C.clamp(bottom,top+96,h);return{left,top,width:right-left,height:bottom-top};
 }
 resize(){
  this.renderDirty=true;  const old=this.baseRadius,ratio=old?this.camera.radius/old:1,w=window.innerWidth,h=window.innerHeight,closeupId=this.closeupId,closeupRadius=this.camera.radius,alpha=this.camera.alpha,beta=this.camera.beta;
  this.engine.resize();const {left,top,width,height}=this.viewBounds(w,h),bottom=top+height;this.camera.viewport=new B.Viewport(left/w,(h-bottom)/h,width/w,height/h);this.camera.alpha=-Math.PI/2-.13;this.camera.beta=.94;this.camera.setTarget(new V(0,1.05,0),false,false,true);this.camera.radius=Math.max(10,12.2/(2*Math.tan(.34)*(width/height)));
  const viewport=new B.Viewport(left,top,width,height),points=[],spec=C.vesselSpec(this.state),bands=[[-1.5,5.5],[.7,Math.max(...spec.profile.map(p=>p[1]))+.10],...spec.profile.map(([y,r])=>[y,r+.08]),[spec.top+.12,spec.profile.at(-1)[1]+.08]];for(const [y,r]of bands)for(let k=0;k<32;k++)points.push(new V(Math.cos(k/32*TAU)*r*spec.x,y,Math.sin(k/32*TAU)*r*spec.z));
  for(let pass=0;pass<7;pass++){const matrix=this.camera.getViewMatrix(true).multiply(this.camera.getProjectionMatrix(true)),p=points.map(v=>V.Project(v,B.Matrix.IdentityReadOnly,matrix,viewport)),minX=Math.min(...p.map(v=>v.x)),maxX=Math.max(...p.map(v=>v.x)),minY=Math.min(...p.map(v=>v.y)),maxY=Math.max(...p.map(v=>v.y)),scale=Math.max((maxX-minX)/(width*.91),(maxY-minY)/(height*.91));
   if(scale>1.001){this.camera.radius*=Math.min(scale,1.4);continue;}const offset=(minY+maxY)/2-(top+height/2),a=V.Project(V.Zero(),B.Matrix.IdentityReadOnly,matrix,viewport),b=V.Project(V.Up(),B.Matrix.IdentityReadOnly,matrix,viewport),dy=b.y-a.y;if(Math.abs(offset)<1.5||Math.abs(dy)<.1)break;const target=this.camera.target.clone();target.y+=C.clamp(offset/dy,-2,2);this.camera.setTarget(target,false,false,true);
  }
  this.baseRadius=this.camera.radius;this.baseTarget=this.camera.target.clone();this.camera.alpha=alpha;this.camera.beta=beta;this.camera.radius=C.clamp(this.baseRadius*ratio,3.5,60);this.camera.upperRadiusLimit=Math.max(35,this.baseRadius*1.7);this.camera.lowerRadiusLimit=3.5;
  if(this.growthView)this.frameSeedling(this.growthView);
  else if(closeupId!==null&&closeupId!==undefined&&this.visuals.has(closeupId)){this.camera.radius=closeupRadius;this.lookCloser(closeupId,true);}
 }
 dispose(){this.disposed=true;window.removeEventListener('resize',this.handleResize);this.layoutObserver?.disconnect();this.pondReflection?.dispose();this.sceneInstrumentation?.dispose();this.engineInstrumentation?.dispose();this.engine.dispose();}
}
root.TerrariumWorld=TerrariumWorld;
})(window);
