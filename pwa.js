(function(){
  'use strict';
  const APP_RELEASE='release-b103386b7603dbb5';
  let canEdit=!(typeof MessageChannel!=='undefined'&&navigator.serviceWorker?.controller?.postMessage),blockReason='';
  let promptEvent,registration,applyingUpdate=false,offlineReady=false,deferredWorker,needsReload=false,lastCheck=0,checking=false,checkMessage='',reloading=false;
  let verifying=null,offlineText='Preparing offline play…';
  let hadController=!!navigator.serviceWorker?.controller;
  const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
  let installSeen=false;try{installSeen=localStorage.getItem('verdant-installed')==='true';}catch{}
  const installed=()=>installSeen||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  // The first install also waits briefly before activating. It is only an update
  // when it would replace the worker already controlling this page.
  const updateReady=()=>!!registration?.waiting&&!!navigator.serviceWorker?.controller||needsReload;
  function status(){
    if(installed()){installSeen=true;try{localStorage.setItem('verdant-installed','true');}catch{}}
    all('[data-app-build]').forEach(e=>e.textContent='Build '+APP_RELEASE.replace('release-','')+(lastCheck?' · last check '+new Date(lastCheck).toLocaleTimeString():''));
    const ready=updateReady();
    const label=navigator.onLine===false?'Playing offline':'Ready to play offline';
    const text=(offlineReady&&!verifying?label+' · ':'')+offlineText;
    all('[data-pwa-status]').forEach(e=>{if(e.textContent!==text)e.textContent=text;});
    all('[data-repair-offline]').forEach(e=>{
      e.hidden=offlineReady||!navigator.serviceWorker||!window.isSecureContext||typeof MessageChannel==='undefined';
      e.disabled=!!verifying||applyingUpdate||navigator.onLine===false;
      e.textContent=verifying?'Checking files…':'Retry offline setup';
    });
    all('[data-get-app]').forEach(e=>{e.hidden=installed();});
    all('[data-install-app]').forEach(e=>{e.hidden=installed()||(e.hasAttribute('data-native-install')&&!promptEvent);e.textContent=promptEvent?'Install Verdant':'Install / add to home screen';});
    all('[data-update-app]').forEach(e=>{e.hidden=!ready&&!applyingUpdate;e.disabled=applyingUpdate;e.textContent=applyingUpdate?'Updating…':'Save & update now';});
    all('[data-show-update]').forEach(e=>{e.hidden=!ready;e.disabled=applyingUpdate;});
    all('[data-update-later]').forEach(e=>e.disabled=applyingUpdate);
    all('[data-check-updates]').forEach(e=>{e.disabled=checking||applyingUpdate;e.textContent=checking?'Checking…':'Check for updates';});
    all('[data-update-status]').forEach(e=>e.textContent=applyingUpdate?'Saving your world and applying the update…':ready?'An update is ready. Update now or keep playing.':checkMessage||'Updates are checked automatically. You can also check here.');
    document.body?.classList?.toggle('has-update',ready);
  }
  function askWorker(worker,message,timeout){
    return new Promise((resolve,reject)=>{
      const channel=new MessageChannel();
      const timer=window.setTimeout(()=>{
        channel.port1.close();
        reject(Error('Worker response timed out'));
      },timeout);
      channel.port1.onmessage=event=>{
        window.clearTimeout(timer);
        channel.port1.close();
        resolve(event.data);
      };
      worker.postMessage({...message,release:APP_RELEASE},[channel.port2]);
    });
  }

  // Editing only needs a short release handshake. File verification and
  // network retries are independent of saving and never hold up a launch.
  async function refreshClients(){
    const controller=navigator.serviceWorker?.controller;
    if(typeof MessageChannel==='undefined'||!controller?.postMessage){canEdit=true;return true;}
    try{
      const answer=await askWorker(controller,{type:'CLIENT_HELLO',protocol:4,separateCheck:true},4000);
      if(controller!==navigator.serviceWorker.controller)return canEdit;
      canEdit=answer.canEdit===true;
      blockReason=canEdit?'':'An earlier Verdant tab is still open. Export its changes, then close or update it.';
    }catch{
      if(controller!==navigator.serviceWorker.controller)return canEdit;
      canEdit=false;
      blockReason='Release safety could not be checked. Reopen the game or retry.';
    }
    window.dispatchEvent(new Event('verdant:release-status'));
    status();
    return canEdit;
  }

  async function checkOffline(){
    const worker=navigator.serviceWorker?.controller;
    if(!worker?.postMessage||typeof MessageChannel==='undefined'||applyingUpdate)return;
    if(verifying===worker)return;
    verifying=worker;
    offlineText='Checking the offline copy…';
    status();
    try{
      const answer=await askWorker(worker,{type:'CHECK_OFFLINE',repair:navigator.onLine!==false},45000);
      if(worker!==navigator.serviceWorker.controller)return;
      offlineReady=answer.release===APP_RELEASE&&answer.offlineReady===true&&answer.total>0&&answer.verified===answer.total;
      if(offlineReady){
        offlineText=answer.verified+' files verified. Reopen in this browser on this device.';
      }else if(answer.release!==APP_RELEASE){
        offlineText='Reopen Verdant to check the updated offline copy.';
      }else{
        const count=Number.isInteger(answer.verified)?answer.verified+' of '+answer.total+' files saved. ':'';
        offlineText=count+'Retry while connected to finish offline setup. Your garden saves separately.';
      }
    }catch{
      if(worker!==navigator.serviceWorker.controller)return;
      offlineReady=false;
      offlineText='Couldn’t verify offline play. Retry here while connected.';
    }finally{
      if(verifying===worker)verifying=null;
      status();
    }
  }
  function retryOffline(){
    if(navigator.serviceWorker?.controller)return checkOffline();
    return register();
  }
  function offerUpdate(force=false){
    status();if(!updateReady()||applyingUpdate||document.hidden||!force&&deferredWorker===(registration?.waiting||'reload'))return;
    const dialog=$('#updateDialog');if(!dialog||dialog.open||!force&&$('dialog[open]'))return;dialog.showModal();
  }
  function deferUpdate(){if(applyingUpdate)return;deferredWorker=registration?.waiting||'reload';$('#updateDialog')?.close();status();}
  function error(message){all('[data-update-error]').forEach(e=>{e.hidden=false;e.textContent=message;});status();}
  function saveWorld(){const request=new Event('verdant:save',{cancelable:true});request.checkpoint=true;return window.dispatchEvent(request);}
  function reloadSaved(){if(reloading)return;if(!saveWorld()){applyingUpdate=false;needsReload=true;error('Your latest progress could not be saved. Export this world before reloading, or choose Later and retry saving.');return;}reloading=true;location.reload();}
  async function applyUpdate(){
    if(!updateReady()||applyingUpdate)return;
    if(!saveWorld()){offerUpdate(true);error('Your world could not be saved. Export a copy below, then choose Later to retry saving or load the saved world.');return;}
    all('[data-update-error]').forEach(e=>e.hidden=true);applyingUpdate=true;status();
    const worker=registration?.waiting;
    if(!worker){reloadSaved();return;}
    try{worker.postMessage({type:'ACTIVATE_UPDATE'});}catch(problem){applyingUpdate=false;error('The update could not start. Your world is saved. Check for updates and try again.');return;}
    window.setTimeout?.(()=>{if(!applyingUpdate||reloading)return;if(worker.state==='activated'){reloadSaved();return;}applyingUpdate=false;error('The update has not finished. Your world is saved. Retry now, or choose Later and check again.');},15000);
  }
  async function install(){
    if(installed())return;
    if(promptEvent){const event=promptEvent;promptEvent=null;try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome==='accepted'){installSeen=true;try{localStorage.setItem('verdant-installed','true');}catch{}}}catch(problem){const dialog=$('#installDialog');if(dialog&&!dialog.open)dialog.showModal();}finally{status();}return;}
    const dialog=$('#installDialog');if(dialog&&!dialog.open)dialog.showModal();
  }
  function observeWorker(worker){
    if(!worker)return;
    const changed=()=>{if(worker.state==='installed'){offerUpdate();window.setTimeout?.(()=>offerUpdate(),100);}else if(worker.state==='redundant'){checkMessage='The new release could not finish downloading. Your installed game is still available; go online and check again.';status();}else{checkMessage='Downloading the latest release…';status();}};
    worker.addEventListener('statechange',changed);if(worker.state==='installed')changed();
  }
  async function checkForUpdates(force=false){
    if(checking||document.hidden)return;
    if(navigator.onLine===false){checkMessage=updateReady()?'A downloaded update is ready, even while offline.':'You are offline. Reconnect to check for updates.';status();return;}
    if(!registration){checkMessage='Update checks are preparing. Reopen the published app online if this continues.';status();return;}
    const now=Date.now();if(!force&&now-lastCheck<60000)return;lastCheck=now;checking=true;checkMessage='Checking for updates…';status();
    let timeout;
    try{const update=registration.update();if(window.setTimeout)await Promise.race([update,new Promise((resolve,reject)=>{timeout=window.setTimeout(()=>reject(Error('Update check timed out')),15000);})]);else await update;checkMessage=registration.installing?'Downloading the latest release…':updateReady()?'An update is ready.':'You have the latest available release.';offerUpdate();}
    catch(problem){checkMessage='Could not check for updates. Your installed game is still available. Reconnect and try again.';}
    finally{if(timeout!==undefined)window.clearTimeout?.(timeout);checking=false;status();}
  }
  async function register(){
    if(!('serviceWorker'in navigator)||!window.isSecureContext||typeof MessageChannel==='undefined'){
      offlineText='Offline play needs a browser with service workers and a secure connection.';
      if(!('serviceWorker'in navigator)||!window.isSecureContext){
        checkMessage='Open the published HTTPS app to install updates.';status();return;
      }
    }
    // A previously installed worker can serve the entire game offline, even
    // if the browser rejects a new registration while disconnected.
    const existing=navigator.serviceWorker.controller;
    if(existing){refreshClients();checkOffline();}
    try{
      registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      lastCheck=Date.now();
      registration.addEventListener('updatefound',()=>observeWorker(registration.installing));
      observeWorker(registration.installing);offerUpdate();
      await navigator.serviceWorker.ready;
      if(!existing&&!hadController){refreshClients();checkOffline();}
      offerUpdate();
    }catch{
      if(!navigator.serviceWorker.controller)offlineText='Offline setup couldn’t finish. Retry while connected or open Verdant in your browser.';
      checkMessage='Update check unavailable. Reconnect to check again.';status();
    }
  }
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installSeen=false;try{localStorage.removeItem('verdant-installed');}catch{}promptEvent=event;status();});
  window.addEventListener('appinstalled',()=>{installSeen=true;try{localStorage.setItem('verdant-installed','true');}catch{}promptEvent=null;status();});
  matchMedia('(display-mode: standalone)').addEventListener?.('change',status);
  window.addEventListener('online',()=>{retryOffline();checkForUpdates(true);});
  window.addEventListener('offline',()=>{status();checkOffline();});
  window.addEventListener('focus',()=>checkForUpdates());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshClients();if(!offlineReady)checkOffline();checkForUpdates(true);offerUpdate();}});
  document.addEventListener('close',()=>offerUpdate(),true);
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{refreshClients();if(applyingUpdate){reloadSaved();return;}if(hadController){offlineReady=false;offlineText='Reopen Verdant to check the updated offline copy.';needsReload=true;deferredWorker=undefined;offerUpdate();}else{hadController=true;checkOffline();status();}});
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-get-app]')){checkOffline();status();const dialog=$('#installDialog');if(dialog&&!dialog.open)dialog.showModal();}
    if(event.target.closest('[data-install-app]'))install();
    if(event.target.closest('[data-repair-offline]'))retryOffline();
    if(event.target.closest('[data-check-updates]')){checkOffline();checkForUpdates(true);}
    if(event.target.closest('[data-show-update]'))offerUpdate(true);
    if(event.target.closest('[data-update-app]'))applyUpdate();
    if(event.target.closest('[data-update-later]'))deferUpdate();
    if(event.target.closest('[data-close-install]'))$('#installDialog')?.close();
  });
  $('#updateDialog')?.addEventListener('cancel',event=>{if(applyingUpdate){event.preventDefault();return;}deferredWorker=registration?.waiting||'reload';});
  window.VerdantPWA={install,refresh:status,checkForUpdates,refreshClients,release:APP_RELEASE,get canEdit(){return canEdit;},get blockReason(){return blockReason;}};window.addEventListener('load',register);document.addEventListener('DOMContentLoaded',status);
  navigator.serviceWorker?.addEventListener('message',event=>{if(event.data?.type==='REQUEST_CLIENT_RELEASE')refreshClients();if(event.data?.type==='RELEASE_STATUS'&&event.data.canEdit===true){canEdit=true;blockReason='';window.dispatchEvent(new Event('verdant:release-status'));}});
  window.setInterval(()=>checkForUpdates(),5*60*1000);
  window.setInterval(()=>{if(!document.hidden)refreshClients();},15000);

})();
