import { bundle } from '@remotion/bundler';
import { ensureBrowser, selectComposition, renderMedia, makeCancelSignal } from '@remotion/renderer';
import { readFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import {availableParallelism, cpus} from 'node:os';
import { parseChat, Project } from '../src/story';

async function run() {
  const [src = 'data/chat.json', out = 'output/chat.mp4', mode] = process.argv.slice(2);
  if (mode && mode !== '--phone' && mode !== '--overlay') throw Error('第三个参数应为 --phone 或 --overlay');
  const raw = readFileSync(src, 'utf8').replace(/^\uFEFF/, '');
  const project: Project = /\.txt$/i.test(src) ? { messages: parseChat(raw) } : JSON.parse(raw);
  if (mode) project.settings = { ...project.settings, mode: mode === '--phone' ? 'phone' : 'overlay' };
  if (!/\.(mp4|mov)$/i.test(out)) throw Error('输出名应以 .mp4 或 .mov 结尾');
  if (existsSync(out)) throw Error('文件已存在，请更换输出名以保留原文件 ' + out);
  const alpha = /\.mov$/i.test(out);
  if (alpha)
    for (const scene of [project, ...(project.shots ?? [])])
      scene.settings = { ...scene.settings, background: '', clips: [] };
  const outputLocation = path.resolve(out);
  mkdirSync(path.dirname(outputLocation), { recursive: true });
  const { cancel, cancelSignal } = makeCancelSignal();
  let cancelled = false;
  if (process.env.CHAT_WORKER)
    process.stdin.once('data', () => {
      cancelled = true;
      cancel();
    });
  process.once('SIGINT', () => {
    cancel();
    console.warn('正在取消');
  });
  console.log('生成预览样片', outputLocation);
  let lastDownload=-1;
  try {
    await ensureBrowser({onBrowserDownload:()=>({
      version:null,
      onProgress:({percent})=>{
        const value=Math.min(100,Math.round(percent*100));
        if(lastDownload!==value){lastDownload=value;console.log('download '+value+'%')}
      }
    })});
  } catch (err) {
    throw Error('首次准备渲染组件失败，请检查网络和可用磁盘空间后重试。'+String(err));
  }
  if(cancelled)return;
  console.log('render 0%');
  const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'),
    publicDir:path.resolve(process.env.CHAT_HOME||'.','public') });
  try {
    if (cancelled) return;
    const inputProps = { ...project };
    const composition = await selectComposition({ serveUrl, id: 'Chat', inputProps });
    console.log(
      composition.width,
      composition.height,
      composition.fps + ' fps',
      composition.durationInFrames + ' frames',
    );
    if (cancelled) return;
    let prev = -1;
    await renderMedia({
      serveUrl,
      composition,
      inputProps,
      outputLocation,
      cancelSignal,
      overwrite: false,
      concurrency: Math.max(1, Math.min(availableParallelism(), cpus().length, composition.width * composition.height > 3700000 ? 2 : 6)),
      isProduction: process.env.CHAT_TEST !== "1",
      imageFormat: 'png',
      ...(alpha
        ? ({ codec: 'prores', proResProfile: '4444', pixelFormat: 'yuva444p10le' } as const)
        : ({ codec: 'h264', crf: 15, pixelFormat: 'yuv420p' } as const)),
      onProgress: ({ progress }) => {
        const v = Math.floor(progress * 20);
        if (v !== prev) {
          console.log('render '+v * 5 + '%');
          prev = v;
        }
      },
    });
    console.log('完成', outputLocation);
  } finally {
    // Only remove this call's temporary Remotion bundle.
    if (path.basename(serveUrl).startsWith('remotion-webpack-bundle-'))
      rmSync(serveUrl, { recursive: true, force: true });
  }
}
run()
  .finally(() => {
    if (process.env.CHAT_WORKER) process.stdin.destroy();
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
