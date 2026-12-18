import {cpSync,readFileSync} from 'node:fs';
import path from 'node:path';

// Both local exports and cache checks use the service worker's asset list.
export function offlineAssets(worker){
  const list=worker.match(/const FILES=(\[[^;]+\]);/);
  if(!list)throw Error('Missing offline asset manifest');
  const files=[...list[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
  if(!files.includes('index.html'))throw Error('Missing offline start page');
  return files;
}

export function copyGame(source,destination){
  const files=offlineAssets(readFileSync(path.join(source,'sw.js'),'utf8'));
  // Keep whole asset and vendor directories for licensing and social images.
  const entries=new Set(['sw.js','assets','vendor']);
  for(const file of files){
    const entry=file.split(/[/?]/)[0];
    if(!/^[\w-][\w.-]*$/.test(entry))throw Error('Invalid game file '+file);
    entries.add(entry);
  }
  for(const name of entries)cpSync(path.join(source,name),path.join(destination,name),{recursive:true});
}
