const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const port=process.env.CHAT_PORT||3210;
const url = 'http://127.0.0.1:'+port;
process.chdir(path.resolve(__dirname, '..'));
async function ready() {
  const response = await fetch(url + '/api/health', { signal: AbortSignal.timeout(1800) }).catch(() => null);
  if (!response) return false;
  const data = await response.json();
  if (data.app !== 'anime-chat' || data.root !== process.cwd()) throw Error('端口 '+port+' 已被占用，请退出旧服务后再启动');
  return true;
}
(async () => {
  if (!(await ready())) {
    fs.mkdirSync('.work', { recursive: true });
    const fd = fs.openSync('.work/service.log', 'a');
    const server = spawn(process.execPath, ['scripts/server.mjs'], {
      windowsHide: true,
      detached: true,
      stdio: ['ignore', fd, fd],
    });
    server.unref();
    fs.closeSync(fd);
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 300));
      if (await ready()) break;
    }
    if (!(await ready())) throw Error('启动失败，请查看 .work/service.log');
  }
  if (process.argv.includes('--web') || !fs.existsSync('node_modules/electron/dist/electron.exe')) {
    spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
      windowsHide: true,
      stdio: 'ignore',
    }).unref();
  } else {
    spawn(require('electron'), ['scripts/desktop.cjs'], {
      detached: true,
      stdio: 'ignore',
    }).unref();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
