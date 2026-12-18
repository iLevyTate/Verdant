import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {copyGame} from './game-files.mjs';
const project=process.cwd(),source=existsSync(path.join(project,'dist/index.html'))?path.join(project,'dist'):project;
const output=path.join(project,'_site');mkdirSync(output,{recursive:true});
copyGame(source,output);
writeFileSync(path.join(output,'.nojekyll'),'');
console.log('Static Pages artifact prepared in _site/. No Jekyll or compilation.');
