/* Verdant — a small, entirely procedural living world. */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],C=window.TerrariumCore;
const paths={
 sprout:'<path d="M12 21v-9M12 15C5 15 3 11 4 5c6 0 9 4 8 10Zm0-5c0-5 3-8 9-8 1 6-3 10-9 10"/>',
 leaf:'<path d="M20 3C10 1 3 6 4 13c1 7 11 8 15 2 2-3 2-7 1-12ZM3 22 15 9"/>',
 mountain:'<path d="m2 20 7-14 5 9 3-5 5 10H2Zm4-8 3 1 2-3"/>',
 butterfly:'<path d="M12 9v10m0-8C6 0 0 5 4 12c-5 6 3 10 8 3m0-4c6-11 12-6 8 1 5 6-3 10-8 3M9 3l3 6 3-6"/>',
 droplet:'<path d="M12 2c-2 4-8 9-8 13a8 8 0 0 0 16 0c0-4-6-9-8-13Z"/><path d="M8 14c-1 3 1 4 3 5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
 heart:'<path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2-5 5 4 13 8 16 4-3 13-11 8-16Z"/>',
 rain:'<path d="M6 14a4 4 0 0 1-1-8 6 6 0 0 1 11-1 4 4 0 1 1 2 9H6Zm1 3-1 4m6-4-1 4m6-4-1 4"/>',
 save:'<path d="M4 3h13l4 4v14H3V3h1Zm3 0v6h10V3M7 21v-7h10v7"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',
 volumeOff:'<path d="m11 4-5 5H2v6h4l5 5V4Zm5 5 5 6m0-6-5 6"/>',
 volume:'<path d="m11 4-5 5H2v6h4l5 5V4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 infinity:'<path d="M12 12c-4-8-11-5-10 0-1 5 6 8 10 0Zm0 0c4-8 11-5 10 0 1 5-6 8-10 0Z"/>',
 chevronDown:'<path d="m6 9 6 6 6-6"/>',
 orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><path d="m18 3 3 1-1 3"/>',
 undo:'<path d="M3 10h11a7 7 0 0 1 0 14M8 4 2 10l6 6" transform="translate(1 -2) scale(.9)"/>',
 focus:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v14H3V7Z"/><circle cx="12" cy="13" r="4"/>',
 sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM3 2v4M1 4h4m15 14v4m-2-2h4"/>',
 shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-4m4-5c1-2 2-3 4-3h3m-4-4 4 4-4 4"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 play:'<path d="m8 4 12 8-12 8V4Z"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',
 upload:'<path d="M12 15V3m-5 5 5-5 5 5M3 16v5h18v-5"/>',
 sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
 book:'<path d="M12 5C8 2 4 2 2 3v17c3-1 7-1 10 2 3-3 7-3 10-2V3c-2-1-6-1-10 2Zm0 0v17"/>',
 seed:'<path d="M19 4C10 2 4 6 5 13c1 7 8 8 12 3 3-4 3-8 2-12ZM4 22 14 10"/>',
 cloud:'<path d="M6 18a5 5 0 0 1 0-10 6 6 0 0 1 11-1 5 5 0 1 1 1 11H6Z"/>',
 wind:'<path d="M3 8h11a3 3 0 1 0-3-3M2 12h16a3 3 0 1 1-3 3M4 17h4a3 3 0 1 1-3 3"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 redo:'<path d="M21 10H10a6 6 0 0 0 0 12m6-18 6 6-6 6"/>',
 arrowRight:'<path d="M3 12h17m-6-6 6 6-6 6"/>'
};
function icon(n){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[n]||paths.leaf)+'</svg>';}
function hydrateIcons(parent=document){parent.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon);});}
function art(type){let s='<ellipse cx="48" cy="64" rx="28" ry="5" fill="#dce4cb"/>';const leaf=(x,y,a,sc=1,c='#749a55')=>'<path d="M0 0Q-13-14 0-31Q13-14 0 0Z" fill="'+c+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+sc+')"/>';
 if(type==='fern'){s+='<path d="M47 62Q40 31 48 13m-1 49Q59 23 75 24M46 62Q25 24 18 28M48 61q-3-28-17-35m16 35q20-27 36-24" fill="none" stroke="#5d8542" stroke-width="1.5"/>';for(let i=0;i<6;i++){let y=57-i*6;s+=leaf(47,y,-55,.24+i*.006,i%2?'#80a55d':'#9ab774')+leaf(47,y,55,.24+i*.006);}for(const side of[-1,1])for(let i=0;i<5;i++)s+=leaf(47+side*(9+i*3.4),53-i*4.6,side*66,.21,i%2?'#73954f':'#92ad68');}
 else if(type==='moss'){for(let i=0;i<14;i++){const x=21+(i%5)*13,y=53-Math.floor(i/5)*6; s+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+(9+i%3)+'" ry="'+(7+i%4)+'" fill="'+['#819e57','#9bb46c','#6e914a'][i%3]+'"/>';}}
 else if(type==='clover'){for(let i=0;i<6;i++){const x=21+i*9,y=31+(i%3)*9;s+='<path d="M46 64Q'+x+' 49 '+x+' '+y+'" fill="none" stroke="#819a5d" stroke-width="1.3"/>';for(let j=0;j<3;j++)s+='<path d="M0 0Q-12-5-6-13Q-2-16 0-10Q5-16 9-11Q13-3 0 0Z" fill="'+['#93af69','#779953','#abc37e'][i%3]+'" transform="translate('+x+' '+y+') rotate('+j*120+') scale(.63)"/>';}}
 else if(type==='flower'){for(let i=0;i<5;i++){const x=24+i*12,y=18+(i%3)*9;s+='<path d="M48 64Q'+x+' 50 '+x+' '+y+'" fill="none" stroke="#7b9658" stroke-width="1.2"/>'+leaf(x,49+(i%2)*5,i%2?55:-65,.36);for(let j=0;j<6;j++){const a=j/6*Math.PI*2;s+='<ellipse cx="'+(x+Math.cos(a)*5)+'" cy="'+(y+Math.sin(a)*5)+'" rx="4" ry="4" fill="'+(i%2?'#f3e7b9':'#e8c6af')+'"/>';}s+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#bfa454"/>';}}
 else if(type==='mushroom'){for(const[x,y,r]of[[31,48,13],[62,47,17],[46,28,20]])s+='<path d="M'+(x-3)+' '+y+'v'+(65-y)+'h6V'+y+'" fill="#c6b894"/><path d="M'+(x-r)+' '+y+'C'+(x-r)+' '+(y-r)+' '+(x+r)+' '+(y-r)+' '+(x+r)+' '+y+'Q'+x+' '+(y+5)+' '+(x-r)+' '+y+'Z" fill="'+(x===46?'#c2a057':'#d0b275')+'"/><circle cx="'+(x-5)+'" cy="'+(y-4)+'" r="2" fill="#e7d6a2"/>';}
 else if(type==='tree'){s+='<path d="M46 65q8-17 0-29l3-18m0 22L33 28m17 13 14-14" stroke="#8d7654" stroke-width="5" fill="none"/>';for(const[x,y,r]of[[35,30,14],[56,34,16],[49,17,17],[68,26,12],[27,23,11]])s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(x%3?'#789653':'#9caf71')+'"/>';}
 else if(type==='cactus'){s+='<path d="M47 64V18m0 25H30V29m17 15h19V33" stroke="#879f68" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M45 61V18m-16 23V30m38 12V34" stroke="#b1c18e" stroke-width="1.5" fill="none"/>';}
 else if(type==='succulent'){for(let j=0;j<3;j++)for(let k=0;k<7;k++)s+=leaf(48,59-j*5,k/7*360,1-j*.19,['#8b9e70','#a5b588','#7b9769'][j]);}
 else if(type==='grass'){for(let i=0;i<20;i++)s+='<path d="M48 63Q'+(20+i*2.8)+' 40 '+(16+i*3.3)+' '+(15+i%5*7)+'" stroke="'+['#9aa468','#bbba82','#879452'][i%3]+'" stroke-width="1.8" fill="none"/>';}
 else if(type==='raise'||type==='lower'||type==='smooth'){s+='<path d="M13 61 31 32 47 43 63 22 84 61Z" fill="#b3bd8e"/><path d="m13 61 18-29 15 29m0 0 17-39 9 39" fill="#98aa78"/>';if(type!=='smooth')s+='<path d="M50 '+(type==='raise'?47:15)+'v'+(type==='raise'?-26:26)+'m-8 '+(type==='raise'?8:-8)+' 8 '+(type==='raise'?-8:8)+' 8 '+(type==='raise'?8:-8)+'" fill="none" stroke="#5c7e48" stroke-width="3" stroke-linecap="round"/>';else s+='<path d="M22 29q12-10 24 0t24 0" fill="none" stroke="#6c8e51" stroke-width="2"/>';}
 else if(type==='pond'){s+='<ellipse cx="48" cy="48" rx="34" ry="16" fill="#abbc8a"/><ellipse cx="48" cy="45" rx="30" ry="12" fill="#8fb5a1"/><path d="M26 44q10-6 25-3m-9 8 22-2" stroke="#cbdbb9" stroke-width="1.6" fill="none"/>'+leaf(70,44,-20,.4);}
 else if(type==='rock'){s+='<path d="m13 57 6-16 17-9 15 8 9 19-30 5Z" fill="#a8ae96"/><path d="m43 58 8-29 21-4 13 20-7 15Z" fill="#949d86"/><path d="m51 29 21-4-6 21-23 12Z" fill="#b3b9a3"/><path d="m20 41 16-9-4 21-19 4Z" fill="#bfc4ad"/>';}
 else if(type==='log'){s+='<path d="m19 54 55-25 7 16-55 24Z" fill="#9b835d"/><path d="m23 53 51-22" stroke="#bba17a" stroke-width="3"/><ellipse cx="23" cy="60" rx="8" ry="10" fill="#c6b18a" transform="rotate(-22 23 60)"/><ellipse cx="23" cy="60" rx="4" ry="6" fill="none" stroke="#a18a65"/><path d="m47 43-2-20 8 18" stroke="#927a54" stroke-width="5" fill="none"/>'+leaf(59,38,-40,.6);}
 else if(type==='crystal'){s+='<path d="m27 62-5-28 9-15 9 14 1 29Z" fill="#aabfb0"/><path d="m38 63 2-42 11-14 12 17-7 39Z" fill="#c1cec0"/><path d="m55 63 8-30 13-6 4 16-11 21Z" fill="#a4b9ab"/><path d="m51 7-2 55m-18-43 1 44m44-36-11 37" stroke="#e2e6d4" stroke-width="1" fill="none"/>';}
 else if(type==='erase'){s+='<path d="m24 46 25-28q4-4 9 0l18 17q4 4 0 8L57 65H42Z" fill="#bbc4a2"/><path d="m24 46 15-17 28 26-10 10H42Z" fill="#dae0c8"/><path d="m39 29 28 26" stroke="#9aac85" stroke-width="1.5"/><path d="M22 66h57" stroke="#a4b68e" stroke-width="2" stroke-linecap="round"/>';}
 else if(type==='butterfly'){s+='<path d="M47 44C14-8 4 34 30 44 1 64 36 74 47 48M49 44C82-8 92 34 66 44 95 64 60 74 49 48" fill="#c9af76"/><path d="M47 44C26 13 22 32 33 39m16 5C70 13 74 32 63 39" fill="#e8d29a"/><path d="M48 35v23m0-22-7-9m7 9 7-9" fill="none" stroke="#8b8054" stroke-width="2"/>';}
 else if(type==='bee'){s+='<ellipse cx="38" cy="30" rx="14" ry="9" fill="#d8e4d6" transform="rotate(-35 38 30)"/><ellipse cx="58" cy="30" rx="14" ry="9" fill="#e6ebd4" transform="rotate(35 58 30)"/><ellipse cx="48" cy="46" rx="24" ry="17" fill="#d7b56a"/><path d="M40 31q-7 15 0 31m16-31q7 15 0 31" stroke="#62563d" stroke-width="7" fill="none"/><circle cx="26" cy="44" r="11" fill="#746044"/><circle cx="22" cy="41" r="3" fill="#302d25"/><circle cx="21" cy="40" r="1" fill="#fff4d7"/><path d="m22 34-5-7m10 6-1-10" stroke="#766044" stroke-width="1.5"/>';}
 else if(type==='frog'){s+='<ellipse cx="48" cy="54" rx="25" ry="13" fill="#7e8d55"/><ellipse cx="48" cy="45" rx="27" ry="17" fill="#8b9861"/><ellipse cx="48" cy="54" rx="17" ry="9" fill="#d2d3a0"/><circle cx="32" cy="32" r="10" fill="#7e8d55"/><circle cx="64" cy="32" r="10" fill="#7e8d55"/><circle cx="32" cy="32" r="6" fill="#d1c578"/><circle cx="64" cy="32" r="6" fill="#d1c578"/><ellipse cx="32" cy="32" rx="4" ry="2.5" fill="#3d5437"/><ellipse cx="64" cy="32" rx="4" ry="2.5" fill="#3d5437"/><path d="M32 47q16 10 32 0m-35 7-10 8m48-8 10 8" stroke="#596f42" stroke-width="2" fill="none"/>';}
 else if(type==='bunny'){s+='<ellipse cx="48" cy="53" rx="23" ry="14" fill="#cdb698"/><ellipse cx="33" cy="63" rx="11" ry="5" fill="#dfcdb0"/><ellipse cx="64" cy="63" rx="11" ry="5" fill="#dfcdb0"/><circle cx="48" cy="36" r="19" fill="#ddc8a9"/><ellipse cx="26" cy="41" rx="7" ry="21" fill="#c8b091" transform="rotate(12 26 41)"/><ellipse cx="70" cy="41" rx="7" ry="21" fill="#c8b091" transform="rotate(-12 70 41)"/><ellipse cx="26" cy="43" rx="3" ry="15" fill="#d4afa0" transform="rotate(12 26 43)"/><ellipse cx="70" cy="43" rx="3" ry="15" fill="#d4afa0" transform="rotate(-12 70 43)"/><circle cx="40" cy="34" r="3" fill="#504d40"/><circle cx="56" cy="34" r="3" fill="#504d40"/><circle cx="39" cy="33" r="1" fill="#fff8df"/><circle cx="55" cy="33" r="1" fill="#fff8df"/><ellipse cx="48" cy="43" rx="4" ry="2.5" fill="#c79b8c"/><path d="m38 43-13-3m13 6-13 3m33-6 13-3m-13 6 13 3" stroke="#ede0c5" stroke-width="1"/>';}
 else if(type==='snail'){s+='<path d="M16 61q5-9 43-8l12-9 8 7v10Z" fill="#b5b98c"/><circle cx="42" cy="44" r="19" fill="#b89c6f"/><path d="M47 56c-25 4-24-30-7-26 19 3 10 25-1 17-7-8 6-13 5-4" fill="none" stroke="#93784e" stroke-width="2"/><path d="m71 48 3-13m1 15 7-10" stroke="#95a371" stroke-width="2"/><circle cx="74" cy="34" r="2" fill="#76845c"/><circle cx="83" cy="39" r="2" fill="#76845c"/>';}
 else if(type==='ladybug'){s+='<path d="m27 43-10-4m12 12-13 3m16 3-7 10m43-24 10-4M67 51l13 3M64 57l7 10" stroke="#7c885c" stroke-width="2" fill="none"/><ellipse cx="48" cy="45" rx="23" ry="20" fill="#c77b60"/><ellipse cx="48" cy="25" rx="10" ry="8" fill="#647253"/><path d="M48 27v36" stroke="#706b4d" stroke-width="2"/>';for(const[x,y]of[[36,37],[33,48],[40,57],[60,37],[63,48],[56,57]])s+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#716e4e"/>';}
 else if(type==='firefly'){s+='<circle cx="48" cy="45" r="25" fill="#e6e4b3" opacity=".4"/><ellipse cx="39" cy="34" rx="10" ry="18" fill="#c5d0ac" transform="rotate(-30 39 34)"/><ellipse cx="57" cy="34" rx="10" ry="18" fill="#d8dfbc" transform="rotate(30 57 34)"/><ellipse cx="48" cy="44" rx="8" ry="16" fill="#9ea56b"/><ellipse cx="48" cy="52" rx="7" ry="8" fill="#d5cf7c"/><circle cx="48" cy="25" r="5" fill="#81925d"/>';}
 return'<svg viewBox="0 0 96 76" aria-hidden="true">'+s+'</svg>';
}
hydrateIcons();
const workspace=window.VerdantWorkspace?.create(()=>localStorage,C.validate);
const editingAllowed=()=>workspace?.editable!==false&&window.VerdantPWA?.canEdit!==false;
const saveStore=window.VerdantSaves.create(()=>localStorage,C.validate,editingAllowed),undo=[],redo=[],canvas=$('#world');
let saveProblemShown=false,gameReady=false;
let worldLoad=null,memories,arrival,quietTimer;
let state,world,selected='fern',category='plants',brush=.85,rotation=0,size=1,inspectId=null,movingId=null,guideTab='journey';
let previewFrame=null,pendingPreview=null,strokePainted=null;
let toastTimer,saveTimer,lastSave=0,lastSaveAttempt=0,lastToast=0,stroke=false,strokeChanged=false,strokePoint=null,lastBrush=0,pointer=null,ambient=null,lastHover=null,lastWeather=null;
const notes=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sculptTools=['raise','lower','smooth','pond'];
function toast(message){if(document.body.classList.contains('ui-hidden'))return;clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');lastToast=performance.now();toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3600);}
function note(message){notes.unshift('Day '+(state.day+1)+' · '+message);if(notes.length>7)notes.pop();}
function historyButtons(){for(const [selector,rows,verb]of [['#undoBtn',undo,'Undo'],['#redoBtn',redo,'Redo']]){const button=$(selector);button.disabled=!rows.length;button.title=verb+(rows.length?' '+rows.at(-1).label:' last edit');button.setAttribute('aria-label',button.title);}$('#phoneUndo').disabled=!undo.length;$('#phoneUndo').setAttribute('aria-label',$('#undoBtn').title);}
function sealHistory(force=false){const entry=undo.at(-1);if(entry&&(!entry.after||force)){entry.after=JSON.stringify(state);entry.edit=window.VerdantWorkspace?.createEdit(JSON.parse(entry.before),state,entry.label);}}
function captureBeforeEdit(){sealHistory();return JSON.stringify(state);}
function snapshot(label='garden edit',kind='edit',before=captureBeforeEdit()){undo.push({before,after:null,label:typeof label==='string'?label:'change sunlight',kind});if(undo.length>24)undo.shift();redo.length=0;historyButtons();}
function requireEditing(){if(editingAllowed()&&!world?.contextLost)return true;toast(window.VerdantPWA?.blockReason||'This tab is viewing. Close the other editing tab, then use this tab or reload.');return false;}
function saveFeedback(status,text){
  const mobile=$('#phoneSaved');
  if(mobile.dataset.state!==status){
    mobile.dataset.state=status;
    mobile.textContent=status==='saved'?'Saved':status==='pending'?'Saving…':'Not saved';
  }
  mobile.title=text;
  const label=$('#saveStatus');label.dataset.state=status;if(label.textContent!==text)label.textContent=text;$$('[data-settings-save-status]').forEach(e=>{e.dataset.state=status;if(e.textContent!==text)e.textContent=text;});}
function save(announce=false,checkpoint=false,next=state){
  if(!gameReady)return false; // Loading or recovering must never commit the reconstructed world.
  if(next===state){sealHistory();workspace?.savePreferences(state);}clearTimeout(saveTimer);lastSaveAttempt=performance.now();const result=saveStore.save(next,{checkpoint,manual:announce});
  if(result.ok){lastSave=performance.now();memories?.saved();saveProblemShown=false;$('#saveWarning').hidden=result.historySaved!==false&&result.mirrorSaved!==false&&!workspace?.preferenceError;if(workspace?.preferenceError)$('#saveWarningText').textContent='Your garden is saved, but device settings could not be confirmed. Retry saving or export a copy.';else if(result.historySaved===false||result.mirrorSaved===false)$('#saveWarningText').textContent='Your garden is saved. There wasn’t room to confirm every backup. Export a copy or free storage.';saveFeedback('saved','Saved on this device');if($('#lastSavedInfo'))$('#lastSavedInfo').textContent='Last saved '+new Date().toLocaleTimeString()+'.';if(announce)toast(workspace?.preferenceError?'Your garden is saved. Device settings need a retry.':'Your garden and settings are saved.');return true;}
  $('#saveWarning').hidden=false;$('#saveWarningText').textContent=result.code==='conflict'?'Another tab saved a different world. Export this copy, then load the saved world to continue safely.':'Browser storage could not save your changes. Export a copy now, then retry saving.';$('#loadSavedCopy').hidden=result.code!=='conflict';
  saveFeedback('error',result.code==='conflict'?'Another tab changed this world':'Not saved · retry or export');
  if(announce||!saveProblemShown){toast(result.code==='conflict'?'Another tab saved this world. Export this copy or reload before saving.':'Saving is unavailable. Export your world before leaving.');saveProblemShown=true;}return false;
}
window.addEventListener('verdant:save',event=>{const ok=gameReady&&state?save(false,!!event.checkpoint):worldLoad?.status==='new'||event.checkpoint&&saveStore.checkpointOriginal().ok;if(!ok)event.preventDefault();});
function showSaveRecovery(result){
  $('#loading').hidden=true;$('#recoveryMessage').textContent=result.code==='storage-unavailable'?'Browser storage is unavailable. Your saved world has not been replaced. Restore storage access and retry.':'Your existing saved world could not be loaded safely. It has not been replaced with a new world. Download a copy, retry, or restore an available backup.';
  $('#downloadRecovery').disabled=saveStore.raw()===null;$('#restoreBackup').hidden=!result.backupAvailable;openDialog('#saveRecoveryDialog');
  if(window.VerdantMemories&&result.code!=='storage-unavailable'){
    window.VerdantMemories.store().list().then(rows=>{
      for(const row of rows.reverse()){
        let garden;
        try{garden=C.validate(JSON.parse(row.data));}catch{continue;}
        const button=$('#recoverMemory');
        button.textContent='Restore garden from '+new Date(row.time).toLocaleDateString()+' · '+window.VerdantMemories.describe(garden);
        button.hidden=false;
        button.onclick=()=>{
          if(saveStore.restoreFromRaw(row.data).ok)location.reload();
          else $('#recoveryMessage').textContent='Could not safely restore this memory. Check storage space and close other open copies of the game.';
        };
        break;
      }
    }).catch(()=>{ /* The primary recovery tools remain available. */ });
  }
}
$('#saveRecoveryDialog').addEventListener('cancel',event=>event.preventDefault());
document.addEventListener('click',event=>{
  if(event.target.closest('[data-export-world]'))exportWorld();
  if(event.target.closest('[data-open-backups]')&&state)openBackups();
  if(event.target.closest('#startupRetry'))location.reload();
  if(event.target.closest('#downloadRecovery,[data-export-original]')){const raw=saveStore.raw();if(raw===null)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='verdant-saved-world-recovery.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  if(event.target.closest('#retrySaveLoad'))location.reload();
  if(event.target.closest('#recoveryImportBtn'))$('#recoveryImport').click();
  if(event.target.closest('#restoreBackup')){const result=saveStore.restoreBackup();if(result.ok)location.reload();else $('#recoveryMessage').textContent='The backup could not be restored. The existing saved data has been kept. Download it before trying another browser or device.';}
});
$('#recoveryImport').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  try{if(file.size>2*1024*1024)throw Error('Choose a Verdant world file under 2 MB.');const result=saveStore.restoreFromRaw(await file.text());if(result.ok)location.reload();else $('#recoveryMessage').textContent='This file could not be restored. Your existing data has been kept. Choose a valid exported world or retry storage access.';}
  catch(error){$('#recoveryMessage').textContent=error.message;}event.target.value='';
});
// Completed edits are durable before another tap or reload. Only continuous
// brush/slider input is batched, then flushed when the gesture commits.
function changed({defer=false}={}){clearTimeout(saveTimer);saveFeedback('pending','Saving your changes…');if(defer)saveTimer=setTimeout(()=>save(),800);else save();}
function handleEvents(events=[],action=''){
  const sprout=events.find(event=>event.type==='birth'&&event.entity.discovery);
  if(sprout)toast('A new find · '+sprout.entity.discovery);
  for(const event of events){if(event.type==='birth'&&!world.visuals.has(event.entity.id))world.addEntity(event.entity);note(event.type==='mission'?'Chapter complete: '+event.title:event.type==='discovery'?'Discovered: '+event.title:event.title);}
  const wins=events.filter(e=>e.type==='mission'),finds=events.filter(e=>e.type==='discovery');
  const parts=action?[action]:[];
  const bonus=wins.reduce((n,e)=>n+e.reward,0);
  if(finds.length)parts.push((finds.length===1?finds[0].title:finds.length+' discoveries')+' +'+finds.length*5);
  if(wins.length)parts.push((wins.length===1?wins[0].title+' complete':wins.length+' chapters complete')+' +'+bonus);
  if(!parts.length)return;
  const message=parts.join(' · ')+(state.seeds===9999?' · Seed limit reached':bonus||finds.length||/[+−]\d/.test(action)?' seeds':'');
  // Keep the action and total reward legible on a phone. The itemized
  // breakdown remains available in My plants.
  const compact=window.innerWidth<=900&&message.length>54&&action&&(wins.length||finds.length);
  if(compact){
    const reward=bonus+finds.length*5;
    const brief=action.startsWith('A little rain')?'Misted':action.startsWith('A breath of fresh air')?'Vented':action;
    const reason=wins.length&&finds.length?'Rewards':wins.length>1?wins.length+' chapters':wins.length?'Chapter complete':'Discoveries';
    toast(brief+' · '+(state.seeds===9999?'Seed limit reached':reason+' +'+reward+' seeds'));
  }else toast(message+(wins.length>1?' · Details in My plants':''));
  if(!wins.length&&!finds.length)return;
  const details=[action,...finds.map(e=>e.title+' +5'),...wins.map(e=>e.title+' +'+e.reward)].filter(Boolean);
  $('#lastReward').textContent='Last reward · '+details.join(' · ')+' seeds.'+(wins.length>1?' Earlier gardening counted toward these chapters too.':'')+(finds.some(e=>e.id==='night')?' Dusk follows the garden clock, even in locked daylight.':'');
  $('#lastReward').hidden=false;
  playNotes([523.25,659.25,783.99]);
}
function counts(){return{plants:state.entities.filter(e=>C.ELEMENTS[e.type].category==='plants').length,creatures:C.WILDLIFE_ENABLED?state.entities.filter(e=>C.ELEMENTS[e.type].creature).length:0};}
let suggestion=null,demo=null,recentPlant=null,sproutTimer,practiced=false;
function hideSprout(){
  clearTimeout(sproutTimer);recentPlant=null;$('#newSprout').hidden=true;
}
function markSprout(e){
  hideSprout();
  if(demo||document.body.classList.contains('ui-hidden'))return;
  recentPlant=e;
  $('#newSprout').textContent='View '+C.ELEMENTS[e.type].label.toLowerCase();
  sproutTimer=setTimeout(hideSprout,8000);
  world.renderDirty=true;
}
function ownPlants(){
  return state.entities.filter(e=>e.origin==='player'&&C.ELEMENTS[e.type].category==='plants');
}
function plantStatus(e,soil=C.localConditions(e.x,e.z,state,e)){
  const stage=C.isReady(e)?'Ready · +'+C.yieldFor(e)+' seeds':e.growth>=.8&&e.health>=.55?'Seeds '+Math.floor((e.harvest||0)*100)+'% ready':Math.floor(Math.min(1,e.growth)*100)+'% grown';
  return stage+' · '+Math.round(soil.moisture*100)+'% moisture';
}
function visitPlant(id){
  select('observe');
  world.lookCloser(id);
  refreshUI();$('#stepAction').focus();
}
function openPlants(){
  const plants=ownPlants().reverse(),conditions=C.plantConditions(state),complete=state.mission>=C.MISSIONS.length;
  $('#plantsIntro').textContent=plants.length?'Your plantings, newest first. Choose one for a closer look.':'Plant something in Build to find it here later.';
  $('#plantList').innerHTML=plants.map(e=>'<button type="button" data-visit="'+e.id+'"><span>'+art(e.type)+'</span><span><strong>'+C.ELEMENTS[e.type].label+'</strong><small>'+plantStatus(e,conditions.get(e.id))+'</small></span>'+icon('arrowRight')+'</button>').join('');
  $('#designs').hidden=!complete;
  if(complete)$('#planList').innerHTML=C.gardenPlans(state).map(plan=>{
    const active=state.stats.plan===plan.index,done=!plan.left.length;
    const recipe=[...new Set(plan.recipe)].map(type=>{
      const total=plan.recipe.filter(t=>t===type).length;
      return C.ELEMENTS[type].label+' '+(total-plan.left.filter(t=>t===type).length)+'/'+total;
    }).join(' · ');
    const label=active?'Stop following':done?'Complete':'Try '+C.ELEMENTS[plan.left[0]].label.toLowerCase();
    return '<article><span>'+art(plan.left[0]||plan.recipe[0])+'</span><div><strong>'+plan.title+(done?' ✓':'')+'</strong><small>'+recipe+'</small><p>'+plan.hint+'</p></div>'+
      (done&&!active?'':'<button data-plan="'+plan.index+'" aria-label="'+label+' · '+plan.title+'">'+label+'</button>')+'</article>';
  }).join('');
  openDialog('#plantsDialog');$('#plantsDialog').scrollTop=0;
}
function bindPlants(){
  $('#myPlants').addEventListener('click',openPlants);
  $('#newSprout').addEventListener('click',()=>{if(recentPlant)visitPlant(recentPlant.id);});
  const dialog=$('#plantsDialog');
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button[data-visit],button[data-plan]');
    if(!button)return;
    const {visit,plan}=button.dataset;
    if(plan!==undefined&&!requireEditing())return;
    // Let the modal finish restoring the camera and focus before placing a pin.
    dialog.addEventListener('close',()=>{
      if(visit!==undefined){visitPlant(Number(visit));return;}
      const index=Number(plan),active=state.stats.plan===index;
      sealHistory();
      if(active)delete state.stats.plan;else state.stats.plan=index;
      changed();select('observe');refreshUI();
      const next=C.gardenPlans(state)[index].left[0];
      if(!active&&next)suggestPlant(next);
      $('#stepAction').focus();
    },{once:true});
    dialog.close();
  });
}
function clearSuggestion(){
  if(suggestion)world?.showBrush(null);
  suggestion=null;
  $('#sitePin').hidden=true;
  $('#siteHalo').hidden=true;
}
function siteReason(site){
  const hints={shade:'Sheltered by a juniper',wetland:'Damp soil at the water’s edge',pollination:'A meadow beside groundcover',compost:'Rich soil beside driftwood',night:'Damp moss after dark'};
  const c=site.conditions;
  return hints[site.discovery]||[c.moisture>.65?'Moist soil':c.moisture<.4?'Drier soil':'Lightly moist soil',c.shade>.06?'under cover':c.light>.6?'in bright light':'in soft light'].join(' ');
}
function currentStep(){
  if(world.closeup&&['observe','inspect'].includes(selected))return {action:'overview'};
  if(suggestion)return {action:suggestion.hill?'shape':'confirm',type:suggestion.sites[suggestion.index].e.type};
  if(C.ELEMENTS[selected]?.category==='plants')return {action:'suggest',type:selected};
  if(selected!=='observe'&&selected!=='inspect')return {action:'done'};
  return C.gardenStep(state);
}
function refreshSteps(progress){
  const phone=window.innerWidth<=900,actions=$('#gardenActions'),container=phone?$('.phone-context'):$('.journal');
  if(actions.parentNode!==container)container.insertBefore(actions,phone?$('#phoneUndo'):$('#journalOpen'));
  const step=currentStep(),def=C.ELEMENTS[step.type],manual=selected===step.type;
  const cost=state.mode==='sandbox'?0:C.COSTS[step.type]||0,low=cost>state.seeds;
  const own=ownPlants();
  $('#myPlants').hidden=!own.length&&state.mission<C.MISSIONS.length;
  $('#myPlantCount').textContent='My plants · '+own.length;
  const batch=step.action==='harvest'?C.harvestBatch(state,null,step.limit):[];
  const labels={
    overview:'Full garden',plans:'Garden plans',shape:'Raise here',
    suggest:low?'Free refill':manual?'Find a spot':'Try '+def?.label.toLowerCase(),
    confirm:phone?'Plant here':'Plant here'+(cost?' · '+cost:''),
    raise:'Raise soil',vent:'Vent garden',mist:'Mist garden',care:'Open care',revive:'Revive garden',
    harvest:'Harvest +'+batch.reduce((sum,e)=>sum+C.yieldFor(e),0),resume:'Resume',faster:'Grow at 5×',watch:'Watch garden',
    discoveries:'See hints',explore:'Unwind',done:'Done'
  };
  const button=$('#stepAction'),label=labels[step.action];
  button.setAttribute('aria-describedby',phone?(step.action==='confirm'?'phoneToolHint phoneSiteFacts':'phoneToolHint'):'missionText');
  if(button.textContent!==label)button.textContent=label;
  button.setAttribute('aria-label',step.action==='confirm'?'Plant '+def.label+' here for '+cost+' seeds':label);
  $('#nextSite').hidden=!suggestion||suggestion.sites.length<2;
  $('#cancelSite').hidden=!suggestion;
  $('#playDemo').hidden=practiced||!!suggestion||selected!=='observe'||state.stats.planted>0||state.mission>0;
  $('#phoneUndo').hidden=!!suggestion||!undo.length;
  actions.hidden=selected==='move';
  const mission=C.MISSIONS[state.mission],p=progress;
  let title=mission?mission.title+' · '+(mission.id==='balance'?Math.round(p.ratio*100)+'%':Math.floor(p.value)+'/'+p.target):'Sanctuary complete';
  const water='Soil moisture '+Math.round(state.moisture*100)+'%. ';
  const help={raise:'Preview a small hill on open soil.',mist:water+'Mist adds water.',vent:water+'Vent lets it dry.',resume:'Resume time to let plants grow.',harvest:'Pick seeds from '+batch.length+(batch.length===1?' plant.':' plants.')+(state.entities.filter(C.isReady).length>batch.length?' Save the rest for later.':' More seeds will grow.'),revive:'Your landscape is still here.',care:'Tend your garden to restore health.'};
  if(mission?.id==='diversity')help.suggest='Still to plant · '+C.RECIPES[state.biome].filter(t=>!own.some(e=>e.type===t)).map(t=>C.ELEMENTS[t].label).join(', ');
  if(mission?.id==='grow'||mission?.id==='harvest'){
    help.faster='Let time pass or speed up growth.';
    help.watch='Plants grow on their own. Enjoy the view.';
    if(mission.id==='harvest'&&step.action==='watch'){
      const progress=Math.floor(100*state.entities.reduce((best,e)=>Math.max(best,e.harvest||0),0));
      help.watch=progress?'Next harvest · '+progress+'% ready.':'Seeds form at 80% growth.';
    }
  }
  if(step.action==='plans'||step.plan){
    const plan=step.plan;
    title=plan?plan.title+(plan.left.length?'':' complete'):'All 8 chapters complete';
    const count=plan?plan.count+' / '+plan.recipe.length+' planted':step.plans.filter(p=>!p.left.length).length+' / 3 plans';
    help[step.action]=plan?.left.length?plan.hint:step.plans.every(p=>!p.left.length)?'All three plans are growing. Enjoy your garden.':'Choose a planting plan or grow freely.';
    $('#chapterLabel').textContent='GARDEN PLANS';
    $('#missionTitle').textContent=title;
    $('#missionCount').textContent=count;
    $('#missionReward').textContent='At your pace';
    $('#missionBar').style.width=(plan?plan.count/plan.recipe.length:1)*100+'%';
    if(phone&&plan?.left.length)title+=' · '+plan.count+'/'+plan.recipe.length;
  }
  if(step.action==='overview'){
    const e=state.entities.find(e=>e.id===world.closeupId);
    title=e?C.ELEMENTS[e.type].label:'Close-up';
    help.overview=e&&C.ELEMENTS[e.type].category==='plants'?plantStatus(e):'Return to your garden when you’re ready.';
    $('#missionTitle').textContent=title;
  }
  if(step.waitingForTree)help[step.action]='Let your juniper grow big enough to cast shade.';
  const site=suggestion?.sites[suggestion.index];
  if(state.mode==='sandbox'&&mission&&step.action!=='overview'){
    $('#chapterLabel').textContent='FREE BUILD';
    $('#missionTitle').textContent='Grow at your pace';
    $('#missionText').textContent='Choose any plant and tap the soil. There’s no seed cost.';
    $('#missionBar').style.width='100%';
    $('#missionCount').textContent=state.discoveries.length+' / 5 discoveries';
    $('#missionReward').textContent='Unlimited seeds';
  }
  const hill=suggestion?.hill;
  if(hill){
    $('#missionText').textContent='Raise a small hill at the ring or tap open soil to shape your own.';
  }else if(site){
    site.conditions=C.localConditions(site.e.x,site.e.z,state);
    $('#missionText').textContent=def.label+' · '+siteReason(site)+'. '+Math.round(site.conditions.light*100)+'% light · '+Math.round(site.conditions.moisture*100)+'% moisture.';
  }else if(help[step.action])$('#missionText').textContent=help[step.action];
  if(phone){
    const facts=$('#phoneSiteFacts');
    facts.hidden=!site||!!hill;
    if(hill){
      $('#phoneToolName').textContent='Build a little hill';
      $('#phoneToolHint').textContent='Raise here or tap open soil.';
    }else if(site){
      $('#phoneToolName').textContent=def.label+(cost?' · '+cost+' seeds':' · Free');
      const c=site.conditions;
      $('#phoneToolHint').textContent=C.plantAdvice(site.e.type,c,site.crowded,true);
      const values=Math.round(c.light*100)+'% light · '+Math.round(c.moisture*100)+'% moisture';
      if(facts.textContent!==values)facts.textContent=values;
    }else if(['observe','inspect'].includes(selected)&&step.action!=='explore'){
      $('#phoneToolName').textContent=title;
      $('#phoneToolHint').textContent=help[step.action]|| (mission?.id==='roots'?(state.stats.planted?'Try another plant or pick one in Build.':'Preview a spot for your first plant.'):mission?.text||'Explore at your own pace.');
    }else if(manual&&def)$('#phoneToolHint').textContent=(def.sun>.7?'Bright light':def.sun<.5?'Shade':'Soft light')+' · '+(def.water>.65?'moist soil':def.water<.35?'dry soil':'light watering');
  }
}
function suggestPlant(type){
  if(!requireEditing())return;
  if(state.mode==='journey'&&state.seeds<C.COSTS[type]){replenishSeeds();return;}
  const sites=C.plantingSites(state,type,{rotation,size,accept:e=>world.canPlacePlant(e).ok});
  if(!sites.length){
    clearSuggestion();refreshUI();
    toast('No open spot for this size. Try a smaller plant or move a neighbor.');
    return;
  }
  category='plants';
  select('observe');
  world.resetCamera();
  suggestion={sites,index:0};
  previewSuggestion();
  refreshUI();
  world.renderDirty=true;
}
function previewSuggestion(){
  const site=suggestion.sites[suggestion.index],{e}=site;
  if(suggestion.hill){
    world.showBrush(e,'raise',site.radius);
    $('#hintText').textContent='The ring marks the hill. Choose Raise here or shape your own.';
    return;
  }
  world.showPreview?.(e,e.type,e.rotation,e.scale/C.ELEMENTS[e.type].scale,true);
  $('#hintText').textContent=(state.maturePreview!==false?'Ring shows mature width. ':'')+C.plantAdvice(e.type,site.conditions,site.crowded);
}
function suggestHill(){
  if(!requireEditing())return;
  const sites=C.hillSites(state);
  category='terrain';select('raise');
  if(!sites.length){toast('Tap the soil once to raise a hill. You can undo it.');return;}
  world.resetCamera();
  suggestion={sites,index:0,hill:true};
  previewSuggestion();refreshUI();
}
function raiseHill(){
  if(!requireEditing())return;
  const {e,radius}=suggestion.sites[suggestion.index];
  if(C.heightAt(e.x,e.z,state)<state.water+.015){suggestHill();return;}
  const before=captureBeforeEdit();
  if(!C.sculpt(state,e.x,e.z,'raise',radius,.19,1.4)){
    select('observe');toast('Try another patch of soil.');return;
  }
  snapshot('raise hill','edit',before);
  const events=C.recordSculpt(state);
  world.refreshTerrain();
  select('observe');changed();refreshUI();
  handleEvents(events,'Hill raised');
}
function runStep(){
  const step=currentStep();
  switch(step.action){
    case 'suggest':suggestPlant(step.type);break;
    case 'confirm':{
      const {e}=suggestion.sites[suggestion.index];
      if(!requireEditing())return;
      clearSuggestion();
      const result=placeSpecimen(e.type,e.x,e.z,{rotation:e.rotation,size:e.scale/C.ELEMENTS[e.type].scale});
      if(!result.ok)refreshUI();
      break;
    }
    case 'raise':suggestHill();break;
    case 'shape':raiseHill();break;
    case 'done':select('observe');break;
    case 'harvest':harvest(null,step.limit);break;
    case 'overview':world.resetCamera();refreshUI();break;
    case 'plans':openPlants();break;
    case 'resume':$('#pauseBtn').click();break;
    case 'faster':$('[data-speed="5"]').click();break;
    case 'vent':case 'mist':case 'revive':doCare(step.action);break;
    case 'care':toggleCare();setSettingsTab('garden');break;
    case 'discoveries':openGuide('discoveries');break;
    case 'explore':case 'watch':toggleUI();break;
  }
}
function bindSteps(){
  $('#stepAction').addEventListener('click',runStep);
  $('#sitePin').addEventListener('click',()=>{if(suggestion)runStep();});
  $('#nextSite').addEventListener('click',()=>{
    if(!suggestion)return;
    suggestion.index=(suggestion.index+1)%suggestion.sites.length;
    previewSuggestion();
    refreshUI();world.renderDirty=true;
  });
  $('#cancelSite').addEventListener('click',()=>{select('observe');$('#stepAction').focus();});
  world.scene.onBeforeRenderObservable?.add(()=>{
    if(recentPlant){
      const p=world.projectSite(recentPlant),pin=$('#newSprout');
      pin.hidden=!p;
      if(p)pin.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-115%)';
    }
    const preview=demo?.step===1?demo:suggestion;
    if(!preview)return;
    const {e}=preview.sites[preview.index],pin=$(demo?'#demoPin':'#sitePin');
    const p=world.projectSite(e,true),halo=$(demo?'#demoHalo':'#siteHalo');
    if(pin.hidden===!!p)pin.hidden=!p;
    if(halo.hidden===!!p?.width)halo.hidden=!p?.width;
    if(p){
      const position='translate3d('+p.x+'px,'+p.y+'px,0)';
      const lift=p.width?Math.min(32,Math.max(14,p.height/2+5)):0;
      const marker=position+' translate(-50%,-100%) translateY(-'+lift+'px)';
      // CSS serializes transforms differently across browsers. Cache our
      // projection so a still camera causes no style writes between frames.
      if(preview.marker!==marker||preview.width!==p.width||preview.height!==p.height){
        preview.marker=marker;preview.width=p.width;preview.height=p.height;
        pin.style.transform=marker;
        if(p.width){
          halo.style.width=p.width+'px';
          halo.style.height=p.height+'px';
          halo.style.transform=position+' translate(-50%,-50%)';
        }
      }
      if(pin.dataset.type!==e.type){
        pin.dataset.type=e.type;
        pin.innerHTML=icon(e.type==='raise'?'mountain':demo?'leaf':'sprout');
        pin.setAttribute('aria-label',e.type==='raise'?'Raise soil at the marked spot':'Plant '+C.ELEMENTS[e.type].label+' at the marked spot');
      }
    }
  });
}
// The renderer borrows a disposable garden. Saves, undo and page lifecycle
// handlers always refer to the player's state, even if the tab closes mid-demo.
function bindDemo(){
  const dialog=$('#demoDialog'),action=$('#demoAction'),pin=$('#demoPin');
  function openDemo(){
    if(demo||world.contextLost)return;
    if($('#helpDialog').open)$('#helpDialog').close();
    const garden=C.generate('sunshine','woodland');
    garden.entities=garden.entities.filter(e=>e.type!=='flower'&&e.type!=='log'&&(e.type!=='fern'||e.z>0));
    Object.assign(garden,{motion:state.motion,graphics:state.graphics,batteryMode:state.batteryMode,weather:'clear',wildGrowth:false});
    const camera=world.camera;
    demo={garden,step:0,index:0,history:[],camera:{alpha:camera.alpha,beta:camera.beta,zoom:camera.radius/world.baseRadius},
      weather:{mistFog:world.mistFog,ventClear:world.ventClear,raining:world.raining,condensationLevel:world.condensationLevel}};
    openDialog('#demoDialog');
    world.rebuild(garden);
    world.mistFog=world.ventClear=0;
    world.condensationLevel=0;
    // Leave the new sprout visible above the bank and clear of taller neighbors.
    demo.sites=C.plantingSites(garden,'flower',{accept:e=>{
      if(e.z>=0||Math.abs(e.x)>3.4||Math.hypot(e.x,e.z)>3.95)return false;
      if(garden.entities.some(a=>Math.hypot(e.x-a.x,e.z-a.z)<.8))return false;
      const h=C.heightAt(e.x,e.z,garden);
      const level=[[.46,0],[-.46,0],[0,.46],[0,-.46]].every(([x,z])=>Math.abs(C.heightAt(e.x+x,e.z+z,garden)-h)<.12);
      return level&&world.canPlacePlant(e).ok;
    }});
    if(!demo.sites.length)demo.sites=C.plantingSites(garden,'flower',{accept:e=>world.canPlacePlant(e).ok});
    if(!demo.sites.length){dialog.close();toast('Practice is unavailable. Open How to play for planting tips.');return;}
    showStep();
  }
  function showStep(){
    const {step,index,sites,earned}=demo;
    const site=sites[index],cost=C.COSTS.flower;
    const next=window.innerWidth<=900?'Find Harvest and Unwind in Tools.':'Drag to turn the garden or choose Unwind.';
    const first=editingAllowed()&&state.mode==='journey'&&state.mission===0&&!state.stats.planted&&selected==='observe'&&state.seeds>=C.COSTS[C.gardenStep(state).type];
    demo.first=first?C.gardenStep(state).type:null;
    const startLabel=first?'Try '+C.ELEMENTS[demo.first].label.toLowerCase():'Back to my garden';
    const handoff=first?startLabel+' in your own garden. Preview for free. Planting costs '+C.COSTS[demo.first]+' seeds.':'Your garden is just as you left it. '+next;
    const lessons=[
      ['Plant a wildflower','Practice here without spending your seeds. Choose Find a spot to check the light, soil and room to grow.','Find a spot','search'],
      ['Look for the leaf','The ring shows how wide it will grow. Tap the leaf or choose Plant here for '+cost+' practice seeds.','Plant here','sprout'],
      ['Give it a little rain','Misting adds water to the soil. We’ll also speed up time so you can see your flower bloom.','Mist garden','rain'],
      ['Gather fresh seeds','Your flower is ready. Harvest collects seeds for more plants and leaves the flower in place.','Harvest seeds','seed'],
      ['You collected '+earned+' seeds',handoff,startLabel,first?'search':'arrowRight']
    ];
    const [title,text,label,symbol]=lessons[step];
    $('#demoStep').textContent=step===4?'Demo complete':'Step '+(step+1)+' of 4'+(step===1&&sites.length>1?'  ·  Spot '+(index+1)+' of '+sites.length:'');
    $('#demoTitle').textContent=title;
    $('#demoText').textContent=text;
    $$('.demo-track i').forEach((part,i)=>part.classList.toggle('lit',i<=step));
    $('#demoBack').hidden=!step;
    $('#demoShuffle').hidden=step!==1||sites.length<2;
    pin.hidden=true;
    $('#demoHalo').hidden=true;
    action.innerHTML=icon(symbol)+label;
    action.setAttribute('aria-describedby','demoText');
    world.showBrush(null);
    world.resize();
    if(step>=2){
      if(world.growthView?.id!==site.e.id)world.frameSeedling(site.e);
    }else{
      world.resetCamera();
      if(step===1)world.showPreview?.(site.e,'flower',site.e.rotation,1,true);
    }
    world.renderDirty=true;
    action.focus({preventScroll:true});
  }
  function advanceDemo(){
    if(!demo)return;
    const {step,garden,sites,index,history}=demo,e=sites[index].e;
    if(step===4){demo.previewOnExit=demo.first;dialog.close();return;}
    if(step>0)history[step]=JSON.stringify(garden);
    if(step===1){
      const result=C.place(garden,'flower',e.x,e.z,{rotation:e.rotation});
      if(!result.ok){dialog.close();toast(result.reason);return;}
      // Let the new shoot reach a visible size before the watering lesson.
      C.advance(garden,7);
      world.addEntity(result.entity);
      world.sprout?.(result.entity.id);
      playNotes([392,523.25]);
    }else if(step===2){
      C.care(garden,'mist');
      world.bloomSeedling?.(e.id);
      C.advance(garden,25);
      world.updateClimate(true);
      world.mist();
    }else if(step===3){
      demo.earned=C.harvest(garden,e.id).seeds;
      playNotes([523.25,659.25,783.99]);
    }
    demo.step++;
    showStep();
  }
  $('#playDemo').addEventListener('click',openDemo);
  $('#helpDemo').addEventListener('click',openDemo);
  action.addEventListener('click',advanceDemo);
  pin.addEventListener('click',()=>{if(demo?.step===1)advanceDemo();});
  $('#demoShuffle').addEventListener('click',()=>{
    demo.index=(demo.index+1)%demo.sites.length;
    showStep();
    $('#demoShuffle').focus();
  });
  $('#demoBack').addEventListener('click',()=>{
    if(!demo?.step)return;
    demo.step--;
    if(demo.step>0){
      demo.garden=JSON.parse(demo.history[demo.step]);
      world.rebuild(demo.garden);
      world.mistFog=world.condensationLevel=0;
    }
    showStep();
  });
  dialog.addEventListener('close',()=>{
    if(!demo)return;
    const {camera,weather,previewOnExit}=demo;
    const finished=demo.step===4;
    if(finished)practiced=true;
    $('#demoHalo').hidden=true;
    demo=null;
    pin.hidden=true;
    world.rebuild(state);
    Object.assign(world,weather);
    world.resize();
    world.resetCamera();
    if(Number.isFinite(camera.zoom)){
      world.camera.alpha=camera.alpha;
      world.camera.beta=camera.beta;
      world.camera.radius=camera.zoom*world.baseRadius;
    }
    refreshUI();
    if(previewOnExit&&editingAllowed())suggestPlant(previewOnExit);
    const target=window.innerWidth<=900?'#phoneExplore':'#helpBtn';
    const start=finished?$('#stepAction'):$('#playDemo');
    (start.getClientRects?.().length?start:$(target)).focus({preventScroll:true});
  });
}
function refreshJournal(){
  const m=C.MISSIONS[state.mission],progress=C.missionProgress(state);$('#chapterLabel').textContent=m?'GARDEN JOURNEY · '+String(state.mission+1).padStart(2,'0')+' / 08':'YOUR LITTLE SANCTUARY';
  $('#missionTitle').textContent=m?m.title:'A world that gives back';$('#missionText').textContent=m?m.text:'Every chapter complete. Keep growing, explore a new biome, or make something entirely your own.';
  $('#missionBar').style.width=progress.ratio*100+'%';$('#missionCount').textContent=m?(m.id==='balance'?Math.round(progress.ratio*100)+'% balanced':Math.floor(progress.value)+' / '+progress.target+' '+m.unit):'8 / 8 chapters complete';$('#missionReward').textContent=m?'+'+m.reward+' seeds':'Sanctuary established';
  return progress;
}
function syncControlValue(selector,value){const element=$(selector);if(document.activeElement!==element&&element.value!==String(value))element.value=String(value);}
function setIcon(el,name,locked=false){
  const key=name+(locked?'-locked':'');
  if(el.dataset.symbol===key)return;
  el.innerHTML=icon(name)+(locked?'<span class="lighting-lock">'+icon('lock')+'</span>':'');
  el.dataset.symbol=key;
}
function refreshUI(){refreshWorkspace();updateSound();
  $('#vesselSummary').textContent=C.VESSEL_SHAPES[state.vesselShape||'bowl'].name+' · '+C.VESSEL_SIZES[state.vesselSize||'standard'].name+' · '+C.BASE_STYLES[state.baseStyle||'stone'].name;
  const health=state.careMode==='pet'?(state.careState.alive?Math.min(state.health,state.careState.vitality):0):state.health;const bio=C.BIOMES[state.biome],pop=counts(),rank=C.rank(state),weather=C.weatherAt(state);$('#worldTitle').textContent=state.gardenName||bio.title;$('#biomeLabel').textContent=bio.name;$('#seedLabel').textContent='SEED '+state.seed;
  $('#seedBalance').textContent=Math.floor(state.seeds);$('#rankLabel').textContent=window.innerWidth<=900?(C.MISSIONS[state.mission]?.title||'Sanctuary complete'):'Lv '+rank.level+' · '+rank.name;$('#seasonLabel').textContent=weather.season;
  $('#plantCount').textContent=pop.plants;$('#creatureCount').textContent=pop.creatures;$('#sunlight').value=Math.round(state.sun*100);$('#sunlightValue').textContent=Math.round(state.sun*100)+'%';$('#moistureValue').textContent=Math.round(state.moisture*100)+'%';$('#moistureBar').style.width=state.moisture*100+'%';$('#healthValue').textContent=Math.round(health*100)+'%';$('#healthBar').style.width=health*100+'%';$('#healthBar').style.background=health<.55?'#bb9a77':'';$('#balanceWord').textContent=health>.75?'Thriving':health>.50?'Settling':'Needs care';
  refreshCare();const plants=state.entities.filter(e=>C.ELEMENTS[e.type].category==='plants'),target=plants.length?plants.reduce((sum,e)=>sum+C.ELEMENTS[e.type].water,0)/plants.length:bio.moisture;
  $('#careToggle').classList.toggle('needs-care',state.careMode==='pet'&&(Math.min(state.careState.food,state.careState.water,state.careState.clean)<.55||state.careState.vitality<.6));$('#ecosystemNote').textContent=state.careMode==='self'?'Self-sustaining protects your plants. Local conditions still shape your landscape.':state.moisture<target-.16?'Dry soil. Mist, rain, or a pond can help.':state.moisture>target+.22?'Very damp. Vent or wait for clear skies.':'Inspect a plant to see its local conditions.';
  $('#weatherLabel').textContent=state.weather==='auto'?'Auto · '+weather.name:weather.name;$('#weatherBtn').title='Weather: '+weather.name+'. Click to cycle Auto, Clear, Rain.';const sky=weather.rain>.2?'rain':weather.kind==='cloudy'?'cloud':'sun';
  setIcon($('#weatherBtn>span:first-child'),sky);
  const mobileSky=$('#phoneSky'),skyText=state.paused?'Paused':weather.name;
  if(mobileSky.textContent!==skyText)mobileSky.textContent=skyText;
  $('.phone-sky').title='Day '+(state.day+1)+' · '+weather.season+' · '+skyText;
  setIcon($('#phoneSkyIcon'),state.paused?'pause':sky==='sun'&&(C.visualHour(state)<6||C.visualHour(state)>19)?'moon':sky);
  $('#dayLabel').textContent='Day '+(state.day+1);$('#timeLabel').textContent=String(Math.floor(state.clock)).padStart(2,'0')+':'+String(Math.floor((state.clock%1)*60)).padStart(2,'0');const night=C.visualHour(state)<6||C.visualHour(state)>19;setIcon($('#dayIcon'),night?'moon':'sun');setIcon($('#nightBtn'),night?'moon':'sun',state.lighting!=='cycle');$('#nightBtn').setAttribute('aria-label','Lighting: '+(state.lighting==='day'?'Daylight locked':state.lighting==='night'?'Moonlight locked':'Natural cycle')+'. Tap to change.');syncControlValue('#growthSelect',state.growthRate);syncControlValue('#lightingSelect',state.lighting);syncControlValue('#graphicsSelect',state.graphics);syncControlValue('#glassSelect',String(state.glassVisible!==false));syncControlValue('#motionSelect',state.motion||'auto');syncControlValue('#matureSelect',String(state.maturePreview!==false));document.body.classList.toggle('reduced-motion',!!world.reducedMotion?.());document.body.classList.toggle('full-motion',state.motion==='full');$('#performanceInfo').textContent=world.performanceReport?.()||'Measuring live frame rate…';setIcon($('#pauseBtn'),state.paused?'play':'pause');$('#pauseBtn').setAttribute('aria-label',state.paused?'Resume ecosystem':'Pause ecosystem');$$('[data-speed]').forEach(b=>{const chosen=Number(b.dataset.speed)===state.speed;b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',b.dataset.speed+'× simulation speed');});
  $('#modeLabel').textContent=state.mode==='sandbox'?'Free build':'Garden Journey';$('#modeCaption').textContent=state.mode==='sandbox'?'Unlimited planting':'Harvest. Grow. Discover.';
  const ready=state.careMode==='pet'&&!state.careState.alive?[]:state.entities.filter(C.isReady),yieldCount=ready.reduce((sum,e)=>sum+C.yieldFor(e),0),refill=C.canRefillSeeds(state),seedAction=ready.length?'Harvest '+ready.length+(ready.length===1?' plant for ':' plants for ')+yieldCount+' seeds':refill?'Refill starter seeds to '+C.STARTER_SEEDS:'Plants are still growing';
  $('#harvestAllBtn').disabled=!ready.length&&!refill;$('#harvestAllBtn').classList.toggle('ready',ready.length>0||refill);$('#harvestAllBtn').classList.toggle('refill',!ready.length&&refill);$('#harvestLabel').textContent=ready.length?'Harvest · +'+yieldCount+' seeds':refill?'Refill to '+C.STARTER_SEEDS+' seeds':'Seeds are growing';$('.desktop-harvest-label').textContent=!ready.length&&refill?'Refill':'Harvest';$('#readyCount').textContent=ready.length;$('#readyCount').hidden=!ready.length;$('#harvestAllBtn').setAttribute('aria-label',seedAction);$('#harvestAllBtn').title=seedAction;
  const fernCount=state.mode==='sandbox'?3:Math.min(3,Math.floor(state.seeds/C.COSTS.fern));$('#addFerns').textContent=fernCount?'Add '+fernCount+' fern'+(fernCount===1?'':'s')+(state.mode==='journey'?' · '+fernCount*C.COSTS.fern+' seeds':' · Free build'):'Add ferns · need 4 seeds';$('#addFerns').disabled=!fernCount;
  $$('.element-card').forEach(b=>b.classList.toggle('unaffordable',state.mode==='journey'&&(C.COSTS[b.dataset.element]||0)>state.seeds));refreshInspector();syncPhoneControls();
  if($('#plantsDialog').open){
    const byId=new Map(state.entities.map(e=>[e.id,e])),conditions=C.plantConditions(state);
    for(const button of $$('#plantList [data-visit]')){
      const e=byId.get(Number(button.dataset.visit));
      if(!e)continue;
      const status=button.querySelector('small'),label=plantStatus(e,conditions.get(e.id));
      if(status.textContent!==label)status.textContent=label;
    }
  }
  if($('#guideDialog').open){const supply=$('.seed-supply');if(supply){
    supply.querySelector('strong').textContent=Math.floor(state.seeds)+' seeds available';
    supply.querySelector('[data-world-action=harvest]').disabled=!ready.length;
    supply.querySelector('[data-world-action=refill]').disabled=!refill;
  }refreshGuideHeader();window.VerdantPWA?.refresh();}
}
function items(){if(category==='plants'){const preferred=state.biome==='desert'?['cactus','succulent','grass','flower','moss','tree']:['fern','moss','clover','flower','mushroom','tree'];return preferred.concat(C.PLANTS.filter(k=>!preferred.includes(k)));}if(category==='terrain')return['raise','lower','smooth','pond','rock','log','crystal','erase'];return C.WILDLIFE_ENABLED?C.CREATURES:[];}
function renderKit(){
  const previousCard = document.activeElement?.closest?.('[data-element]')?.dataset.element;
  const moveActive = selected === 'move' && movingId !== null;
  $('#movePrompt').hidden = !moveActive;
  document.body.classList.toggle('moving-specimen', moveActive);
  if (moveActive) {
    const specimen = state.entities.find(entity => entity.id === movingId);
    $('#moveLabel').textContent = 'Move ' + C.ELEMENTS[specimen.type].label + ' · choose soil';
  }
  $$('.tabs button').forEach(b=>{const chosen=b.dataset.category===category;b.id='category-'+b.dataset.category;b.setAttribute('aria-selected',String(chosen));b.setAttribute('aria-controls','elementGrid');b.setAttribute('tabindex',chosen?'0':'-1');});$('#elementGrid').setAttribute('aria-labelledby','category-'+category);$('#kitCaption').textContent=category==='plants'?'Choose a plant, then click soil or find a spot.':category==='terrain'?'Choose a tool, then tap or drag on the soil.':'Give a neighbor a habitat to call home.';
  // Keep the scrolled catalog in place. Selecting a tool only changes its
  // pressed state, so the illustrated cards can stay mounted.
  const grid=$('#elementGrid'),types=items(),layout=state.mode+'-'+types.join('-');
  if(grid.dataset.layout!==layout){
    grid.dataset.layout=layout;
    grid.style.setProperty('--slots',Math.min(types.length,6));grid.innerHTML=types.map((type,i)=>{const cost=state.mode==='sandbox'?0:C.COSTS[type]||0;return'<button class="element-card '+(selected===type?'active ':'')+(cost?'priced ':'')+(cost>state.seeds?'unaffordable':'')+'" data-element="'+type+'" aria-label="'+C.ELEMENTS[type].name+(cost?' · '+cost+' seeds':'')+'" aria-pressed="'+(selected===type)+'"><span class="card-key">'+(i<9?i+1:'')+'</span><span class="card-check">✓</span><div class="element-art">'+art(type)+'</div><span class="element-label">'+C.ELEMENTS[type].label+'</span>'+(cost?'<span class="card-price">'+cost+icon('seed')+'</span>':'')+'</button>';}).join('');
    if(previousCard)grid.querySelector('[data-element="'+previousCard+'"]')?.focus({preventScroll:true});
  }else{
    for(const card of grid.querySelectorAll('[data-element]')){
      const active=card.dataset.element===selected;
      card.classList.toggle('active',active);
      card.setAttribute('aria-pressed',String(active));
    }
  }
  const def=C.ELEMENTS[selected]||{name:selected==='inspect'?'Get to know your world':selected==='move'?'Find a new home':'Explore your garden',description:selected==='inspect'?'Inspect a plant or landscape element, collect seeds, trim a bonsai, or move a specimen.':selected==='move'?'Tap dry soil to move this element. Escape cancels the move.':'Drag to turn the bowl. Click a plant to see how it’s growing.'};
  $('#elementName').textContent=def.name;$('#elementDescription').textContent=def.description;const pref=$('#elementPreference');pref.hidden=def.category!=='plants';if(!pref.hidden)pref.innerHTML=icon('droplet')+(def.water>.65?'Moist soil':def.water<.35?'Dry soil':'Light watering')+'<span class="pref-divider">·</span>'+icon('sun')+(def.sun>.7?'Bright light':def.sun<.5?'Shade':'Soft light');
  const sculpt=sculptTools.includes(selected);$('#brushControl').hidden=!sculpt;$('#placementTools').hidden=!def||def.tool||['observe','inspect','move'].includes(selected);$('#sizeValue').textContent=size.toFixed(1)+'×';$$('[data-brush]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.brush)===brush));
  $('#orbitBtn').setAttribute('aria-pressed',selected==='observe');$('#inspectBtn').classList.toggle('active',selected==='inspect');$('#inspectBtn').setAttribute('aria-pressed',String(selected==='inspect'));canvas.style.cursor=selected==='observe'?'grab':selected==='inspect'?'pointer':'crosshair';
  const tap=window.innerWidth>900?'Click':'Tap',hint=selected==='observe'?'Drag to orbit · '+tap+' a plant to inspect · Scroll or pinch to zoom':selected==='inspect'?tap+' a plant, stone, or piece of driftwood to inspect it':selected==='move'?tap+' soil to move · Escape to cancel':sculpt?'Drag to sculpt · Right-drag or choose Explore to orbit':selected==='erase'?tap+' an element to remove it · Undo brings it back':tap+' soil to place · R rotates · − / + changes size';$('#hintText').textContent=hint;
  syncPhoneControls();
}
let treeTool=null;
function closeInspector(returnFocus=false){
  const wasOpen=inspectId!==null;
  treeTool=null;
  if(returnFocus){const button=$('#inspectBtn');(window.innerWidth<=900&&button.getClientRects?.().length===0?$('#phoneExplore'):button).focus?.({preventScroll:true});}
  inspectId=null;$('#inspector').hidden=true;document.body.classList.remove('inspecting');
  if(wasOpen){world?.focusEntity(null);world?.requestResize?.();}
}
function select(type,moveId=null,keepCatalog=false){if(world?.closeup&&type!=='inspect')world.resetCamera();closeCare();cancelCanvasGesture();pendingPreview=null;lastHover=null;if(window.innerWidth<=900){const collapsed=!keepCatalog;document.body.classList.toggle('tray-collapsed',collapsed);$('#kitToggle').setAttribute('aria-expanded',String(!collapsed));$('#kitToggle').setAttribute('aria-label',collapsed?'Expand building tray':'Collapse building tray');}movingId=moveId;selected=type;closeInspector();renderKit();world?.showBrush(null);world?.resize();}
function cancelMove() {
  const id = movingId;
  select('inspect');
  if (id !== null) {inspect(id);$('#moveOne').focus?.({preventScroll:true});}
}
function nearestAt(p,max=.80){if(!p)return null;let id=null,best=max;for(const e of state.entities){if(!C.WILDLIFE_ENABLED&&C.ELEMENTS[e.type].creature)continue;const pos=world.visuals.get(e.id)?.root.position||e,d=Math.hypot(p.x-pos.x,p.z-pos.z);if(d<best){best=d;id=e.id;}}return id;}
function inspect(id){hideSprout();clearSuggestion();closeCare();if(id==null){toast('Tap the base or leaves of an element to inspect it.');return;}if(window.innerWidth<=900)document.body.classList.add('tray-collapsed');if(inspectId!==id){const specimen=state.entities.find(e=>e.id===id);if(!specimen)return;fillTransformForm(specimen);treeTool=null;$('#inspectAdvanced').open=false;$$('[data-tree-tool]').forEach(b=>b.setAttribute('aria-pressed','false'));}inspectId=id;$('#inspector').hidden=false;document.body.classList.add('inspecting');world.focusEntity(id);world.nudge?.(id,.6);refreshInspector();syncPhoneControls();}
function refreshInspector(){
  if(inspectId===null)return;const e=state.entities.find(e=>e.id===inspectId);if(!e){closeInspector();return;}const def=C.ELEMENTS[e.type],c=C.localConditions(e.x,e.z,state,e),plant=def.category==='plants',lost=state.careMode==='pet'&&!state.careState.alive,ready=C.isReady(e)&&!lost;$('#inspectArt').innerHTML=art(e.type);$('#inspectName').textContent=def.name;$('#inspectKind').textContent=e.origin==='spread'?'SELF-SEEDED LITTLE LIFE':def.creature?'YOUR TINY NEIGHBOR':def.decoration?'PART OF THE LANDSCAPE':'ROOTED IN YOUR WORLD';
  $('#inspectState').textContent=lost?'Revive your little world in Care':ready?'Golden seeds are ready to collect':plant?(e.health<.55?'Needs a little care':e.growth<.8?'A seedling, still growing':'A mature little life'):def.creature?'Exploring a favorite habitat':'Every small element has a part to play';
  const details=plant?[['Growth',Math.min(100,Math.round(e.growth*100))+'%'],['Vitality',Math.round(e.health*100)+'%'],['Local moisture',Math.round(c.moisture*100)+'%'],['Local light',Math.round(c.light*100)+'%']]:[['Local moisture',Math.round(c.moisture*100)+'%'],['Local light',Math.round(c.light*100)+'%']];$('#inspectDetails').innerHTML=details.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('');
  let tip=def.description;if(plant){const hints=[];if(c.submerged)hints.push('Roots are underwater. Move to higher soil.');else{if(c.moisture<def.water-.18)hints.push('Dry roots: mist, add a pond, or try lower ground.');if(c.moisture>def.water+.20)hints.push('Damp roots: vent or move to higher ground.');if(c.light>def.sun+.18)hints.push('Too bright: lower sunlight or move near a tree.');if(c.light<def.sun-.18)hints.push('More light would help.');}if(c.shade>.05)hints.push('Canopy shade softens the light.');if(c.nutrients>.06)hints.push('Nearby organic matter feeds the soil.');if(e.type==='flower'&&c.pollination)hints.push('This flowering patch is developing seeds.');tip='Local fit '+Math.round(C.suitability(e,state,c)*100)+'%. '+(hints.join(' ')||'Mature healthy plants make new seeds over simulated time.');}$('#inspectTip').textContent=tip;
  const bonsai=e.type==='tree',pruning=e.pruning??1;$('.direct-tools').hidden=!bonsai;$('#bonsaiControls').hidden=!bonsai;if(bonsai){$('#bonsaiStatus').textContent=pruning<1?(e.regrowing?'New shoots':pruning>.76?'Light trim':pruning>.60?'Compact':'Miniature')+' · '+(e.regrowing?'Regrowing':'Shape held'):'Natural canopy';$('#bonsaiNote').textContent=e.regrowing?'New shoots return gradually with simulation time. Glass clearance stays protected.':'Trim upper branches and foliage in small steps. The shape stays compact until you choose Let regrow.';$('#trimBonsai').disabled=lost||(pruning<=.52&&!e.regrowing);$('#regrowBonsai').disabled=lost||pruning>=1||!!e.regrowing;$('#regrowBonsai').textContent=e.regrowing?'Regrowing…':'Let regrow';}
  $('#harvestOne').hidden=!plant;$('#harvestOne').disabled=!ready;$('#harvestOne').textContent=ready?'Harvest +'+(e.type==='tree'?7:e.type==='flower'?5:4):'Seeds '+Math.round((e.harvest||0)*100)+'%';$('#removeOne').textContent='Remove'+(e.paid?' · +'+Math.floor(e.paid*.5):'');
}
function touchTree(x,y){if(!treeTool||inspectId===null)return false;const id=world.pickEntity(x,y);if(id!==inspectId)return false;const branch=world.pickBranch(x,y,id);if(branch===null){toast('Touch an upper branch or its leaves to shape it.');return true;}if(!requireEditing())return true;snapshot(treeTool==='regrow'?'regrow branch':'trim branch');const result=C.trimBranch(state,id,branch,treeTool==='regrow');if(!result.ok){undo.pop();historyButtons();toast(result.reason);return true;}$('#branchChoice').value=String(branch);world.refreshPlant(result.entity);changed();refreshUI();toast(treeTool==='regrow'?'Branch regrowing.':'Branch trimmed. Undo restores its shape.');return true;}
function showAddition(entity){try{world.addEntity(entity);world.sprout?.(entity.id);}catch(error){console.error('Could not draw the added element:',error);$('#rendererBanner').hidden=false;}}
function replenishSeeds(){if(!requireEditing()||!C.canRefillSeeds(state))return;snapshot('refill seeds');C.refillSeeds(state);changed();refreshUI();if($('#guideDialog').open)renderGuide();toast('Starter seeds refilled to '+C.STARTER_SEEDS+'. Your garden and progress are kept.');}
function seedOptions(){const refill=C.canRefillSeeds(state),ready=state.entities.some(C.isReady)&&!(state.careMode==='pet'&&!state.careState.alive);return '<section class="seed-supply"><strong>'+Math.floor(state.seeds)+' seeds available</strong><p>Harvest mature plants for seeds. Free starter refills are available below '+C.SEED_REFILL_AT+' seeds. Free build allows unlimited planting and keeps your progress.</p><div class="workspace-button-row"><button data-world-action="harvest" '+(ready?'':'disabled')+'>Harvest ready plants</button><button data-world-action="refill" '+(refill?'':'disabled')+'>Refill to '+C.STARTER_SEEDS+' seeds</button><button data-world-action="mode">'+(state.mode==='journey'?'Use Free build':'Use Garden Journey')+'</button></div></section>';}
function plantFernPatch(){
  if(!requireEditing())return;const count=state.mode==='sandbox'?3:Math.min(3,Math.floor(state.seeds/C.COSTS.fern));if(!count){toast('Tap the seed balance for starter seeds or Free build.');return;}
  const sites=C.fernSites(state,count,{accept:e=>world.canPlacePlant(e).ok});if(!sites.length){toast('No room for another fern patch. Move an element or make more dry soil.');return;}
  snapshot('add fern patch');const additions=sites.map(e=>C.place(state,'fern',e.x,e.z,{size:.85,rotation:e.rotation}));changed();closeCare();select('observe');for(const result of additions)showAddition(result.entity);
  const spent=additions.reduce((n,r)=>n+r.entity.paid,0);
  handleEvents(additions.flatMap(r=>r.events),'Added '+additions.length+' fern'+(additions.length===1?'':'s')+(spent?' −'+spent:''));
  refreshUI();
}
function harvest(id=null,limit=Infinity){if(!requireEditing())return;if(state.careMode==='pet'&&!state.careState.alive){toast('Revive your little world in Care to collect seeds again.');return;}const ready=C.harvestBatch(state,id,limit);if(!ready.length)return;snapshot();const result=C.harvest(state,id,limit);for(const e of ready)world.nudge?.(e.id,.8);note('Harvested '+result.seeds+' seeds');handleEvents(result.events,'Harvest +'+result.seeds);changed();refreshUI();if($('#guideDialog').open)renderGuide();}
function shapeBonsai(regrow=false){if(!requireEditing())return;const e=state.entities.find(e=>e.id===inspectId);if(e?.type!=='tree')return;snapshot();const result=regrow?C.regrowBonsai(state,e.id):C.trimBonsai(state,e.id);if(!result.ok){undo.pop();historyButtons();toast(result.reason);return;}world.refreshPlant(e);changed();refreshUI();toast(regrow?'New shoots will return gradually. Your tree keeps clear of the glass.':'Bonsai trimmed. This shape is held until you choose Let regrow. Undo restores the previous trim.');}
function removeEntity(id){if(!requireEditing())return;hideSprout();const e=state.entities.find(e=>e.id===id);if(!e)return;snapshot();const refund=C.remove(state,id);world.removeEntity(id);if(inspectId===id)closeInspector();changed();refreshUI();toast(C.ELEMENTS[e.type].label+' removed.'+(refund?' Returned '+refund+' seeds.':''));}
function checkPlacement(type,x,z,existing=null,options={size,rotation}){
  const check=C.placement(state,type,x,z,existing?.id??null,options);if(!check.ok)return check;
  const specimen=existing||C.previewEntity(state,type,x,z,options);
  if(C.ELEMENTS[type].category==='plants'){const space=world.canPlacePlant({...specimen,x,z});return space.ok?check:{...check,ok:false,reason:space.reason};}if(!C.ELEMENTS[type].creature){const space=world.canPlaceObject({...specimen,x,z});return space.ok?check:{...check,ok:false,reason:space.reason};}
  const space=window.VerdantCreatures.canPlace({...specimen,x,z},state,world);
  return space.ok?check:{...check,ok:false,reason:space.reason};
}
function addAt(p,id=null){
  if(document.body.classList.contains('ui-hidden'))return;
  if(selected==='inspect'){inspect(id??nearestAt(p));return;}if(!requireEditing())return;if(selected==='erase'){const target=id??nearestAt(p);if(target!==null)removeEntity(target);else toast('Tap closer to the element you want to remove.');return;}if(!p)return;
  if(movingId!==null){const e=state.entities.find(e=>e.id===movingId),check=e&&checkPlacement(e.type,p.x,p.z,e);if(!check?.ok){toast(check?.reason||'Choose an element first.');return;}snapshot();const result=C.relocate(state,movingId,p.x,p.z);world.moveEntity(result.entity);handleEvents(result.events);selected='inspect';movingId=null;renderKit();inspect(result.entity.id);world.showBrush(null);changed();refreshUI();toast('A new little place to call home.');return;}
  const def=C.ELEMENTS[selected];
  if(def&&!def.tool)placeSpecimen(selected,p.x,p.z,{rotation,size});
}
function placeSpecimen(type,x,z,options){
  const def=C.ELEMENTS[type],check=checkPlacement(type,x,z,null,options);
  if(!check.ok){toast(check.reason);return check;}
  const before=captureBeforeEdit(),result=C.place(state,type,x,z,options);
  if(!result.ok){toast(result.reason);return result;}
  snapshot((def.category==='plants'?'plant ':'add ')+def.label.toLowerCase(),'edit',before);
  changed();showAddition(result.entity);
  world.showBrush(null);
  if(!result.events.length)playNotes([392,523.25]);
  if(def.category==='plants')markSprout(result.entity);
  const action=def.label+(def.category==='plants'?' planted':' added')+(result.entity.paid?' −'+result.entity.paid:'');
  handleEvents(result.events,action);refreshUI();return result;
}
function previewAt(p){if(suggestion)return;lastHover=p;if(document.body.classList.contains('ui-hidden')||!p||['observe','inspect','erase'].includes(selected)){world.showBrush(null);return;}if(sculptTools.includes(selected)){if(world.preview)world.preview.isVisible=false;if(world.matureGhost)world.matureGhost.isVisible=false;world.showBrush(p,selected,brush);return;}
  const existing=movingId!==null?state.entities.find(e=>e.id===movingId):null,type=existing?.type||selected,check=checkPlacement(type,p.x,p.z,existing);world.showPreview(p,type,existing?.rotation??rotation,size,check.ok,existing);
  if(window.innerWidth>900){const c=check.conditions;$('#hintText').textContent=!check.ok?check.reason:!C.ELEMENTS[type]?.creature&&c?Math.round(c.moisture*100)+'% moisture · '+Math.round(c.light*100)+'% light · '+C.plantAdvice(type,c,check.crowding):'A little room for a new neighbor';}
}
function queuePreview(clientX,clientY){
  pendingPreview={clientX,clientY};if(previewFrame!==null)return;
  const update=()=>{previewFrame=null;const point=pendingPreview;pendingPreview=null;if(!point||suggestion||document.body.classList.contains('ui-hidden'))return;const p=world.pointAt(point.clientX,point.clientY);world.brushFoliage?.(sculptTools.includes(selected)?null:world.foliageAt?.(point.clientX,point.clientY)||p);if(['observe','inspect','erase'].includes(selected)){world.showBrush(null);return;}previewAt(p);};
  if(window.requestAnimationFrame)previewFrame=window.requestAnimationFrame(update);else update();
}
function applyBrush(p){if(!p||!editingAllowed())return;const now=performance.now(),elapsed=C.clamp((now-lastBrush)/1000,.01,.16),from=strokePainted||p,distance=Math.hypot(p.x-from.x,p.z-from.z),steps=Math.max(1,Math.ceil(distance/Math.max(.04,brush*.18))),strength=Number($('#brushStrength')?.value||50)/50,falloff=Number($('#brushFalloff')?.value||2);let touched=false;for(let k=1;k<=steps;k++)for(let j=0;j<(selected==='pond'?4:1);j++)touched=C.sculpt(state,from.x+(p.x-from.x)*k/steps,from.z+(p.z-from.z)*k/steps,selected,brush,1.2*elapsed*strength/steps,falloff)||touched;if(touched){strokeChanged=true;world.refreshTerrain();changed({defer:true});}strokePainted={x:p.x,z:p.z};world.showBrush(p,selected,brush);lastBrush=now;}

function startBrush(point,id){
  if(suggestion?.hill)clearSuggestion();
  snapshot();stroke=true;strokeChanged=false;strokePoint=point;strokePainted=null;
  lastBrush=performance.now()-70;world.camera.detachControl();if(id!==undefined)canvas.setPointerCapture(id);applyBrush(point);
}
function finishStroke(announce=false){
  if(!stroke)return;stroke=false;strokePoint=null;strokePainted=null;world.camera.attachControl(canvas,true);world.showBrush(null);
  if(strokeChanged){handleEvents(C.recordSculpt(state));sealHistory(true);changed();refreshUI();if(announce){if(state.mission===1&&state.stats.sculpted&&!state.stats.care)select('observe');else toast('Soil shaped.');}}strokeChanged=false;
}
function doHistory(back=true){if(!requireEditing())return;hideSprout();$('#lastReward').hidden=true;clearSuggestion();sealHistory();const from=back?undo:redo,to=back?redo:undo;if(!from.length)return;const entry=from.pop();state=entry.kind==='world'||!entry.edit?C.validate(JSON.parse(back?entry.before:entry.after)):C.validate(window.VerdantWorkspace.applyEdit(state,entry.edit,back));if(entry.kind==='world')workspace?.applyPreferences(state);workspace?.savePreferences(state);to.push(entry);syncCare();world.rebuild(state);brush=state.brush;closeInspector();movingId=null;if(selected==='move')selected='inspect';renderKit();refreshUI();historyButtons();changed();toast(back&&entry.label==='raise hill'?'Hill removed. Chapter credit kept.':(back?'Undid ':'Redid ')+entry.label+'.');}
function doCare(type){if(!requireEditing())return;syncCare();snapshot();const events=C.care(state,type);if(type==='mist')world.mist();if(type==='vent')world.vent?.();const messages={mist:'A little rain. Water replenished.',vent:'A breath of fresh air. Soil moisture reduced.',feed:'A fresh little meal. Food replenished.',tidy:'A clean, comfortable home.',revive:'A fresh start. Your landscape and journey are kept.'};state.careUpdatedAt=Date.now();handleEvents(events,messages[type]);changed();refreshUI();}
function toggleMode(){if(!requireEditing())return;snapshot();state.mode=state.mode==='journey'?'sandbox':'journey';renderKit();refreshUI();changed();toast(state.mode==='journey'?'Garden Journey: planting spends seeds. Harvest plants for more.':'Free build: unlimited planting. Your journey progress is kept.');if($('#guideDialog').open)renderGuide();}
function cycleWeather(){if(!requireEditing())return;snapshot();state.weather=['auto','clear','rain'][(['auto','clear','rain'].indexOf(state.weather)+1)%3];world.updateClimate(true);refreshUI();const saved=save();note('Weather set to '+state.weather);if(saved)toast(state.weather==='auto'?'Procedural weather follows your seed and season.':state.weather==='rain'?'Rain is falling. Water will soak into the soil.':'Clear skies. The landscape will dry gradually.');if($('#guideDialog').open)renderGuide();}
function refreshGuideHeader(){const r=C.rank(state);$('#guideRank').textContent='Lv '+r.level+' · '+r.name;$('#guideXP').textContent=Math.floor(state.xp)+' XP'+(r.next?' / '+r.next:' · Highest rank');$('#xpBar').style.width=r.progress*100+'%';}
function renderGuide(){
  const focusedAction=document.activeElement?.closest?.('#guideContent [data-world-action]')?.dataset.worldAction;
  refreshGuideHeader();$$('[data-guide]').forEach(b=>b.setAttribute('aria-selected',b.dataset.guide===guideTab));const box=$('#guideContent');
  if(guideTab==='journey')box.innerHTML=seedOptions()+'<p class="guide-subtitle">Plant → nurture → harvest → discover. Chapters pay seeds and XP once. Free build keeps the same journey without planting costs.</p>'+C.MISSIONS.map((m,i)=>{const done=i<state.mission,current=i===state.mission,progress=C.missionProgress(state,i);return'<article class="journey-step '+(done?'complete':current?'current':'')+'"><span class="journey-number">'+(done?'✓':i+1)+'</span><div><h4>'+m.title+'</h4><p>'+m.text+(m.id==='diversity'?' '+C.RECIPES[state.biome].map(t=>C.ELEMENTS[t].label).join(' · '):'')+'</p>'+(current?'<div class="mission-track"><i style="width:'+progress.ratio*100+'%"></i></div>':'')+'</div><span class="journey-reward">+'+m.reward+' seeds</span></article>';}).join('');
  else if(guideTab==='discoveries')box.innerHTML='<p class="guide-subtitle">Create these relationships with at least one of your own additions. Each discovery rewards 5 seeds and 20 XP. Their effects stay active whenever the habitat exists.</p>'+Object.entries(C.DISCOVERIES).map(([k,d])=>'<article class="discovery-card '+(state.discoveries.includes(k)?'found':'')+'"><div class="discovery-art">'+art(d.icon)+'</div><div><h4>'+(state.discoveries.includes(k)?'✓ ':'')+d.name+'</h4><p>'+d.hint+'</p><small>'+d.effect+'</small></div></article>').join('')+'<p class="guide-subtitle" style="margin-top:22px">FIELD COLLECTION · '+state.seen.filter(k=>C.ELEMENTS[k]?.category==='plants'||C.WILDLIFE_ENABLED&&C.ELEMENTS[k]?.creature).length+' / '+(C.PLANTS.length+(C.WILDLIFE_ENABLED?C.CREATURES.length:0))+' SPECIES SEEN. Tap a species to build with it.</p><div class="species-grid">'+C.PLANTS.concat(C.WILDLIFE_ENABLED?C.CREATURES:[]).map(k=>'<button class="species-card" data-guide-species="'+k+'"><div>'+art(k)+'</div><strong>'+C.ELEMENTS[k].label+'</strong><small>'+ (state.seen.includes(k)?'Seen in your world':'Not seen yet')+'</small></button>').join('')+'</div>';
  else{const w=C.weatherAt(state),pop=counts();box.innerHTML='<p class="guide-subtitle">Rain seeps into local soil, water gathers in low ground, and wet slopes erode gradually. Healthy plants can self-seed. Tree shade, fungi, and local soil moisture shape how your plants grow.</p><div class="world-stats"><div><strong>'+esc(state.landform.style)+'</strong>Landform</div><div><strong>'+esc(w.season)+'</strong>Current season</div><div><strong>'+pop.plants+' plants</strong>'+'Layered botanical garden</div><div><strong>'+state.entities.filter(e=>e.origin==='spread').length+' self-seeded</strong>'+state.discoveries.length+' habitats discovered</div></div><div class="world-setting"><div><strong>Play your way</strong><p>Journey spends seeds. Free build has unlimited planting. Switching preserves this world and your progress.</p></div><button data-world-action="mode">'+(state.mode==='journey'?'Garden Journey':'Free build')+'</button></div><div class="world-setting"><div><strong>Living landscape</strong><p>Allow natural spreading and gentle rain erosion. Switch off to keep your arrangement in place.</p></div><input type="checkbox" id="wildToggle" aria-label="Allow self-seeding and rain erosion" '+(state.wildGrowth?'checked':'')+'></div><div class="world-setting"><div><strong>Weather</strong><p>Auto weather is determined by seed, season, and time. You can also choose clear skies or rain.</p></div><button data-world-action="weather">'+(state.weather==='auto'?'Auto · ':'')+w.name+'</button></div><div class="world-setting"><div><strong>Need a quick reminder?</strong><p>Building, growth, controls, and collecting seeds.</p></div><button data-world-action="help">How to play</button></div>'+displaySettings()+'<div class="event-log">'+(notes.length?notes.map(esc).join('<br>'):'A quiet beginning. Your discoveries will appear here.')+'</div>';}
  if(guideTab==='world')box.innerHTML='<article class="garden-recipe"><h3>'+C.BIOMES[state.biome].name+' plant recipe</h3><p>'+C.RECIPES[state.biome].map(t=>C.ELEMENTS[t].name).join(' · ')+'</p><p>Illustrative ecology. Relaxed mode remains forgiving.</p></article>'+box.innerHTML;
  if(focusedAction){
    const action=box.querySelector('[data-world-action="'+focusedAction+'"]');
    const target=action&&!action.disabled?action:box.querySelector('[data-world-action="mode"]')||$('.guide-tabs [aria-selected="true"]');
    target?.focus({preventScroll:true});
  }
}
function openGuide(tab='journey'){closeCare();guideTab=tab;renderGuide();if(!$('#guideDialog').open)openDialog('#guideDialog');}
function vesselOptions(){return{vesselShape:$$('input[name=vesselShape]').find(r=>r.checked)?.value||'bowl',vesselSize:$('#vesselSizeInput').value,baseStyle:$('#baseStyleInput').value};}
function refreshVesselFootprint(){const options=vesselOptions(),spec=C.vesselSpec(options),area=Math.round(spec.x*spec.z*100);const candidate=C.validate(JSON.parse(JSON.stringify(state)));C.resizeVessel(candidate,options);if($('#vesselConstraint'))$('#vesselConstraint').textContent=(world.constrainedCount?.(candidate)||0)+' existing specimens may be fitted inside this glass. Saved sizes stay intact.';$('#vesselFootprint').textContent=C.VESSEL_SIZES[options.vesselSize].name+' '+C.VESSEL_SHAPES[options.vesselShape].name.toLowerCase()+' · '+area+'% of the standard bowl’s growing area.';}
function openVessel(){closeCare();for(const radio of $$('input[name=vesselShape]'))radio.checked=radio.value===(state.vesselShape||'bowl');$('#vesselSizeInput').value=state.vesselSize||'standard';$('#baseStyleInput').value=state.baseStyle||'stone';$('#vesselMessage').hidden=true;refreshVesselFootprint();openDialog('#vesselDialog');if($('#guideDialog').open)$('#guideDialog').close();}
function applyVessel(){if(!requireEditing())return;
 const options=vesselOptions(),same=Object.entries(options).every(([key,value])=>value===(state[key]||({vesselShape:'bowl',vesselSize:'standard',baseStyle:'stone'}[key])));if(same){if(save()){$('#vesselDialog').close();toast('Terrarium settings saved.');}else{$('#vesselMessage').textContent='Settings could not be saved. Retry or export your garden before leaving.';$('#vesselMessage').hidden=false;}return;}
 const kept=saveStore.createSnapshot(state);if(!kept.ok){$('#vesselMessage').textContent='Your current garden could not be backed up. Export a copy or retry saving before changing its terrarium.';$('#vesselMessage').hidden=false;return;}
 const next=C.validate(JSON.parse(JSON.stringify(state)));C.resizeVessel(next,options);if(!save(false,false,next)){$('#vesselMessage').textContent='The terrarium could not be saved. Your current garden is unchanged. Retry after restoring storage access.';$('#vesselMessage').hidden=false;return;}snapshot();state=next;world.rebuild(state);closeInspector();movingId=null;lastHover=null;pendingPreview=null;select('observe');refreshUI();world.resize();world.resetCamera();$('#vesselDialog').close();toast('Terrarium saved. Your garden is kept, and Undo is available.');
}
function openWorld(){$('input[name=careMode][value='+state.careMode+']').checked=true;const current=$('input[name=biome][value='+state.biome+']');current.checked=true;$$('.biome-card').forEach(e=>e.classList.toggle('selected',e.querySelector('input').checked));$('input[name=gameMode][value='+state.mode+']').checked=true;$('#seedInput').value=state.seed;$('#newVesselShape').value=state.vesselShape||'bowl';$('#newVesselSize').value=state.vesselSize||'standard';$('#newBaseStyle').value=state.baseStyle||'stone';openDialog('#worldDialog');}
function initialInteraction(){hideSprout();$('#lastReward').hidden=true;clearSuggestion();if(!ambient&&workspace?.preferences().soundEnabled)$('#soundBtn').setAttribute('aria-label','Start preferred ambient sound');if(workspace?.preferences().kitCollapsed&&window.innerWidth>900)document.body.classList.add('desktop-kit-collapsed');if(window.innerWidth<=900){selected='observe';document.body.classList.add('tray-collapsed');$('#kitToggle').setAttribute('aria-expanded','false');$('#kitToggle').setAttribute('aria-label','Expand building tray');}else{selected='observe';const collapsed=document.body.classList.contains('desktop-kit-collapsed');$('#kitToggle').setAttribute('aria-expanded',String(!collapsed));$('#kitToggle').setAttribute('aria-label',collapsed?'Show building tools':'Hide building tools');$('#kitToggle').title=collapsed?'Show building tools':'Hide building tools';}}
function changeWorld(next,message,preserve=true){if(!requireEditing())return false;$('#returnNote').hidden=true;workspace?.applyPreferences(next);if(preserve&&state){if(state.gardenId&&workspace?.gardens().some(r=>r.id===state.gardenId)&&!workspace.saveGarden(state,state.gardenName,state.gardenId).ok){toast('Export this garden before switching; its slot could not be saved.');return false;}if(!saveStore.createSnapshot(state).ok){toast('Export your current world or retry saving before replacing it.');return false;}}if(!save(false,false,next))return false;if(preserve&&state)snapshot('switch garden','world');state=next;sealHistory();syncCare();world.rebuild(state);brush=state.brush;category='plants';initialInteraction();closeInspector();movingId=null;lastWeather=C.weatherAt(state).kind;renderKit();refreshUI();world.resize();world.resetCamera();toast(message);return true;}
function exportWorld(){if(!state){const raw=saveStore.raw();if(raw!==null){const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='verdant-world-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}return;}const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='verdant-'+state.biome+'-'+state.seed.replace(/[^a-zA-Z0-9_-]/g,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your landscape and journey are ready to take with you.');}
function refreshBackupSummary(){const point=saveStore.snapshots().find(p=>p.id===$('#backupChoice').value);$('#backupSummary').textContent=point?C.BIOMES[point.summary.biome].name+' · Day '+point.summary.day+' · '+point.summary.elements+' elements · Seed '+point.summary.seed:'Save a restore point or import an exported world.';$('#restoreSelected').disabled=!point;
 const plan=$('#backupPlan'),s=point&&saveStore.preview(point.id);
 plan.hidden=!s||!window.VerdantMemories;
 if(!plan.hidden)window.VerdantMemories.drawPlan(plan,s);
}
function refreshBackups(){const rows=saveStore.snapshots();$('#backupChoice').innerHTML=rows.length?rows.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.label||'Restore point')+(p.at?' · '+esc(new Date(p.at).toLocaleString()):'')+'</option>').join(''):'<option value="">No restore points yet</option>';refreshBackupSummary();}
function openBackups(){refreshBackups();$('#backupMessage').textContent='';openDialog('#backupsDialog');}
function restoreSelected(){const result=saveStore.restoreSnapshot($('#backupChoice').value);if(!result.ok){$('#backupMessage').textContent='This point could not be restored safely. Export your current world, then retry or load the latest saved copy.';return;}clearTimeout(saveTimer);snapshot('restore garden','world');changeWorld(result.state,'Your selected world is restored. The previous world is kept as a recovery copy.',false);$('#backupsDialog').close();}
function wakeQuiet(){
  const controls=$('#quietControls');
  if(controls.hidden)return;
  controls.classList.remove('resting');
  clearTimeout(quietTimer);
  quietTimer=setTimeout(()=>{
    if(!controls.hidden&&!controls.matches(':focus-visible')&&!controls.querySelector(':focus-visible'))controls.classList.add('resting');
  },4200);
}
function toggleUI(){
  cancelCanvasGesture();
  const hidden=document.body.classList.toggle('ui-hidden');
  $('#showUIBtn').hidden=$('#quietControls').hidden=!hidden;
  $('#quietControls').classList.remove('resting');
  clearTimeout(quietTimer);
  world.slowOrbit=false;
  $('#quietOrbit').hidden=world.reducedMotion()||!!world.closeup;
  $('#quietOrbit').setAttribute('aria-pressed','false');
  refreshQuietSound();
  if(hidden){
    $('#returnNote').hidden=true;
    $('#toast').classList.remove('visible');
    $('#showUIBtn').focus();wakeQuiet();
  }
  syncPhoneControls();world.resize();
}
function buildSize(delta){size=C.clamp(Math.round((size+delta)*10)/10,.6,1.5);$('#sizeValue').textContent=size.toFixed(1)+'×';if(lastHover)previewAt(lastHover);}
function turn(delta){rotation+=delta;if(lastHover)previewAt(lastHover);}
function refreshQuietSound(){
  const control=$('#quietSound');
  control.setAttribute('aria-pressed',String(!!ambient));
  control.innerHTML=icon(ambient?'volume':'volumeOff')+'Sound';
}
function playNotes(chord){
  if(!ambient||ambient.context.state!=='running'||document.hidden)return;
  const {context,master}=ambient;
  chord.forEach((frequency,i)=>{
    const tone=context.createOscillator(),gain=context.createGain(),at=context.currentTime+i*.15;
    tone.frequency.value=frequency;
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(.24,at+.04);
    gain.gain.exponentialRampToValueAtTime(.0001,at+1.55);
    tone.connect(gain);gain.connect(master);tone.start(at);tone.stop(at+1.6);
  });
}
function updateSound(){
  if(!ambient)return;
  const {context,water,breeze}=ambient;
  const amount=state.paused?0:Math.max(C.weatherAt(state).rain,world.raining>0?.7:0);
  water.gain.setTargetAtTime(amount*.36,context.currentTime,.65);
  breeze?.gain.setTargetAtTime(state.paused?0:.055+C.weatherAt(state).wind*.22,context.currentTime,1.2);
}
function toggleSound(){
 if(ambient){ambient.context.suspend();ambient=null;workspace?.savePreferences(state,{soundEnabled:false});$('#soundBtn').innerHTML=icon('volumeOff');$('#soundBtn').setAttribute('aria-label','Enable ambient sound');return;}
 try{if(window.verdantAudio){window.verdantAudio.context.resume();ambient=window.verdantAudio;}else{const Context=window.AudioContext||window.webkitAudioContext,context=new Context(),master=context.createGain();master.gain.value=0;master.gain.setTargetAtTime(.075,context.currentTime,.35);master.connect(context.destination);
    const water=context.createGain(),rain=context.createBufferSource(),filter=context.createBiquadFilter();
    rain.buffer=context.createBuffer(2,context.sampleRate*5,context.sampleRate);
    for(let channel=0;channel<2;channel++){
      const data=rain.buffer.getChannelData(channel);
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
    }
    filter.type='lowpass';filter.frequency.value=2400;filter.Q.value=.4;water.gain.value=0;
    rain.loop=true;rain.connect(filter);filter.connect(water);water.connect(master);rain.start();
    const air=context.createBiquadFilter(),breeze=context.createGain();
    air.type='lowpass';air.frequency.value=540;air.Q.value=.35;breeze.gain.value=0;
    rain.connect(air);air.connect(breeze);breeze.connect(master);
    const notes=[146.83,220,293.66,369.99];for(let i=0;i<notes.length;i++){const osc=context.createOscillator(),gain=context.createGain(),lfo=context.createOscillator(),depth=context.createGain();osc.type='sine';osc.frequency.value=notes[i];gain.gain.value=.055;lfo.frequency.value=.026+i*.009;depth.gain.value=.032;lfo.connect(depth);depth.connect(gain.gain);osc.connect(gain);gain.connect(master);osc.start();lfo.start();}ambient={context,master,water,breeze};window.verdantAudio=ambient;}updateSound();workspace?.savePreferences(state,{soundEnabled:true});$('#soundBtn').innerHTML=icon('volume');$('#soundBtn').setAttribute('aria-label','Mute ambient sound');toast('A quiet little soundtrack.');}catch(e){toast('Ambient audio is unavailable in this browser.');}
}
// Care needs count real play time. Closing the garden, switching gardens
// and watching the demo never consume a saved plant's food or water.
function syncCare(active=false){
  const now=Date.now();
  if(active&&state.careUpdatedAt>0&&now>state.careUpdatedAt){
    const events=C.advanceCare(state,Math.min(now-state.careUpdatedAt,5000)/3600000);
    if(world)handleEvents(events);
  }
  state.careUpdatedAt=now;
}
function changeCareMode(mode){if(!requireEditing())return;syncCare();snapshot();if(!C.setCareMode(state,mode))return;state.careUpdatedAt=Date.now();refreshUI();const saved=save();if($('#guideDialog').open)renderGuide();if(saved)toast(mode==='pet'?'Garden care begins with full needs. Fertilize, water and tend as you play.':'Self-sustaining: your world stays alive without upkeep.');}
function refreshCare(){const pet=state.careState,isPet=state.careMode==='pet',status=C.careStatus(state);syncControlValue('#careModeSelect',state.careMode);$('#careModeNote').textContent=isPet?'Tend nutrients, water and soil as you play. Needs rest while you’re away.':'Your world stays alive without upkeep, even while you are away.';$('#petNeeds').hidden=!isPet;$('#petStatus').textContent=status;$('#petAge').textContent=Math.floor(pet.ageHours/24)+' days together';for(const [key,label]of[['food','food'],['water','water'],['clean','clean']]){$('#'+label+'Value').textContent=Math.round(pet[key]*100)+'%';$('#'+label+'Bar').style.width=pet[key]*100+'%';$('#'+label+'Bar').classList.toggle('low',pet[key]<.25);}$('#petVitality').textContent=Math.round(pet.vitality*100)+'%';$('#petVitalityBar').style.width=pet.vitality*100+'%';$('#reviveBtn').hidden=pet.alive;['feedBtn','waterPetBtn','tidyBtn'].forEach(id=>$('#'+id).disabled=!pet.alive);$('#careStatusBtn').textContent=isPet?'Garden care · '+status:'Self-sustaining';$('#careStatusBtn').classList.toggle('urgent',isPet&&(!pet.alive||Math.min(pet.food,pet.water,pet.clean)<.25));document.body.classList.toggle('pet-lost',isPet&&!pet.alive);}
function cancelCanvasGesture(){hideSprout();clearSuggestion();finishStroke();pointer=null;lastHover=null;pendingPreview=null;world?.brushFoliage?.(null);world?.showBrush(null);}
function openDialog(selector){closeCare();closeInspector();cancelCanvasGesture();$(selector).showModal();}
let careOpener;
function closeCare(returnFocus=false){const wasOpen=document.body.classList.contains('care-open');document.body.classList.remove('care-open');$('#careToggle').setAttribute('aria-expanded','false');if(returnFocus)(careOpener || $('#careToggle')).focus?.({preventScroll:true});if(wasOpen){syncPhoneControls();world?.resize();}}
function setSettingsTab(tab){if(!['garden','display','files'].includes(tab))return;$('#carePanel').dataset.settingsTab=tab;$$('[data-settings-tab]').forEach(button=>{const chosen=button.dataset.settingsTab===tab;button.setAttribute('aria-pressed',String(chosen));button.setAttribute('tabindex',chosen?'0':'-1');});$('#carePanel').scrollTop=0;$('.settings-content').scrollTop=0;$('.settings-content').setAttribute('aria-label',({garden:'Garden care',display:'Display and terrarium settings',files:'Install, export and restore'})[tab]);}
function toggleCare(opener){careOpener = opener?.id === 'phoneCare' ? opener : $('#careToggle');closeInspector();cancelCanvasGesture();const open=document.body.classList.toggle('care-open');$('#careToggle').setAttribute('aria-expanded',String(open));if(open){setSettingsTab(window.innerWidth>900?'display':'garden');$('#closeCare').focus?.({preventScroll:true});}syncPhoneControls();world?.resize();}
function toggleTray(){closeCare();closeInspector();cancelCanvasGesture();const desktop=window.innerWidth>900,collapsed=document.body.classList.toggle(desktop?'desktop-kit-collapsed':'tray-collapsed');$('#kitToggle').setAttribute('aria-expanded',String(!collapsed));$('#kitToggle').setAttribute('aria-label',collapsed?'Show building tools':'Hide building tools');$('#kitToggle').title=collapsed?'Show building tools':'Hide building tools';if(desktop)workspace?.savePreferences(state,{kitCollapsed:collapsed});syncPhoneControls();world.resize();}
function cycleLighting(){const next=['day','cycle','night'][(['day','cycle','night'].indexOf(state.lighting)+1)%3];changeDisplay('lighting',next);}
function changeDisplay(key,value){if(!requireEditing())return;snapshot('change '+key);state[key]=value;workspace?.savePreferences(state);if(key==='graphics'){world.setGraphics(value);if(inspectId!==null)world.focusEntity(inspectId);}if(key==='glassVisible')world.setGlassVisible(value);if(key==='maturePreview'){if(lastHover)previewAt(lastHover);else if(world.matureGhost)world.matureGhost.isVisible=false;}world.updateClimate(true);refreshUI();const saved=save();if($('#guideDialog').open)renderGuide();if(saved)toast(key==='motion'?'Animation preference saved. Growth, weather, and care time continue.':key==='maturePreview'?(value?'Faint outlines show mature plant size.':'Seedling preview selected.'):key==='glassVisible'?(value?'Glass restored.':'Glass-free view. Your plants and world stay in place.'):key==='lighting'?(value==='cycle'?'Natural day and night. The clock keeps running.':value==='day'?'Daylight locked. Time, weather, and growth continue.':'Moonlight locked. Time and growth continue.'):key==='growthRate'?'Plant growth: '+value+'×. Simulation time stays independent.':value==='cinematic'?'Cinematic graphics enabled. Switch to Auto for a lighter mobile view.':'Graphics set to '+value+'.');}
function displaySettings(){return '<div class="world-setting"><div><strong>Your terrarium</strong><p>Change the shape, growing area, and base while keeping this garden.</p></div><button data-open-vessel>Shape, size &amp; base</button></div><div class="world-setting"><div><strong>Care mode</strong><p>Self-sustaining needs no upkeep. Tend food, water and soil while playing. Needs rest when you leave.</p></div><select data-setting="careMode" aria-label="Field Guide care mode"><option value="self" '+(state.careMode==='self'?'selected':'')+'>Self-sustaining</option><option value="pet" '+(state.careMode==='pet'?'selected':'')+'>Garden care</option></select></div><div class="world-setting"><div><strong>Care for your world</strong><p>Check its needs, feed, water, or tidy up.</p></div><button data-world-action="care">Open Care</button></div><div class="world-setting"><div><strong>Ambient sound</strong><p>A quiet procedural soundtrack.</p></div><button data-world-action="sound">Toggle sound</button></div><div class="pwa-card"><strong>A little world in your pocket</strong><p data-pwa-status>Offline play after one complete online visit.</p><button data-install-app>Install / add to home screen</button><p data-update-status role="status"></p><button data-check-updates>Check for updates</button><button data-show-update hidden>Update app</button></div><div class="world-setting"><div><strong>Backups & restore</strong><p>Export your world or return to a dated restore point.</p></div><button data-open-backups>Open backups</button></div>'+ '<div class="world-setting"><div><strong>Plant growth</strong><p>Fast growth without speeding up weather or the clock.</p></div><select data-setting="growthRate" aria-label="Field Guide growth speed">'+[1,6,12,24].map(v=>'<option value="'+v+'" '+(state.growthRate===v?'selected':'')+'>'+({1:'Natural',6:'Quick',12:'Rapid',24:'Burst'}[v])+' · '+v+'×</option>').join('')+'</select></div><div class="world-setting"><div><strong>Lighting</strong><p>Lock day or night while simulation time continues.</p></div><select data-setting="lighting" aria-label="Field Guide lighting mode">'+[['day','Daylight locked'],['cycle','Natural cycle'],['night','Moonlight locked']].map(([v,t])=>'<option value="'+v+'" '+(state.lighting===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div class="world-setting"><div><strong>Glass</strong><p>Hide the vessel, rim, and reflections for an unobstructed view.</p></div><select data-setting="glassVisible" aria-label="Field Guide glass visibility"><option value="true" '+(state.glassVisible!==false?'selected':'')+'>Show glass</option><option value="false" '+(state.glassVisible===false?'selected':'')+'>Glass-free view</option></select></div><div class="world-setting"><div><strong>Motion</strong><p>Calm view stops foliage sway, rain particles, and water animation. Growth and care continue.</p></div><select data-setting="motion" aria-label="Field Guide motion preference">'+[['auto','Use device preference'],['full','Full animation'],['reduced','Calm view']].map(([v,t])=>'<option value="'+v+'" '+((state.motion||'auto')===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div><div class="world-setting"><div><strong>Mature plant preview</strong><p>A faint outline shows the space a full-grown plant needs.</p></div><select data-setting="maturePreview" aria-label="Field Guide mature plant preview"><option value="true" '+(state.maturePreview!==false?'selected':'')+'>Show mature size</option><option value="false" '+(state.maturePreview===false?'selected':'')+'>Seedling only</option></select></div><div class="world-setting"><div><strong>Graphics</strong><p>Auto balances detail and mobile performance. Cinematic adds ambient occlusion where supported.</p></div><select data-setting="graphics" aria-label="Field Guide graphics quality">'+[['auto','Auto'],['cinematic','Cinematic'],['performance','Performance']].map(([v,t])=>'<option value="'+v+'" '+(state.graphics===v?'selected':'')+'>'+t+'</option>').join('')+'</select></div>';}

function bindMemories(){
  if(!window.VerdantMemories)return;
  memories=window.VerdantMemories.create({
    world,canvas,current:()=>state,raw:()=>saveStore.raw(),commit:()=>save(),toast,
    ready:()=>gameReady&&editingAllowed()&&!demo&&!stroke&&!suggestion&&!saveProblemShown&&world.state===state,
    open:selector=>{
      $('#visitorsEnabled').checked=state.visitors!==false;
      openDialog(selector);
    },
    restore:data=>{
      if(!requireEditing()||!save())return false;
      const result=saveStore.restoreFromRaw(data);
      if(!result.ok)return false;
      clearTimeout(saveTimer);
      snapshot('restore memory','world');
      return changeWorld(result.state,'Your memory is restored.',false);
    }
  });
  $('#visitorsEnabled').addEventListener('change',event=>{
    if(!requireEditing()){event.target.checked=state.visitors!==false;return;}
    state.visitors=event.target.checked;
    $('#visitorNote').textContent=state.visitors?'Insects visit suitable plants in fair weather.':'Visiting insects are off.';
    world.renderDirty=true;changed();
  });
  $('#plantMemories').addEventListener('click',()=>{$('#plantsDialog').close();$('#openMemories').click();});
}
function refreshEditing(){if(!$('#editingBanner'))return;$('#editingBanner').hidden=editingAllowed()||(!!$('#loading')&&workspace?.editable!==false&&!window.VerdantPWA?.blockReason);$('#editingMessage').textContent=window.VerdantPWA?.blockReason||'Another Verdant tab has editing ownership. You can inspect or export here. Close it before choosing Use this tab.';}
const transformFields = [
  ['x', '#transformX'], ['z', '#transformZ'],
  ['rotation', '#transformRotation'], ['scale', '#transformScale']
];
function fillTransformForm(specimen) {
  for (const [key, selector] of transformFields) {
    const input = $(selector);
    const value = key === 'rotation' ? specimen.rotation * 180 / Math.PI : specimen[key];
    input.value = String(Math.round(value * 100) / 100);
    input.dataset.initial = input.value;
  }
  $('#transformMessage').textContent = '';
}
function readTransform(specimen) {
  const next = {...specimen};
  for (const [key, selector] of transformFields) {
    const input = $(selector);
    if (input.value === input.dataset.initial) continue;
    const value = input.value.trim() === '' ? NaN : Number(input.value);
    next[key] = key === 'rotation' ? value * Math.PI / 180 : value;
  }
  return next;
}
function refreshWorkspace(){if(!$('#batterySelect'))return;syncControlValue('#batterySelect',String(!!state.batteryMode));const e=state.entities.find(e=>e.id===inspectId);if(e){$('#branchStatus').textContent=e.type==='tree'?'Branch size '+Math.round((e.branchPruning?.[Number($('#branchChoice').value)]??1)*100)+'%':'';}refreshEditing();}
function refreshGardenChoices(){const rows=workspace?.gardens()||[],choice=$('#gardenChoice'),previous=choice.value;choice.innerHTML=rows.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+' · '+esc(new Date(r.at).toLocaleString())+'</option>').join('');choice.value=rows.find(r=>r.id===state.gardenId)?.id||rows.find(r=>r.id===previous)?.id||rows[0]?.id||'';$('#gardenSlotNote').textContent=rows.length+' / 3 slots. Local slots have a 1.5 MB budget.';$('#openGardenBtn').disabled=$('#archiveGardenBtn').disabled=!rows.length;}
function openSpecimens(){const q=$('#specimenSearch').value.trim().toLowerCase(),choice=$('#specimenChoice'),previous=choice.value,rows=state.entities.filter(e=>!C.ELEMENTS[e.type].creature&&C.ELEMENTS[e.type].name.toLowerCase().includes(q));choice.innerHTML=rows.map(e=>'<option value="'+e.id+'">'+esc(C.ELEMENTS[e.type].label)+' '+e.id+(C.ELEMENTS[e.type].category==='plants'?' · '+Math.min(100,Math.round(e.growth*100))+'% grown':'')+'</option>').join('');choice.value=String(rows.find(e=>String(e.id)===previous)?.id??rows[0]?.id??'');$('#inspectChosen').disabled=!rows.length;$('#specimenMessage').textContent=rows.length?'':q?'No matches. Try another plant or decoration.':'Your garden has no specimens to inspect.';}
async function refreshStorage(){const info=await workspace?.health(navigator.storage);if(!info)return;$('#storageInfo').textContent=(info.ownership==='protected'?'Editing protected across tabs. ':info.ownership==='single-tab'?'Single-tab saving: no Web Locks in this browser. ':'Viewing while another tab edits. ')+(info.persisted===true?'Persistent storage granted. ':info.persisted===false?'Browser-managed storage. ':'Persistence information unavailable. ')+(info.quota?'Origin uses about '+Math.round(info.usage/1048576)+' MB of '+Math.round(info.quota/1048576)+' MB.':'');}
function readNumber(selector){const value=$(selector).value.trim();return value===''?NaN:Number(value);}
function bindWorkspace(){
 if(!$('#gardensDialog'))return;workspace?.onOwnership(refreshEditing);window.addEventListener('verdant:release-status',refreshEditing);$('#claimEditing').addEventListener('click',async()=>{await window.VerdantPWA?.refreshClients?.();if(await workspace?.acquire(navigator.locks)&&window.VerdantPWA?.canEdit!==false)location.reload();else refreshEditing();});
 $('#openGardens').addEventListener('click',()=>{$('#gardenNameInput').value=state.gardenName||C.BIOMES[state.biome].name+' garden';refreshGardenChoices();$('#gardensMessage').textContent='';openDialog('#gardensDialog');});
 $('#saveGardenSlot').addEventListener('click',()=>{if(!requireEditing()||!workspace)return;const result=workspace.saveGarden(state,$('#gardenNameInput').value,state.gardenId);if(!result.ok){$('#gardensMessage').textContent='Could not keep this slot. Export a copy or free a slot/storage, then retry.';return;}if(changeWorld(result.state,'Named garden saved.',false)){refreshGardenChoices();$('#gardensMessage').textContent='Saved '+state.gardenName+'.';}});
 $('#openGardenBtn').addEventListener('click',()=>{const id=$('#gardenChoice').value;if(id===state.gardenId){$('#gardensMessage').textContent='This garden is already open with your latest changes.';return;}const r=workspace?.openGarden(id);if(r?.ok&&changeWorld(r.state,'Your named garden is open.'))$('#gardensDialog').close();else $('#gardensMessage').textContent='Could not switch safely. Your current garden is kept.';});
 $('#archiveGardenBtn').addEventListener('click',()=>{if(!requireEditing())return;const id=$('#gardenChoice').value,r=workspace?.openGarden(id);if(r?.ok&&saveStore.createSnapshot(id===state.gardenId?state:r.state).ok&&workspace.removeGarden(id)){refreshGardenChoices();$('#gardensMessage').textContent='Moved to dated backups. The open garden is kept.';}else $('#gardensMessage').textContent='Could not archive safely. Export first.';});
 $('#specimensBtn').addEventListener('click',()=>{openSpecimens();openDialog('#specimensDialog');});$('#specimenSearch').addEventListener('input',openSpecimens);$('#inspectChosen').addEventListener('click',()=>{const id=Number($('#specimenChoice').value);$('#specimensDialog').close();select('inspect');inspect(id);$('#closeInspect').focus?.({preventScroll:true});});
 $('#openKeyboardBuild').addEventListener('click',()=>{$('#keyboardSpecies').innerHTML=C.PLANTS.concat(['rock','log','crystal']).map(t=>'<option value="'+t+'">'+esc(C.ELEMENTS[t].name)+'</option>').join('');if(C.ELEMENTS[selected]&&!C.ELEMENTS[selected].tool)$('#keyboardSpecies').value=selected;
 $('#keyboardSize').value=String(Math.round(size*10)/10);$('#keyboardRotation').value=String(Math.round(rotation*180/Math.PI));$('#keyboardMessage').textContent='';openDialog('#placementDialog');});
 $('#placementForm').addEventListener('submit',event=>{
   event.preventDefault();
   const message=$('#keyboardMessage');
   if(!requireEditing()){message.textContent=$('#toast').textContent;return;}
   const type=$('#keyboardSpecies').value,x=readNumber('#keyboardX'),z=readNumber('#keyboardZ');
   const options={rotation:readNumber('#keyboardRotation')*Math.PI/180,size:readNumber('#keyboardSize')};
   if(![x,z].every(Number.isFinite)||!C.insideFootprint(x,z,state,.15)){message.textContent='Choose coordinates inside this terrarium.';return;}
   if(!Number.isFinite(options.rotation)||!Number.isFinite(options.size)||options.size<.6||options.size>1.5){message.textContent='Enter a rotation and a size from 0.6 to 1.5.';return;}
   const result=placeSpecimen(type,x,z,options);
   if(!result.ok){message.textContent=result.reason;return;}
   category=C.ELEMENTS[type].category;rotation=options.rotation;size=options.size;
   $('#placementDialog').close();select(type);canvas.focus?.({preventScroll:true});
 });
 $('#transformForm').addEventListener('submit',event=>{event.preventDefault();if(!requireEditing())return;const e=state.entities.find(e=>e.id===inspectId);if(!e)return;const next=readTransform(e);if(![next.x,next.z,next.rotation,next.scale].every(Number.isFinite)||next.scale<.1||next.scale>3||!C.insideFootprint(next.x,next.z,state,.14)){$('#transformMessage').textContent='Use coordinates inside the terrarium and a size from 0.1 to 3.';return;}const roots=C.spacing(next,state,e.id),room=C.ELEMENTS[e.type].category==='plants'?world.canPlacePlant(next):world.canPlaceObject(next);if(!roots.ok||!room.ok||C.ELEMENTS[e.type].category==='plants'&&C.localConditions(next.x,next.z,state).submerged){$('#transformMessage').textContent=roots.reason||room.reason||'Choose dry ground.';return;}if(transformFields.every(([key])=>next[key]===e[key])){$('#transformMessage').textContent='No changes to apply.';return;}snapshot('transform '+C.ELEMENTS[e.type].label.toLowerCase());Object.assign(e,next);world.moveEntity(e);fillTransformForm(e);changed();refreshUI();$('#transformMessage').textContent='Changes applied.';});
 $('#stampSoil').addEventListener('click',()=>{if(!requireEditing()){$('#keyboardMessage').textContent=$('#toast').textContent;return;}const x=readNumber('#stampX'),z=readNumber('#stampZ'),type=$('#stampType').value;if(!Number.isFinite(x+z)||!C.insideFootprint(x,z,state,.2)){$('#keyboardMessage').textContent='Choose coordinates on the soil.';return;}const before=captureBeforeEdit();const applied=C.sculpt(state,x,z,type,brush,.12*Number($('#brushStrength').value)/50,Number($('#brushFalloff').value));
 if(!applied){$('#keyboardMessage').textContent='The soil at this spot is already at its limit.';return;}
 snapshot('stamp '+type+' soil','edit',before);$('#keyboardMessage').textContent='Soil stamp applied.';handleEvents(C.recordSculpt(state));world.refreshTerrain();changed();refreshUI();});
 $('#batterySelect').addEventListener('change',e=>changeDisplay('batteryMode',e.target.value==='true'));$$('[data-camera]').forEach(b=>b.addEventListener('click',()=>world.cameraStep?.(b.dataset.camera)));
 $$('[data-tree-tool]').forEach(b=>b.addEventListener('click',()=>{treeTool=treeTool===b.dataset.treeTool?null:b.dataset.treeTool;$$('[data-tree-tool]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.treeTool===treeTool)));$('#touchEditHint').textContent=treeTool?'Touch a branch or its leaves. Drag to orbit.':'Choose a tool, then touch a branch.';}));
 $('#branchChoice').addEventListener('change',refreshWorkspace);for(const [id,regrow]of[['#trimBranch',false],['#regrowBranch',true]])$(id).addEventListener('click',()=>{if(!requireEditing())return;snapshot(regrow?'regrow branch':'trim branch');const r=C.trimBranch(state,inspectId,Number($('#branchChoice').value),regrow);if(!r.ok){undo.pop();historyButtons();toast(r.reason);return;}world.refreshPlant(r.entity);changed();refreshUI();});
 $('#storageRefresh').addEventListener('click',refreshStorage);$('#protectStorage').addEventListener('click',async()=>{try{$('#storageMessage').textContent=await navigator.storage?.persist?.()?'Persistent storage granted. Keep exported copies too.':'Persistence was not granted. Local saving and export remain available.';}catch{$('#storageMessage').textContent='Storage protection is unavailable. Export a portable copy.';}refreshStorage();});
 $('#photoOptions').addEventListener('click',()=>openDialog('#photoDialog'));$$('[data-photo-camera]').forEach(b=>b.addEventListener('click',()=>{world.resetCamera();if(b.dataset.photoCamera==='overhead')world.camera.beta=.35;world.renderDirty=true;}));$('#exportPhoto').addEventListener('click',async()=>{const b=$('#exportPhoto');b.disabled=true;try{const data=await world.capturePhoto?.(Number($('#photoSize').value));if(!data)throw Error('unavailable');const a=document.createElement('a');a.href=data;a.download='verdant-garden.png';a.click();toast('Your garden photo is ready.');}catch{toast('Photo export is unavailable in this renderer. Your garden is kept.');}finally{b.disabled=false;}});
 $('#copySeed').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('Verdant · '+state.biome+' · seed '+state.seed+' · https://ilevytate.github.io/Verdant/');toast('Seed caption copied. Export JSON to share the exact garden.');}catch{toast('Your seed is '+state.seed+'. Export JSON to share exact edits.');}});
 $('#downloadDiagnostics').addEventListener('click',()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({...world.diagnostics?.(),build:window.VerdantPWA?.release},null,2)],{type:'application/json'}));a.href=url;a.download='verdant-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 window.addEventListener('verdant:renderer-lost',()=>{$('#rendererBanner').hidden=false;});window.addEventListener('verdant:renderer-restored',()=>{$('#rendererBanner').hidden=true;});$('#retryRenderer').addEventListener('click',()=>{if(save())location.reload();});refreshWorkspace();refreshStorage();
}

function syncPhoneControls() {
  const progress=refreshJournal();
  if (window.innerWidth > 900) {refreshSteps(progress);return;}
  const body = document.body.classList;
  const care = body.contains('care-open');
  const catalog = !body.contains('tray-collapsed') && !care && !body.contains('inspecting');
  const exploring = selected === 'observe' || selected === 'inspect';
  $('#phoneBuild').setAttribute('aria-expanded', String(catalog));
  $('#phoneBuild').classList.toggle('current', !care && (catalog || !exploring));
  $('#phoneExplore').setAttribute('aria-pressed', String(!care && !catalog && exploring));
  $('#phoneCare').setAttribute('aria-expanded', String(care));
  $('#phoneCancelMove').hidden = selected !== 'move';
  $('#phoneToolName').textContent = selected === 'move' ? $('#moveLabel').textContent.split(' · ')[0]
    : C.ELEMENTS[selected]?.name || (selected === 'inspect' ? 'Inspect' : 'Explore');
  $('#phoneToolHint').textContent = exploring ? 'Drag to orbit · Tap a plant to inspect' :
    selected === 'move' ? 'Tap open soil to replant' : selected === 'erase' ? 'Tap an element to remove it' :
    sculptTools.includes(selected) ? 'Tap or drag on soil to sculpt' : 'Tap open soil to place';
  refreshSteps(progress);
}

function bindPhoneControls() {
  const tools = $('#phoneToolsDialog');
  const playback = $('.playback'), harvest = $('#harvestAllBtn');
  const playbackHome = document.createComment('Playback'), harvestHome = document.createComment('Harvest');
  playback.before(playbackHome);
  harvest.before(harvestHome);
  $('#phoneExplore').addEventListener('click', () => select('observe'));
  $('#phoneBuild').addEventListener('click', () => {
    if (document.body.classList.contains('care-open') || inspectId !== null) document.body.classList.add('tray-collapsed');
    toggleTray();
  });
  $('#phoneCare').addEventListener('click', () => toggleCare($('#phoneCare')));
  $('#phoneCancelMove').addEventListener('click', cancelMove);
  $('#phoneUndo').addEventListener('click', () => doHistory(true));
  $('#phoneTools').addEventListener('click', () => {
    $('[data-phone-action="soundBtn"]').innerHTML=icon(ambient?'volume':'volumeOff')+(ambient?'Mute sound':'Enable sound');
    $('#phonePlayback').append(playback);
    $('#phoneHarvest').append(harvest);
    $('[data-phone-action="redoBtn"]').disabled = $('#redoBtn').disabled;
    openDialog('#phoneToolsDialog');
  });
  tools.addEventListener('close', () => {
    playbackHome.after(playback);
    harvestHome.after(harvest);
  });
  tools.addEventListener('click', event => {
    const action = event.target.closest('[data-phone-action]');
    if (!action) return;
    tools.close();
    $('#' + action.dataset.phoneAction).click();
  });
  // An empty wallet opens its own dialog. Release the tools dialog first.
  harvest.addEventListener('click', () => {
    if (tools.open) tools.close();
  }, true);
  window.matchMedia?.('(max-width: 900px)').addEventListener?.('change', event => {
    if (tools.open) tools.close();
    closeCare();
    if (event.matches) {
      document.body.classList.add('tray-collapsed');
      $('#kitToggle').setAttribute('aria-expanded', 'false');
    }
    syncPhoneControls();
    world?.resize();
  });
}

function bind(){
  bindPhoneControls();bindSteps();bindPlants();bindDemo();
 const dock=$('.scene-actions'),dockButtons=[...dock.querySelectorAll('button')];dockButtons.forEach((button,index)=>button.setAttribute('tabindex',index===0?'0':'-1'));dock.addEventListener('focusin',event=>{for(const button of dockButtons)button.setAttribute('tabindex',button===event.target?'0':'-1');});dock.addEventListener('keydown',event=>{const buttons=dockButtons.filter(button=>!button.disabled),at=buttons.indexOf(event.target);if(at<0||event.ctrlKey||event.metaKey||event.altKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const index=event.key==='Home'?0:event.key==='End'?buttons.length-1:(at+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[index].focus();});
 document.addEventListener('click',event=>{if(event.target.closest('[data-open-vessel]'))openVessel();});$('#vesselForm').addEventListener('submit',event=>{event.preventDefault();applyVessel();});$('#vesselForm').addEventListener('change',refreshVesselFootprint);$('#vesselDialog').addEventListener('close',()=>{if(!$('dialog[open]'))$('#careToggle').focus?.({preventScroll:true});});

  $('#careModeSelect').addEventListener('change',e=>changeCareMode(e.target.value));$('#careStatusBtn').addEventListener('click',()=>{if(!document.body.classList.contains('care-open'))toggleCare();setSettingsTab('garden');$('#careModeSelect').focus?.({preventScroll:true});});$('#feedBtn').addEventListener('click',()=>doCare('feed'));$('#waterPetBtn').addEventListener('click',()=>doCare('mist'));$('#tidyBtn').addEventListener('click',()=>doCare('tidy'));$('#reviveBtn').addEventListener('click',()=>doCare('revive'));
  $('.journal').addEventListener('click',e=>{if(window.innerWidth<=900&&!e.target.closest('button'))openGuide('journey');});
  $$('.tabs button').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.category;select(items()[0],null,true);}));$('.tabs').addEventListener('keydown',event=>{const buttons=[...$$('.tabs button')],at=buttons.indexOf(event.target);if(at<0||event.ctrlKey||event.metaKey||event.altKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(at+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();buttons[next].focus();});$('#elementGrid').addEventListener('click',e=>{const b=e.target.closest('[data-element]');if(b){select(b.dataset.element);if(window.innerWidth<=900)$('#phoneBuild').focus?.({preventScroll:true});}});
  $('#mistBtn').addEventListener('click',()=>doCare('mist'));$('#ventBtn').addEventListener('click',()=>doCare('vent'));$('#weatherBtn').addEventListener('click',cycleWeather);$('#modeToggle').addEventListener('click',toggleMode);$('#saveBtn').addEventListener('click',()=>save(true));$('#retrySave').addEventListener('click',()=>save(true));$('#loadSavedCopy').addEventListener('click',()=>openDialog('#reloadSavedDialog'));$('#reloadSavedConfirm').addEventListener('click',()=>location.reload());$('#manageBackups').addEventListener('click',openBackups);$('#createRestorePoint').addEventListener('click',()=>{const result=saveStore.createSnapshot(state);refreshBackups();$('#backupMessage').textContent=result.ok?'A dated restore point is saved.':'Could not create a restore point. Export a file to keep this world.';});$('#backupChoice').addEventListener('change',refreshBackupSummary);$('#restoreSelected').addEventListener('click',restoreSelected);$('#importBackup').addEventListener('click',()=>$('#importInput').click());$('#undoBtn').addEventListener('click',()=>doHistory(true));$('#redoBtn').addEventListener('click',()=>doHistory(false));$('#orbitBtn').addEventListener('click',()=>select('observe'));$('#inspectBtn').addEventListener('click',()=>select('inspect'));$('#resetViewBtn').addEventListener('click',()=>world.resetCamera());$('#photoBtn').addEventListener('click',toggleUI);$('#showUIBtn').addEventListener('click',toggleUI);$('#soundBtn').addEventListener('click',toggleSound);
  for(const event of ['pointermove','pointerdown','keydown','focusin'])document.addEventListener(event,wakeQuiet,{passive:true});
  $('#quietOrbit').addEventListener('click',()=>{
    world.slowOrbit=!world.slowOrbit;
    $('#quietOrbit').setAttribute('aria-pressed',String(world.slowOrbit));
  });
  $('#quietSound').addEventListener('click',()=>{toggleSound();refreshQuietSound();});
  canvas.addEventListener('pointerdown',()=>{if(world.slowOrbit)$('#quietOrbit').click();});
  $('#newWorldBtn').addEventListener('click',openWorld);$('#biomeBtn').addEventListener('click',openWorld);$('#helpBtn').addEventListener('click',()=>openDialog('#helpDialog'));$('#startBtn').addEventListener('click',()=>$('#helpDialog').close());$('.brand').addEventListener('click',e=>{e.preventDefault();world.resetCamera();});
  $('#saveSettingsBtn').addEventListener('click',()=>save(true));$$('[data-settings-tab]').forEach(button=>button.addEventListener('click',()=>setSettingsTab(button.dataset.settingsTab)));$('.settings-tabs').addEventListener('keydown',event=>{const buttons=[...$$('[data-settings-tab]')],at=buttons.indexOf(event.target);if(at<0||event.ctrlKey||event.metaKey||event.altKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const index=event.key==='Home'?0:event.key==='End'?buttons.length-1:(at+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[index].click();buttons[index].focus();});$('#careToggle').addEventListener('click',toggleCare);$('#closeCare').addEventListener('click',()=>closeCare(true));$('#kitToggle').addEventListener('click',toggleTray);$('#growthSelect').addEventListener('change',e=>changeDisplay('growthRate',Number(e.target.value)));$('#lightingSelect').addEventListener('change',e=>changeDisplay('lighting',e.target.value));$('#graphicsSelect').addEventListener('change',e=>changeDisplay('graphics',e.target.value));$('#glassSelect').addEventListener('change',e=>changeDisplay('glassVisible',e.target.value==='true'));$('#motionSelect').addEventListener('change',e=>changeDisplay('motion',e.target.value));$('#matureSelect').addEventListener('change',e=>changeDisplay('maturePreview',e.target.value==='true'));$('#focusOne').addEventListener('click',()=>{const id=inspectId;closeInspector();world.lookCloser(id);refreshUI();});$('#trimBonsai').addEventListener('click',()=>shapeBonsai());$('#regrowBonsai').addEventListener('click',()=>shapeBonsai(true));
  $('#rotateLeft').addEventListener('click',()=>turn(-Math.PI/4));$('#rotateRight').addEventListener('click',()=>turn(Math.PI/4));$('#sizeDown').addEventListener('click',()=>buildSize(-.1));$('#sizeUp').addEventListener('click',()=>buildSize(.1));$('#harvestAllBtn').addEventListener('click',()=>{if(state.entities.some(C.isReady)&&!(state.careMode==='pet'&&!state.careState.alive))harvest();else replenishSeeds();});$('#addFerns').addEventListener('click',plantFernPatch);$('#editGardenBtn').addEventListener('click',()=>{closeCare();canvas.focus?.({preventScroll:true});});$('#harvestOne').addEventListener('click',()=>harvest(inspectId));$('#closeInspect').addEventListener('click',()=>closeInspector(true));$('#removeOne').addEventListener('click',()=>removeEntity(inspectId));$('#cancelMove').addEventListener('click',cancelMove);$('#moveOne').addEventListener('click',()=>{select('move',inspectId);$('#cancelMove').focus?.({preventScroll:true});});
  ['#guideBtn','#walletBtn','#rankBtn','#journalToggle','#journalOpen'].forEach(id=>$(id).addEventListener('click',()=>openGuide('journey')));$$('[data-guide]').forEach(b=>b.addEventListener('click',()=>{guideTab=b.dataset.guide;renderGuide();}));$('#guideContent').addEventListener('click',e=>{const species=e.target.closest('[data-guide-species]'),action=e.target.closest('[data-world-action]');if(species){const type=species.dataset.guideSpecies;category=C.ELEMENTS[type].category==='plants'?'plants':'life';select(type);$('#guideDialog').close();return;}if(action?.dataset.worldAction==='care'){$('#guideDialog').close();if(!document.body.classList.contains('care-open'))toggleCare();setSettingsTab('garden');}if(action?.dataset.worldAction==='refill')replenishSeeds();if(action?.dataset.worldAction==='harvest')harvest();if(action?.dataset.worldAction==='sound')toggleSound();if(action?.dataset.worldAction==='mode')toggleMode();if(action?.dataset.worldAction==='weather')cycleWeather();if(action?.dataset.worldAction==='help'){$('#guideDialog').close();openDialog('#helpDialog');}});$('#guideContent').addEventListener('change',e=>{if(e.target.dataset.setting==='careMode'){changeCareMode(e.target.value);return;}if(e.target.dataset.setting){changeDisplay(e.target.dataset.setting,e.target.dataset.setting==='growthRate'?Number(e.target.value):['glassVisible','maturePreview'].includes(e.target.dataset.setting)?e.target.value==='true':e.target.value);return;}if(e.target.id==='wildToggle'){if(!requireEditing())return;snapshot();state.wildGrowth=e.target.checked;changed();toast(state.wildGrowth?'Your landscape can spread and evolve again.':'Self-seeding and rain erosion are paused.');}});
  $$('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));$$('dialog').forEach(d=>{d.addEventListener('beforetoggle',event=>{if(event.newState==='open'){closeCare();closeInspector();cancelCanvasGesture();}});
    // The demo owns its close handler. It restores the real camera and can open a free preview.
    if(d.id!=='demoDialog')d.addEventListener('close',()=>{cancelCanvasGesture();world?.resize();});});$$('dialog').forEach(d=>d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();}));
  $('#pauseBtn').addEventListener('click',()=>{if(!requireEditing())return;state.paused=!state.paused;refreshUI();changed();});$$('[data-speed]').forEach(b=>b.addEventListener('click',()=>{if(!requireEditing())return;state.speed=Number(b.dataset.speed);state.paused=false;refreshUI();changed();}));$('#nightBtn').addEventListener('click',cycleLighting);
  $('#sunlight').addEventListener('pointerdown',()=>{if(editingAllowed())snapshot('change sunlight');});$('#sunlight').addEventListener('keydown',event=>{if(!event.repeat&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(event.key))snapshot('change sunlight');});$('#sunlight').addEventListener('change',()=>{sealHistory(undo.at(-1)?.label==='change sunlight');save();});$('#sunlight').addEventListener('input',e=>{if(!requireEditing())return;state.sun=Number(e.target.value)/100;world.updateClimate(true);refreshUI();changed({defer:true});});$$('[data-brush]').forEach(b=>b.addEventListener('click',()=>{brush=state.brush=Number(b.dataset.brush);$$('[data-brush]').forEach(x=>x.classList.toggle('selected',x===b));changed();}));
  $$('input[name=biome]').forEach(r=>r.addEventListener('change',()=>$$('.biome-card').forEach(e=>e.classList.toggle('selected',e.querySelector('input').checked))));$('#shuffleSeed').addEventListener('click',()=>$('#seedInput').value=String(Math.floor(100000+Math.random()*899999)));$('#worldForm').addEventListener('submit',e=>{e.preventDefault();if(changeWorld(C.generate($('#seedInput').value,$('input[name=biome]:checked').value,$('input[name=gameMode]:checked').value,$('input[name=careMode]:checked').value,{vesselShape:$('#newVesselShape').value,vesselSize:$('#newVesselSize').value,baseStyle:$('#newBaseStyle').value}),'A different seed. A new little possibility.'))$('#worldDialog').close();});$('#exportBtn').addEventListener('click',exportWorld);$('#importBtn').addEventListener('click',()=>$('#importInput').click());$('#importInput').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2*1024*1024)throw Error('This file is too large for a Verdant world.');const next=C.validate(JSON.parse(await file.text()));if(changeWorld(next,'Welcome back. Your world and journey are restored.'))$('#worldDialog').close();}catch(err){toast(err instanceof SyntaxError?'Choose a Verdant JSON world file.':err.message);}e.target.value='';});
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary) {
      if (pointer) {pointer.moved = true; pointer.brushStart = null;}
      finishStroke();
      lastHover = pendingPreview = null;
      if(!suggestion)world.showBrush(null);
      return;
    }
    if (event.button !== 0 || document.body.classList.contains('ui-hidden') || $('dialog[open]')) return;
    // Resolve a tap against the camera the player saw before dismissing the care sheet.
    const {clientX:x, clientY:y, pointerId:id} = event;
    const wasInCare = document.body.classList.contains('care-open');
    const hit = wasInCare ? {point:world.pointAt(x,y), entity:world.pickEntity(x,y)} : null;
    if (wasInCare) closeCare();
    pointer = {id,x,y,moved:false,at:performance.now(),hit};
    if (sculptTools.includes(selected)) {
      if (!requireEditing()) {pointer=null; return;}
      const point = hit ? hit.point : world.pointAt(x,y);
      if (!point) return;
      if (event.pointerType === 'touch') pointer.brushStart = point;
      else {startBrush(point,id); event.preventDefault();}
    } else if (event.pointerType === 'touch') {
      const point = hit ? hit.point : world.pointAt(x,y);
      world.brushFoliage?.(world.foliageAt?.(x,y) || point);
      previewAt(point);
    }
  }, {capture:true});
  canvas.addEventListener('pointermove',e=>{if(document.body.classList.contains('ui-hidden'))return;if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7)pointer.moved=true;if(pointer?.brushStart&&pointer.moved&&pointer.id===e.pointerId){startBrush(pointer.brushStart,pointer.id);pointer.brushStart=null;}if(stroke){const p=world.pointAt(e.clientX,e.clientY);strokePoint=p;if(performance.now()-lastBrush>55)applyBrush(p);}else if(e.pointerType==='touch'&&pointer?.moved&&!suggestion){world.brushFoliage?.(null);lastHover=null;pendingPreview=null;world.showBrush(null);}else if(e.pointerType!=='touch')queuePreview(e.clientX,e.clientY);});
  canvas.addEventListener('pointerup', event => {
    if ($('dialog[open]')) {cancelCanvasGesture(); return;}
    if (!pointer || event.pointerId !== pointer.id) return;
    const tap = !pointer.moved && performance.now()-pointer.at < 900;
    if (tap && pointer.brushStart) startBrush(pointer.brushStart);
    if (stroke) finishStroke(true);
    else if (tap && !touchTree(event.clientX,event.clientY)) {
      const hit = pointer.hit, needsEntity = ['observe','inspect','erase'].includes(selected);
      const id = needsEntity ? (hit ? hit.entity : world.pickEntity(event.clientX,event.clientY)) : null;
      if (selected === 'observe') {if (id != null) inspect(id);}
      else addAt(hit ? hit.point : world.pointAt(event.clientX,event.clientY),id);
    }
    pointer=null;
    if (event.pointerType === 'touch'&&!suggestion) {world.brushFoliage?.(null);lastHover=pendingPreview=null;world.showBrush(null);}
  });
  canvas.addEventListener('pointercancel',()=>{world.brushFoliage?.(null);finishStroke();pointer=null;});canvas.addEventListener('lostpointercapture',()=>{finishStroke();pointer=null;});canvas.addEventListener('pointerleave',()=>{world.brushFoliage?.(null);if(!stroke&&!suggestion){lastHover=null;pendingPreview=null;world.showBrush(null);}});
  document.addEventListener('focusin',e=>{if(window.innerWidth<=900&&document.body.classList.contains('care-open')&&!$('#carePanel').contains(e.target)&&e.target!==$('#careToggle')&&e.target!==$('#phoneCare')&&e.target!==$('#phoneBuild'))closeCare();});
  document.addEventListener('keydown',e=>{
    if(!gameReady||$('dialog[open]'))return;const key=e.key.toLowerCase();
    if(key==='escape'){e.preventDefault();if(document.body.classList.contains('ui-hidden'))toggleUI();else if(document.body.classList.contains('care-open'))closeCare(true);else if(movingId!==null)cancelMove();else if(inspectId!==null)closeInspector(true);else select('observe');return;}
    if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)||document.activeElement.isContentEditable)return;if(document.activeElement.tagName==='BUTTON'&&(e.code==='Space'||key==='enter'))return;
    if(document.body.classList.contains('ui-hidden')){if(key==='h'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleUI();return;}
    if((e.ctrlKey||e.metaKey)&&key==='z'){e.preventDefault();doHistory(!e.shiftKey);return;}if((e.ctrlKey||e.metaKey)&&key==='y'){e.preventDefault();doHistory(false);return;}
    if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.repeat){if(e.code==='Space')e.preventDefault();return;}
    if(e.code==='Space'){e.preventDefault();$('#pauseBtn').click();}else if(key==='m')doCare('mist');else if(key==='h')toggleUI();else if(key==='i')select('inspect');else if(key==='r')turn(Math.PI/4);else if(key==='+'||key==='=')buildSize(.1);else if(key==='-')buildSize(-.1);else if(/^[1-9]$/.test(e.key)){const type=items()[Number(e.key)-1];if(type)select(type);}
  });
  // Mobile browsers can freeze the page immediately after hiding it.
  // Commit a partial soil stroke (including chapter credit) and any
  // debounced controls before relinquishing ownership of the garden.
  function flushGarden(){
    if(!gameReady||!editingAllowed())return;
    if(stroke&&strokeChanged)finishStroke();
    else save();
  }
  window.addEventListener('pagehide',()=>{flushGarden();workspace?.release();});
  window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
  document.addEventListener('freeze',flushGarden);
  document.addEventListener('visibilitychange',()=>{
    if(!gameReady)return;
    if(document.hidden){flushGarden();if(ambient)ambient.context.suspend();}
    else{
      const visit=editingAllowed()&&!demo?C.returnVisit(state,Date.now()):null;
      if(visit){handleEvents(visit.events);save();memories?.welcome(visit);}
      syncCare();refreshUI();if(ambient)ambient.context.resume();
    }
  });
}
function startupError(engineMissing=false){
  const loading=$('#loading'),hasOriginal=saveStore.raw()!==null,exportButton=hasOriginal?'<button data-export-original>Download saved world</button>':state?'<button data-export-world>Export starting world</button>':'';
  loading.classList.add('startup-error');loading.setAttribute('role','alert');
  loading.innerHTML='<div class="loading-leaf">❧</div><h1>Verdant<span>.</span></h1><p>'+(engineMissing?'The rendering engine could not load. Check your connection, then retry.':'This browser could not start 3D rendering. Open Verdant in a browser with WebGL enabled.')+' Your saved world has not been replaced.</p><div class="startup-actions"><button id="startupRetry">Try again</button>'+exportButton+'<button data-check-updates>Check for updates</button><button data-get-app>Install or download</button><a href="recovery.html">Open safe recovery</a></div><p class="startup-update" data-update-status role="status">Updates are checked automatically.</p>';
}
function start(){
  try{const loaded=worldLoad=saveStore.load();if(loaded.status==='recovery'){showSaveRecovery(loaded);return;}const restored=loaded.status==='loaded';state=restored?loaded.state:C.generate();arrival=restored&&workspace?.editable!==false?C.returnVisit(state,Date.now()):null;syncCare();initialInteraction();brush=state.brush||.85;workspace?.applyPreferences(state);world=new TerrariumWorld(canvas,state);lastWeather=C.weatherAt(state).kind;bind();bindWorkspace();bindMemories();renderKit();refreshUI();world.resize();
    let sceneReady=false;
    function finishStartup(){
      if(gameReady||!sceneReady||document.hidden||world.contextLost)return;
      gameReady=true;
      document.removeEventListener('visibilitychange',finishStartup);
      window.removeEventListener('verdant:renderer-restored',finishStartup);
      const shell=$('.app-shell'),loading=$('#loading');
      shell.removeAttribute('inert');
      shell.setAttribute('aria-busy','false');
      canvas.removeAttribute('inert');
      loading.style.opacity='0';
      setTimeout(()=>{loading.remove();refreshEditing();},650);
      // Start the clock only once the garden can be played. Slow assets and
      // retries must not advance or autosave a garden behind the loading screen.
      syncCare();
      let last=performance.now(),updates=0;setInterval(()=>{const now=performance.now(),dt=Math.min((now-last)/1000,.5);last=now;if(document.hidden||demo)return;syncCare(true);const simStart=performance.now(),events=editingAllowed()&&!world.contextLost?C.advance(state,dt):[];world.recordSimulation?.(performance.now()-simStart);if(events.length){handleEvents(events);changed();}if(stroke&&strokePoint&&now-lastBrush>85)applyBrush(strokePoint);if(++updates%5===0){refreshUI();const weather=C.weatherAt(state);if(weather.kind!==lastWeather){lastWeather=weather.kind;note(weather.name+' across the '+weather.season.toLowerCase()+' landscape');}}if(editingAllowed()&&now-lastSaveAttempt>10000)save();},100);
      if(editingAllowed())save();
      memories?.welcome(arrival);
      arrival=null;
      if(state.careMode==='pet')toast('Garden care · '+C.careStatus(state)+'. Open Care to tend your garden.');
    }
    document.addEventListener('visibilitychange',finishStartup);
    window.addEventListener('verdant:renderer-restored',finishStartup);
    world.scene.executeWhenReady(()=>{sceneReady=true;finishStartup();});
  }catch(e){console.error('Verdant could not start:',e);startupError();}
}
if(!window.BABYLON){worldLoad=saveStore.load();if(worldLoad.status==='recovery')showSaveRecovery(worldLoad);else{state=worldLoad.state||undefined;startupError(true);}}else{const ownership=workspace?.acquire(navigator.locks);if(ownership?.then)ownership.then(start);else start();}
})();
