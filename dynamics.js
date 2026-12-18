/* Bounded PBR material extensions. No saved garden data is modified. */
(function(root){'use strict';const B=BABYLON;
class PlantSurface extends B.MaterialPluginBase{
 constructor(material,type){super(material,'VerdantPlantSurface',190,{VERDANT_PLANT:false});this.type=type;this.petals=type==='flower'&&material.name==='flower details';this._enable(true);}
 isCompatible(language){return language===B.ShaderLanguage.GLSL;}
 prepareDefines(d,s,m){d.VERDANT_PLANT=m.isVerticesDataPresent('verdantOrgan');}
 // Babylon binds only attributes listed on the effect. Missing instance
 // data makes every shared fern render at zero growth and full wilt.
 getAttributes(a){a.push('verdantOrgan','verdantState');}
 getUniforms(){return{ubo:[{name:'verdantMotion',size:4,type:'vec4'},{name:'verdantTime',size:1,type:'float'},{name:'verdantCare',size:4,type:'vec4'},{name:'verdantTouch',size:4,type:'vec4'},{name:'verdantClimate',size:4,type:'vec4'},{name:'verdantImpact',size:4,type:'vec4'}],vertex:'uniform vec4 verdantMotion; uniform float verdantTime; uniform vec4 verdantCare; uniform vec4 verdantTouch; uniform vec4 verdantClimate; uniform vec4 verdantImpact;'};}
 bindForSubMesh(buffer,scene,engine,sub){const data=sub.getRenderingMesh().metadata?.verdantState||[1,0,1,0],motion=scene.metadata?.verdantMotion||{time:0,wind:0},touch=scene.metadata?.verdantTouch||{x:0,z:0,radius:1,strength:0},still=['moss','succulent','cactus','mushroom'].includes(this.type);buffer.updateFloat4('verdantMotion',data[0],data[1],still?0:motion.wind,Math.max(.1,data[2]));buffer.updateFloat('verdantTime',motion.time);buffer.updateFloat4('verdantCare',data[3]||0,still?0:this.type==='tree'?.18:1,motion.x??1,motion.z??0);buffer.updateFloat4('verdantTouch',touch.x,touch.z,Math.max(.1,touch.radius),touch.strength);
  const climate=scene.metadata?.seasons,hit=scene.metadata?.leafImpact;
  const fall=this.type==='tree'?.14:this.type==='grass'||this.type==='clover'?.81:this.type==='fern'?.31:0;
  buffer.updateFloat4('verdantClimate',(climate?.bronze||0)*fall,this.petals?climate?.bloom||0:0,climate?.wet||0,this.petals?1-(climate?.sun??1):-1);
  buffer.updateFloat4('verdantImpact',hit?.x||0,hit?.y||0,hit?.z||0,hit?Math.sin(hit.age*28)*Math.exp(-hit.age*9):0);
 }
 getCustomCode(type){if(type==='fragment')return{CUSTOM_FRAGMENT_DEFINITIONS:'#ifdef VERDANT_PLANT\nvarying float vVerdantDroop;\nvarying vec3 vVerdantSeason;\n#endif',
 // Thirsty tissue loses chlorophyll first: dull, yellowed and slightly darker.
 CUSTOM_FRAGMENT_BEFORE_LIGHTS:`
#ifdef VERDANT_PLANT
float verdantLuma=dot(surfaceAlbedo,vec3(.3,.59,.11));
surfaceAlbedo=mix(surfaceAlbedo,verdantLuma*vec3(1.1,.96,.56),vVerdantDroop*.55);
surfaceAlbedo=mix(surfaceAlbedo,verdantLuma*vec3(1.68,.81,.22),vVerdantSeason.x);
surfaceAlbedo*=1.+vVerdantSeason.y*vec3(.14,.07,.05);
// Moist cuticles darken between beads. Break up the glints with a stable
// world-space pattern and filter small highlights at a distance.
if(vVerdantSeason.z>.01){
 vec2 bead=vPositionW.xz*37.+vPositionW.y*vec2(13.,19.);
 float clarity=1.-smoothstep(.35,1.3,length(fwidth(bead)));
 float drops=1.-smoothstep(.035,.15,length(fract(bead)-.5));
 surfaceAlbedo*=1.-.055*vVerdantSeason.z;
 surfaceAlbedo+=vec3(.35,.45,.46)*drops*clarity*vVerdantSeason.z;
}
#endif
`};
 return type==='vertex'?{CUSTOM_VERTEX_DEFINITIONS:'#ifdef VERDANT_PLANT\nattribute vec4 verdantOrgan;\nvarying float vVerdantDroop;\nvarying vec3 vVerdantSeason;\n#ifdef INSTANCES\nattribute vec4 verdantState;\n#endif\n#endif',CUSTOM_VERTEX_UPDATE_POSITION:`
#ifdef VERDANT_PLANT
vec3 verdantData=vec3(verdantMotion.x,verdantMotion.y,verdantMotion.w);float verdantDroop=verdantCare.x;
#ifdef INSTANCES
verdantData=verdantState.xyz;verdantDroop=verdantState.w;
#endif
vVerdantDroop=verdantDroop;
vVerdantSeason=verdantClimate.xyz;
vVerdantSeason.x*=.79+.21*sin(verdantData.y+verdantOrgan.x*5.);
vec3 anchor=verdantOrgan.xyz,offset=positionUpdated-anchor;
if(verdantOrgan.w>=0.0){float unfolded=smoothstep(verdantOrgan.w,min(1.04,verdantOrgan.w+0.45),verdantData.x);positionUpdated.xz=anchor.xz+offset.xz*mix(0.28,1.0,unfolded);positionUpdated.y+=length(offset.xz)*(1.0-unfolded)*0.42;}
// Meadow petals fold toward their receptacle at dusk, independent of
// locked display lighting. Warm-season blossoms open the furthest.
if(verdantClimate.w>=0. && verdantOrgan.w>=0.){
 float fold=.44*verdantClimate.w+.18*(1.-verdantClimate.y);
 positionUpdated.xz=mix(positionUpdated.xz,anchor.xz,fold);
 positionUpdated.y+=length(offset.xz)*fold*.82;
}
// Turgor. One smooth field bends stems and fronds. Leaves and petals move
// with the field at their attachment, so they stay attached and keep their
// shape, then hang from that point.
float sag=verdantDroop*verdantCare.y;vec3 verdantField=verdantOrgan.w>=0.0?anchor:positionUpdated;float lift=max(0.0,verdantField.y),spread=length(verdantField.xz);vec2 outward=spread>.001?verdantField.xz/spread:vec2(0.0);
positionUpdated.y-=sag*(spread*spread*.22+lift*lift*.24);positionUpdated.xz+=outward*sag*min(.45,lift*lift*.3);
if(verdantOrgan.w>=0.0)positionUpdated.y-=sag*length(positionUpdated.xz-anchor.xz)*.3;
#endif
`,CUSTOM_VERTEX_UPDATE_WORLDPOS:`
#ifdef VERDANT_PLANT
// A brushing hand or a tap bends nearby plants away in world space. Each plant
// leans as one piece from its base, and leaves move with their attachment, so
// nothing stretches and the soil contact never moves.
vec3 verdantPoint=verdantOrgan.w>=0.0?(finalWorld*vec4(anchor,1.0)).xyz:worldPos.xyz;float verdantHeight=max(0.0,verdantPoint.y-finalWorld[3].y);
// Use world-space wind so rotated copies lean with the same shower.
vec2 windDir=verdantCare.zw;
float phase=dot(finalWorld[3].xz,windDir)*1.35;
float sway=.65+.32*sin(verdantTime*1.8-phase)+.16*sin(verdantTime*3.7+verdantData.y);
worldPos.xz+=windDir*verdantMotion.z*verdantCare.y*sway*min(.12,verdantHeight*verdantHeight*.055);
vec2 verdantAway=finalWorld[3].xz-verdantTouch.xy;if(length(verdantAway)<.08)verdantAway=verdantPoint.xz-verdantTouch.xy;verdantAway/=max(.001,length(verdantAway));
vec3 toHit=verdantPoint-verdantImpact.xyz;
float flex=(1.-smoothstep(.0,.27,dot(toHit,toHit)))*min(1.,verdantHeight*3.);
worldPos.y-=.046*verdantImpact.w*flex*verdantCare.y;
float verdantPush=verdantTouch.w*verdantCare.y*(1.0-smoothstep(verdantTouch.z*.3,verdantTouch.z,length(verdantPoint.xz-verdantTouch.xy)));
worldPos.xz+=verdantAway*verdantPush*min(.3,verdantHeight*verdantHeight*.55);worldPos.y-=abs(verdantPush)*min(.1,verdantHeight*verdantHeight*.14);vPositionW=vec3(worldPos);
#endif
`}:null;}
}
class SoilSurface extends B.MaterialPluginBase{
 constructor(material,mineral){super(material,'VerdantSoilSurface',195,{VERDANT_SOIL:false});this.mineral=mineral;this._enable(true);}
 isCompatible(language){return language===B.ShaderLanguage.GLSL;}
 prepareDefines(d,s,m){d.VERDANT_SOIL=m.isVerticesDataPresent('verdantSoil');}
 getAttributes(a){a.push('verdantSoil');}getSamplers(s){s.push('verdantMineralSampler');}
 getUniforms(){return{ubo:[{name:'verdantSurfaceDetail',size:1,type:'float'}],fragment:'uniform float verdantSurfaceDetail;'};}
 bindForSubMesh(buffer,scene){buffer.setTexture('verdantMineralSampler',this.mineral);buffer.updateFloat('verdantSurfaceDetail',scene.metadata?.verdantSurfaceDetail===false?0:1);}
 hasTexture(t){return t===this.mineral;}getActiveTextures(t){t.push(this.mineral);}
 getCustomCode(type){if(type==='vertex')return{CUSTOM_VERTEX_DEFINITIONS:'#ifdef VERDANT_SOIL\nattribute vec4 verdantSoil; varying vec4 vVerdantSoil; varying vec3 vVerdantGround;\n#endif',CUSTOM_VERTEX_MAIN_END:'#ifdef VERDANT_SOIL\nvVerdantSoil=verdantSoil;vVerdantGround=positionUpdated;\n#endif'};if(type!=='fragment')return null;return{
 CUSTOM_FRAGMENT_DEFINITIONS:'#ifdef VERDANT_SOIL\nvarying vec4 vVerdantSoil; varying vec3 vVerdantGround; uniform sampler2D verdantMineralSampler;\n#endif',
 CUSTOM_FRAGMENT_BEFORE_LIGHTS:`
#ifdef VERDANT_SOIL
float mineralWeight=smoothstep(.18,.62,vVerdantSoil.y)*.48;vec3 mineralColor=toLinearSpace(texture2D(verdantMineralSampler,vVerdantGround.xz*.65).rgb);
if(verdantSurfaceDetail>.5&&mineralWeight>.08){vec3 weights=pow(abs(normalW),vec3(4.0));weights/=max(.0001,weights.x+weights.y+weights.z);mineralColor=mineralColor*weights.y+toLinearSpace(texture2D(verdantMineralSampler,vVerdantGround.zy*.65).rgb)*weights.x+toLinearSpace(texture2D(verdantMineralSampler,vVerdantGround.xy*.65).rgb)*weights.z;}
surfaceAlbedo=mix(surfaceAlbedo,mineralColor*.72,mineralWeight);surfaceAlbedo*=1.0-vVerdantSoil.z*.08;
// Fine moss colonises moist, sheltered banks. Use the actual substrate
// texture for small variations so flecks stay put while the soil is edited.
float cover=vVerdantSoil.w;
float fleck=clamp((mineralColor.g-.12)*3.2,-.36,.6);
float leafLitter=smoothstep(.25,.76,cover+fleck*.58);
vec3 moss=mix(vec3(.044,.085,.011),vec3(.155,.235,.044),clamp(.45+fleck,0.,1.));
surfaceAlbedo=mix(surfaceAlbedo,moss,leafLitter*.83);
#endif
`,
 '!float roughness=reflectivityOut\\.roughness;':`float roughness=reflectivityOut.roughness;
#ifdef VERDANT_SOIL
roughness=mix(roughness,max(.42,roughness*.57),smoothstep(.52,.96,vVerdantSoil.x));microSurface=1.0-roughness;reflectivityOut.microSurface=microSurface;reflectivityOut.roughness=roughness;
#endif
`};}
}
root.VerdantDynamics={PlantSurface,SoilSurface};})(window);
