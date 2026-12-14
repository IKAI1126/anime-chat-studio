// Build with "npm run portable" on Windows after npm ci.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Use Windows x64');
const {version}=JSON.parse(fs.readFileSync('package.json'));
const root=fs.mkdtempSync(path.join(os.tmpdir(),'ACS-'));
const app=path.join(root,'resources','app');
const out=path.resolve('output','Anime-Chat-Studio-v'+version+'-win-x64.zip');
if(fs.existsSync(out))throw Error('Please move the existing artifact first: '+out);
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.mkdirSync(app,{recursive:true});
function copy(src,dst){
  if (fs.statSync(src).isDirectory()){
    for(const name of fs.readdirSync(src))copy(path.join(src,name),path.join(dst,name));
    return;
  }
  fs.mkdirSync(path.dirname(dst),{recursive:true});
  fs.copyFileSync(src,dst);
}
console.log('Preparing portable files',root);
for(const f of ['package.json','package-lock.json','src','editor','data','tsconfig.json','LICENSE','THIRD_PARTY.md'])copy(f,path.join(app,f));
for(const f of ['render.ts','desktop.cjs','server.mjs'])copy('scripts/'+f,path.join(app,'scripts',f));
for(const f of ['table.png','cafe.png','open.wav','close.wav','send.wav','ming.wav','wang.wav'])copy('public/'+f,path.join(app,'public',f));
const pkg=JSON.parse(fs.readFileSync(path.join(app,'package.json')));
pkg.main='scripts/desktop.cjs';
fs.writeFileSync(path.join(app,'package.json'),JSON.stringify(pkg,null,2));
execFileSync(process.execPath,[process.env.npm_execpath,'ci','--no-audit','--no-fund'],{cwd:app,stdio:'inherit'});
const electron=path.join(app,'node_modules/electron/dist');
for(const file of fs.readdirSync(electron)){
 if(file==='resources')continue;
 const dest=path.join(root,file==='electron.exe'?'Anime Chat Studio.exe':file);
 fs.renameSync(path.join(electron,file),dest);
}
copy(process.execPath,path.join(app,'node.exe'));
copy('docs/Windows.md',path.join(root,'START-HERE.txt'));
copy('THIRD_PARTY.md',path.join(root,'THIRD_PARTY.md'));
const source='docs/licenses/node-'+process.version+'.txt';
const nodeLicense=fs.existsSync(source)?fs.readFileSync(source,'utf8'):await fetch('https://raw.githubusercontent.com/nodejs/node/'+process.version+'/LICENSE').then(r=>r.text());
if(!nodeLicense.includes('Permission is hereby granted'))throw Error('Unexpected Node license');
fs.writeFileSync(path.join(root,'NODE-LICENSE.txt'),nodeLicense);
const lock=JSON.parse(fs.readFileSync(path.join(app,'package-lock.json')));
let list='';
for(const [rel,p] of Object.entries(lock.packages)){
 if(!rel||!fs.existsSync(path.join(app,rel)))continue;
 list+=rel+' '+p.version+' '+(p.license||'see package')+'\n';
}
fs.writeFileSync(path.join(root,'DEPENDENCIES.txt'),list);
console.log('Portable folder',root);
execFileSync('tar.exe',['-a','-cf',out,'-C',root,'.'],{stdio:'inherit'});
console.log('Created',out);
