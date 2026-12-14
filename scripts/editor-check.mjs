import { chromium } from 'playwright-core';
import { ensureBrowser } from '@remotion/renderer';
import { spawn,execFileSync } from 'node:child_process';
import { mkdirSync, unlinkSync } from 'node:fs';
import assert from 'node:assert/strict';
const port = 3211,
  home = 'http://127.0.0.1:' + port;
const status=await ensureBrowser();
mkdirSync('.work/test-3211',{recursive:true});
const fixture='.work/test-3211/fixture.mp4';
execFileSync('node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe', ['-v','error','-loop','1','-i','public/table.png','-t','0.8','-an','-vf','scale=480:-2','-c:v','libx264','-pix_fmt','yuv420p','-y',fixture]);
const server = spawn(process.execPath, ['scripts/server.mjs'], {
  env: { ...process.env, CHAT_PORT: String(port), CHAT_HOME: '', CHAT_TEST:'1' },
  windowsHide: true,
});
server.on('exit', (code, signal) => console.log('server exit', code, signal));
server.stdout.on('data', (data) => console.log('server ' + String(data).trim()));
const browser = await chromium.launch({
  executablePath: status.path,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [],
  uploads = [];
page.on('pageerror', (err) => {
  errors.push(err.message);
  console.error(err.message);
});
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 200));
});
server.stderr.on('data', (d) => console.error(String(d).slice(0, 500)));
const click = (name) => page.getByRole('button', { name, exact: true }).first().click({ timeout: 4000 });
const wait = (ms) => page.waitForTimeout(ms);
const job = async () => await (await fetch(home + '/api/job')).json();
async function upload(label, file) {
  const f = page.waitForEvent('filechooser', { timeout: 3000 });
  const api = page.waitForResponse((r) => r.url().includes('/api/media?'), { timeout: 10000 });
  await click(label);
  await (await f).setFiles(file);
  assert.ok((await api).ok(), 'Upload failed');
  const files = await (await fetch(home + '/api/media')).json();
  const data = files.findLast((m) => file.endsWith(m.name));
  assert.ok(data.file);
  uploads.push(data.file);
  await wait(300);
}
async function finish() {
  for (let i = 0; i < 180; i++) {
    const j = await job();
    console.log(j.state, j.progress);
    if (!['running', 'cancelling'].includes(j.state)) {
      console.log(j);
      return j;
    }
    await wait(1000);
  }
  throw Error('timeout');
}
try {
  for (let i = 0; i < 50; i++) {
    if (await fetch(home + '/api/health').catch(() => null)) break;
    await wait(250);
  }
  await page.addInitScript(() => {
    if (!localStorage.getItem('chat-current')) localStorage.setItem('chat-current', crypto.randomUUID());
  });
  await page.goto(home);
  await page.waitForSelector('.canvas');
  await wait(800);
  await page.screenshot({ path: '.work/editor.png' });
  await click('播放');
  await wait(900);
  await click('暂停');
  assert.notEqual(await page.locator('.time strong').innerText(), '00:07:17');
  await click('上一帧');
  await click('下一帧');
  const handle = await page.locator('.clip.msg.current i').boundingBox();
  const hold = page.getByLabel('消息停留秒数');
  const initial = Number(await hold.inputValue());
  await page.mouse.move(handle.x+3,handle.y+10);
  await page.mouse.down();
  await page.mouse.move(handle.x+55,handle.y+10);
  await page.mouse.up();
  await wait(200);
  assert.ok(Number(await hold.inputValue())>initial);
  await click('自动');
  assert.equal(Number(await hold.inputValue()),initial);
  await click('女手');
  await click('角色');
  await click('小明');
  await page.locator('.library textarea').fill('红色开心星星猫');
  await click('生成并应用');
  await click('消息');
  const picker = page.getByRole('dialog', { name: '选择发送角色' });
  const rows = page.locator('.message');
  const before = await rows.count();
  await click('添加消息');
  await picker.waitFor({ state: 'visible' });
  assert.equal(await rows.count(), before);
  await page.screenshot({ path: '.work/sender-picker.png' });
  await page.keyboard.press('Escape');
  await picker.waitFor({ state: 'hidden' });
  assert.equal(await rows.count(), before);
  for (const name of ['小王', '我']) {
    const count = await rows.count();
    await click('添加消息');
    await picker.getByRole('button', { name, exact: true }).click();
    assert.equal(await rows.count(), count + 1);
    assert.equal(await rows.last().locator('.who select').inputValue(), name);
    await page.keyboard.insertText('直接输入');
    assert.equal(await rows.last().locator('textarea').inputValue(), '直接输入');
  }
  console.log('Sender picker OK');
  await click('粘贴导入');
  await page.locator('.dialog textarea').fill('小明：今天拍片！\n我：好呀。');
  await click('替换消息');
  await click('导出视频');
  await Promise.all([page.waitForResponse((r) => r.url().endsWith('/api/render')), click('开始导出')]);
  for (let tries = 0; tries < 50 && (await job()).progress < 5; tries++) await wait(300);
  await click('取消导出');
  assert.equal((await finish()).state, 'cancelled');
  await click('关闭');
  await page.locator('.message').nth(1).click();
  await click('从当前消息拆分镜头');
  await click('镜头前移');
  await click('镜头后移');
  await click('场景叠加');
  await upload(
    '图片 / 视频',
    fixture,
  );
  await page.locator('.inspector .tabs button').last().click();
  await upload('上传音乐', 'public/ming.wav');
  await click('导出视频');
  await click('9:16 竖屏');
  await click('24 FPS');
  await page.locator('.dialog select').selectOption('720');
  await wait(800);
  await page.screenshot({ path: '.work/dialog.png' });
  await Promise.all([page.waitForResponse((r) => r.url().endsWith('/api/render')), click('开始导出')]);
  const result = await finish();
  assert.equal(result.state, 'done');
  await wait(1200);
  await click('透明 MOV · ProRes 4444');
  await Promise.all([page.waitForResponse((r) => r.url().endsWith('/api/render')), click('开始导出')]);
  assert.equal((await finish()).state, 'done');
  await click('关闭');
  await page.reload();
  await page.waitForSelector('.canvas');
  assert.equal(await page.locator('.scene').count(), 2);
  await wait(600);
  await page.screenshot({ path: '.work/restored.png' });
  assert.deepEqual(errors, []);
  console.log('Editor OK');
} catch (e) {
  await page.screenshot({ path: '.work/err.png' });
  throw e;
} finally {
  await browser.close();
  server.kill();
  for (const file of uploads) if (/^uploads\/[\da-f-]+\.\w+$/.test(file)) unlinkSync('public/' + file);
}
