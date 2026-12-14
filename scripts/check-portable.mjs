import { _electron as electron } from 'playwright-core';
import path from 'node:path';import fs from 'node:fs';import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]);
const data=path.resolve(root,'独立 用户数据');
const env={...process.env,CHAT_HOME:data,CHAT_PORT:'3213',PATH:process.env.SystemRoot+'\\System32;'+process.env.SystemRoot};
delete env.NODE_PATH;
for(const key of Object.keys(env)) if (key.toLowerCase()==='path' && key!=='PATH') delete env[key];
const app=await electron.launch({executablePath:path.resolve(root,'Anime Chat Studio.exe'),cwd:root,env,timeout:30000});
try{
 const p=await app.firstWindow({timeout:30000});p.setDefaultTimeout(15000);
 p.on('pageerror',err=>console.log(err.message));await p.waitForSelector('.canvas');
 console.log('Portable loaded',await p.title(),await p.locator('.time').innerText());
 const click=s=>p.getByRole('button',{name:s,exact:true}).first().click();
 await click('粘贴导入');await p.locator('.dialog textarea').fill('小明：开拍！\n我：好！');await click('替换消息');
 await click('导出视频');
 await click('开始导出');
 await p.waitForTimeout(500);
 let last='';
 for(let i=0;i<280;i++){
  const j=await(await fetch('http://127.0.0.1:3213/api/job')).json();
  const msg=j.state+' '+j.phase+' '+j.progress;
  if(msg!==last){console.log(msg);last=msg}
  if(j.state==='error')throw Error(j.error);
  if(j.state==='done'){
    assert.ok(fs.existsSync(j.path)&&fs.statSync(j.path).size>25000);
    assert.ok(j.path.startsWith(data));console.log('EXPORTED',path.basename(j.path));break;
  }
  if(i===279)throw Error('timeout');
  await p.waitForTimeout(1000);
 }
 await click('关闭');await p.reload();await p.waitForSelector('.canvas');
 assert.equal(await p.locator('.message').count(),2);
 console.log('Project restored');
}finally{await app.close()}
