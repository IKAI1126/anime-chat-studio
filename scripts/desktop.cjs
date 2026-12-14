const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const {spawn} = require('node:child_process');
const portable=app.isPackaged && fs.existsSync(path.join(__dirname,'..','node.exe'));
if(portable){
  process.chdir(path.resolve(__dirname,'..'));
  process.env.CHAT_HOME=process.env.CHAT_HOME||path.join(process.env.LOCALAPPDATA,'AnimeChatStudio');
  process.env.CHAT_PORT=process.env.CHAT_PORT||'3212';
  fs.mkdirSync(path.resolve(process.env.CHAT_HOME,'desktop'),{recursive:true});
}
const home = 'http://127.0.0.1:'+(process.env.CHAT_PORT||3210);
const output = path.resolve(process.env.CHAT_HOME||'.','output');
app.setName('Anime Chat Studio');
if (process.env.CHAT_HOME) app.setPath('userData',path.resolve(process.env.CHAT_HOME,'desktop'));
if (!app.requestSingleInstanceLock()) app.quit();
else {
  let win;
  app.on('second-instance', () => {
    if (win) {
      win.restore();
      win.focus();
    }
  });
  let service;
  async function startPortable(){
    const fd=fs.openSync(path.join(process.env.CHAT_HOME,'service.log'),'a');
    service=spawn(path.resolve('node.exe'),['scripts/server.mjs'],{
      windowsHide:true,stdio:['ignore',fd,fd],env:{...process.env,PATH:process.cwd()+';'+process.env.PATH}
    });
    fs.closeSync(fd);
    for(let i=0;i<100 && service.exitCode===null;i++){
      const data=await fetch(home+'/api/health',{signal:AbortSignal.timeout(1000)}).then(r=>r.json()).catch(()=>null);
      if(data?.app==='anime-chat' && data.root===process.cwd())return;
      await new Promise(r=>setTimeout(r,240));
    }
    throw Error('启动失败。请确认端口未被占用，查看 '+path.join(process.env.CHAT_HOME,'service.log'));
  }
  app.whenReady().then(async () => {
    if(portable) await startPortable();
    win = new BrowserWindow({
      icon: path.resolve('editor/icon.png'),
      width: 1520,
      height: 960,
      minWidth: 1010,
      minHeight: 740,
      backgroundColor: '#18191e',
      autoHideMenuBar: true,
      webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true },
    });
    win.removeMenu();
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', (event, url) => {
      if (new URL(url).origin !== home) event.preventDefault();
    });
    win.webContents.session.on('will-download', (event, item) => {
      const name = path.basename(item.getFilename());
      if (item.getURL().startsWith(home + '/output/')) {
        event.preventDefault();
        shell.showItemInFolder(path.resolve(output, name));
        return;
      }
      if (!/\.(png|json)$/i.test(name)) {
        event.preventDefault();
        return;
      }
      const file = path.resolve(
        output,
        randomUUID().slice(0, 8) + '-' + name.replace(/[<>:"/\\|?*]/g, '_'),
      );
      item.setSavePath(file);
      item.once('done', (_, result) => {
        if (result === 'completed') shell.showItemInFolder(file);
      });
    });
    await win.loadURL(home);
  }).catch(e=>{dialog.showErrorBox('Anime Chat Studio',e.message);app.quit()});
  app.on('before-quit',()=>{if(service?.exitCode===null)service.kill()});
  app.on('window-all-closed', async () => {
    if(portable){
      while(service?.exitCode===null){
        const job=await fetch(home+'/api/job').then(r=>r.json()).catch(()=>null);
        if(!['running','cancelling'].includes(job?.state))break;
        await new Promise(r=>setTimeout(r,1200));
      }
    }
    app.quit();
  });
}
