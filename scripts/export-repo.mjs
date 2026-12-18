import {existsSync,mkdirSync,cpSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {copyGame} from './game-files.mjs';
const project=process.cwd(),destination=path.resolve(process.argv[2]||path.join(project,'.standalone/verdant-terrarium'));
const source=existsSync(path.join(project,'dist/index.html'))?path.join(project,'dist'):project;
if(destination===project||destination===source)throw Error('Choose a separate export directory.');
mkdirSync(destination,{recursive:true});
copyGame(source,destination);
// Legacy animal assets are test fixtures, outside the plant-only app shell.
cpSync(path.join(source,'creatures.js'),path.join(destination,'creatures.js'));
for(const name of['scripts','tests','.github','.gitattributes','package-lock.json','README.md','BRANDING.md','QUALITY_AUDIT.md','MOBILE_QA.md','BENCHMARK_BASELINE.md','DESKTOP_QA.md','docs','LICENSE']){if(existsSync(path.join(project,name)))cpSync(path.join(project,name),path.join(destination,name),{recursive:true});}
const pkg=JSON.parse(readFileSync(path.join(project,'package.json'),'utf8'));pkg.scripts.check=pkg.scripts.check.replaceAll('dist/','');writeFileSync(path.join(destination,'package.json'),JSON.stringify(pkg,null,2)+'\n');
writeFileSync(path.join(destination,'.nojekyll'),'');writeFileSync(path.join(destination,'.gitignore'),'node_modules/\n_site/\n.standalone/\n*.zip\n.DS_Store\n');
console.log(destination);
