const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{parseHTML}=require('linkedom'),S=require('../saves.js'),W=require('../workspace.js');
const html=fs.readFileSync(require.resolve('../recovery.html'),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function setup(entries,{denied=false}={}){
 const {window,document}=parseHTML(html),data=new Map(entries),downloads=[],messages=[];
 const originalCreate=document.createElement.bind(document);document.createElement=name=>{const el=originalCreate(name);if(name==='a')el.click=()=>downloads.at(-1).name=el.download;return el;};
 const worker={state:'installed',addEventListener(){},postMessage(msg){messages.push(msg);}},registration={waiting:worker,addEventListener(){},async update(){}};
 const storage={getItem(k){if(denied)throw Error('denied');return data.get(k)??null;},setItem(){throw Error('Recovery page must not write');},removeItem(){throw Error('Recovery page must not delete');}};
 Object.defineProperty(document.getElementById('ack'),'checked',{writable:true,value:false});
 vm.runInNewContext(script,{document,window:{isSecureContext:true},localStorage:storage,navigator:{serviceWorker:{register:async()=>registration}},Blob,URL:{createObjectURL(blob){downloads.push({blob});return'blob:test';},revokeObjectURL(){}},setTimeout:()=>1,clearTimeout(){}});
 return{$:id=>document.getElementById(id),data,downloads,messages};
}
(async()=>{
 const original=' {"unreadableFutureGarden": true} \n',values=[[S.KEY,original],[S.LATEST,'mirror'],[S.BACKUP,'backup'],[S.CHECKPOINT,'checkpoint'],[S.HISTORY,'history'],[S.RECOVERY,'prior raw'],['verdant-gardens-v1','separate gardens'],['verdant-device-v1','preferences']];
 const a=setup(values);assert(!a.$('exportWorld').disabled&&!a.$('exportArchive').disabled);
 a.$('exportWorld').onclick();assert.equal(await a.downloads[0].blob.text(),original);
 a.$('exportArchive').onclick();const archive=JSON.parse(await a.downloads[1].blob.text());assert.deepEqual(archive.storage,Object.fromEntries(values));assert.deepEqual([...a.data],values);
 await a.$('check').onclick();assert(a.$('apply').disabled);a.$('apply').onclick();assert.equal(a.messages.length,0);a.$('ack').checked=true;a.$('ack').onchange();assert(!a.$('apply').disabled);a.$('apply').onclick();assert.equal(a.messages[0].type,'ACTIVATE_UPDATE');assert.deepEqual([...a.data],values);
 const b=setup([[S.BACKUP,'previous']]);assert(b.$('exportWorld').disabled&&!b.$('exportArchive').disabled);b.$('exportArchive').onclick();assert.equal(JSON.parse(await b.downloads[0].blob.text()).storage[S.BACKUP],'previous');
 const c=setup([]);assert(c.$('exportWorld').disabled&&c.$('exportArchive').disabled);assert.match(c.$('status').textContent,/No saved garden/);
 const d=setup(values,{denied:true});assert.match(d.$('status').textContent,/storage is unavailable/);assert(d.$('exportWorld').disabled);
 console.log('Passed: renderer-independent raw-world and recovery archive downloads, backup-only and unavailable storage, consent before activation, and no garden writes.');
})().catch(e=>{console.error(e);process.exitCode=1;});
