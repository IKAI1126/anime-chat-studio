import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { build } from 'esbuild';
import { pipeline } from 'node:stream/promises';

const port = Number(process.env.CHAT_PORT || 3210),
  host = '127.0.0.1',
  url = 'http://' + host + ':' + port;
const home = path.resolve(process.env.CHAT_HOME || '.');
const store = process.env.CHAT_HOME || port === 3210 ? path.join(home,'workspace') : '.work/test-' + port;
const mediaDir = path.join(home, 'public');
const outDir = path.join(home, 'output');
const tempDir = path.join(home, '.work/exports');
const dirs = [store + '/projects', store + '/presets', outDir, mediaDir+'/uploads', tempDir];
for (const dir of dirs) fs.mkdirSync(dir, { recursive: true });
if (process.env.CHAT_HOME) {
  for (const file of ['cafe.png','table.png','open.wav','close.wav','ming.wav','wang.wav','send.wav']) {
    fs.copyFileSync(path.join('public',file),path.join(mediaDir,file));
  }
}
const types = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  m4v: 'video/mp4',
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
};
const ext = (s) => path.extname(s).slice(1).toLowerCase();
const safe = (s) => /^[a-z0-9_-]{1,80}$/i.test(s);
function send(res, value, status = 200) {
  if (res.headersSent) return;
  res.writeHead(status, { 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}
function serve(req, res, file, type) {
  const size = fs.statSync(file).size;
  const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  const start = match ? Number(match[1]) : 0,
    end = match?.[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start > end) return res.writeHead(416).end();
  res.writeHead(match ? 206 : 200, {
    'Content-Type': type,
    'Content-Length': end - start + 1,
    'Accept-Ranges': 'bytes',
    ...(match ? { 'Content-Range': 'bytes ' + start + '-' + end + '/' + size } : {}),
    'Cache-Control': 'no-cache',
  });
  const stream = fs.createReadStream(file, { start, end });
  res.on('close', () => stream.destroy());
  stream.on('error', () => res.destroy()).pipe(res);
}
function save(file, obj) {
  const tmp = file + '.' + randomUUID() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2));
  fs.renameSync(tmp, file);
}
async function json(req) {
  const parts = [];
  let total = 0;
  for await (const part of req) {
    if ((total += part.length) > 5e6) throw Error('项目过大');
    parts.push(part);
  }
  return JSON.parse(Buffer.concat(parts).toString());
}
function checkMedia(file, kind) {
  const bin = path.resolve('node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe');
  return new Promise((resolve, reject) => {
    const child = spawn(
      bin,
      [
        '-v',
        'error',
        '-protocol_whitelist',
        'file',
        '-show_entries',
        'stream=codec_type,width,height,codec_name',
        '-of',
        'json',
        file,
      ],
      { windowsHide: true, timeout: 12000 },
    );
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.on('error', reject);
    child.on('close', () => {
      try {
        const streams = JSON.parse(out).streams;
        if (
          !streams.some((s) =>
            kind.startsWith('audio')
              ? s.codec_type === 'audio'
              : s.codec_type === 'video' &&
                s.width * s.height > 0 &&
                s.width * s.height <= 48000000 &&
                (!kind.startsWith('image') || ['mjpeg', 'png', 'webp'].includes(s.codec_name)),
          )
        )
          throw Error();
        resolve();
      } catch {
        reject(Error('素材无法解码或尺寸过大'));
      }
    });
  });
}
let job = { state: 'idle' },
  worker;
function render(project, format) {
  if (worker) throw Error('已有导出任务');
  for (const [i, part] of [project, ...(project.shots ?? [])].entries()) {
    const c = part.settings ?? {};
    const props = [
      c.music,
      c.open,
      c.close,
      c.send,
      c.receive,
      ...Object.values(c.actors ?? {}).flatMap((a) => [a.avatar, a.sound]),
      ...part.messages.map((m) => m.avatar),
    ];
    if (c.mode === 'phone') props.push(c.screen);
    if (format !== 'mov') props.push(...(c.clips?.length ? c.clips.map((clip) => clip.src) : [c.background]));
    for (const file of props) {
      if (!file || !file.includes('.')) continue;
      if (
        /[\\:]/.test(file) ||
        file.split('/').some((segment) => !segment || segment === '..') ||
        !types[ext(file)] ||
        !fs.existsSync(path.resolve(mediaDir, file))
      )
        throw Error('镜头 ' + (i + 1) + ' 缺少素材或路径无效，请重新指定 ' + file);
    }
  }
  const id = randomUUID().slice(0, 8),
    input = tempDir+'/' + id + '.json';
  const title = (project.title || 'Chat').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 42) || 'Chat';
  const file = title + '-' + id + (format === 'mov' ? '.mov' : '.mp4');
  const output = path.resolve(outDir, file);
  save(input, project);
  job = { file, path: output, state: 'running', phase: '准备渲染器', progress: 0 };
  worker = spawn(process.execPath, ['--import', 'tsx', 'scripts/render.ts', input, output], {
    windowsHide: true,
    env: { ...process.env, CHAT_WORKER: '1' },
  });
  worker.stdin.on('error', () => {});
  let err = '';
  worker.stdout.on('data', (d) => {
    for (const match of String(d).matchAll(/(download|render) (\d+)%/g)) {
      job.phase = match[1] === 'download' ? '首次下载渲染器' : '渲染中';
      job.progress = Number(match[2]);
    }
    process.stdout.write(d);
  });
  worker.stderr.on('data', (d) => (err = (err + d).slice(0,4000)));
  worker.on('error', (e) => (err = e.message));
  worker.on('close', (code) => {
    worker = undefined;
    if (job.state === 'cancelling') {
      if (fs.existsSync(output)) fs.unlinkSync(output);
      job.state = 'cancelled';
    } else if (code !== 0 || !fs.existsSync(output)) {
      job.state = 'error';
      job.error = err || '渲染失败';
    } else job.state = 'done';
    if (fs.existsSync(input)) fs.unlinkSync(input);
  });
}
async function handle(req, res) {
  if (
    ![host + ':' + port, 'localhost:' + port].includes(req.headers.host) ||
    (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
  )
    return send(res, {}, 403);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const u = new URL(req.url, url),
    p = decodeURIComponent(u.pathname),
    post = req.method === 'POST';
  if (p === '/api/health') return send(res, { app: 'anime-chat', root: process.cwd() });
  if (p === '/api/media' && post) {
    const name = u.searchParams.get('name') || '',
      kind = types[ext(name)];
    if (
      !Object.hasOwn(types, ext(name)) ||
      !kind ||
      !+req.headers['content-length'] ||
      +req.headers['content-length'] > 536870912 ||
      req.headers['transfer-encoding']
    )
      throw Error('请选择支持的素材，最大 512 MB');
    const id = randomUUID(),
      file = 'uploads/' + id + '.' + ext(name),
      tmp = tempDir+'/' + id + '.' + ext(name);
    try {
      await pipeline(req, fs.createWriteStream(tmp, { flags: 'wx' }));
      await checkMedia(tmp, kind);
      fs.renameSync(tmp, mediaDir + '/' + file);
      save(store + '/' + id + '.json', { file, name, kind });
      return send(res, { file, name, kind });
    } finally {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }
  }
  if (p === '/api/media') {
    const list = fs
      .readdirSync(store)
      .filter((n) => n.endsWith('.json'))
      .map((n) => JSON.parse(fs.readFileSync(store + '/' + n)))
      .filter((a) => fs.existsSync(mediaDir + '/' + a.file));
    return send(res, list);
  }
  const match = /^\/api\/(projects|presets)(?:\/([\w-]+))?$/.exec(p);
  if (match) {
    const [, group, id] = match,
      dir = store + '/' + group + '/';
    if (!id)
      return send(
        res,
        fs
          .readdirSync(dir)
          .filter((f) => f.endsWith('.json'))
          .map((f) => {
            const { title } = JSON.parse(fs.readFileSync(dir + f));
            return { id: f.slice(0, -5), title, date: fs.statSync(dir + f).mtimeMs };
          })
          .sort((a, b) => b.date - a.date),
      );
    if (!safe(id)) throw Error('无效的项目编号');
    const file = dir + id + '.json';
    if (post) {
      const data = await json(req);
      save(file, data);
      return send(res, { id });
    }
    return send(res, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null);
  }
  if (p === '/api/render' && post) {
    const { project, format } = await json(req);
    render(project, format);
    return send(res, job);
  }
  if (p === '/api/cancel' && post && worker) {
    job.state = 'cancelling';
    const child = worker;
    child.stdin.end('cancel\n');
    setTimeout(() => {
      if (worker === child) child.kill();
    }, 8000).unref();
    return send(res, job);
  }
  if (p === '/api/job') return send(res, job);
  if (p === '/logo.svg') return serve(req,res,'editor/logo.svg','image/svg+xml');
  if (p === '/' || p === '/index.html')
    return serve(req, res, 'editor/index.html', 'text/html;charset=utf-8');
  if (['/main.js', '/main.css'].includes(p))
    return serve(req, res, 'dist' + p, p.endsWith('js') ? 'application/javascript' : 'text/css');
  if (p.startsWith('/output/') && path.basename(p) === p.slice(8) && ['mp4', 'mov'].includes(ext(p)))
    return serve(req, res, path.join(outDir,path.basename(p)), types[ext(p)]);
  if (/^\/(?:uploads\/)?[\w .\u3000-\u9fff-]+$/u.test(p) && types[ext(p)])
    return serve(req, res, mediaDir + p, types[ext(p)]);
  send(res, {}, 404);
}
await build({
  entryPoints: ['editor/main.tsx'],
  bundle: true,
  outdir: 'dist',
  minify: true,
  target: 'chrome120',
  define: { 'process.env.NODE_ENV': '"production"' },
});
if (process.argv.includes('--build')) process.exit(0);
http
  .createServer((req, res) => handle(req, res).catch((e) => send(res, { error: e.message }, 400)))
  .listen(port, host, () => console.log('Anime Chat Studio ' + url));
