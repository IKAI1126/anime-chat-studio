import { useState, useEffect } from 'react';
import {
  X,
  Download,
  Upload,
  Plus,
  FolderOpen,
  Save,
  Clapperboard,
  Check,
  FileJson,
  Loader2,
} from 'lucide-react';
import { parseChat, Project, Settings, Scene, settingsFor, sequencePlan } from '../src/story';
import { api, choose, download, Btn, Seg, Plan, RecordInfo, fresh, startProject, stamp } from './common';

type Job = { phase?:string; state: string; error?: string; progress?: number; path?: string; file?: string };
export function Dialogs({
  dialog,
  close,
  project,
  plan,
  shot,
  load,
  update,
  setTitle,
  save,
  problem,
  notify,
}: {
  dialog: string;
  close: () => void;
  project: Project;
  plan: Plan;
  shot: number;
  load: (p: Project, id?: string) => void;
  update: (s: Partial<Scene>, global?: boolean) => void;
  setTitle: (t: string) => void;
  save: (copy?: boolean) => Promise<void>;
  problem: string;
  notify: (s: string) => void;
}) {
  const [error, err] = useState(''),
    [text, type] = useState(''),
    [list, show] = useState<RecordInfo[]>([]);
  const [format, setFormat] = useState('mp4'),
    [job, setJob] = useState<Job>({ state: 'idle' });
  const [title, name] = useState(project.title || ''),
    [preset, setPreset] = useState('all');
  const { cfg: c } = plan.parts[shot].story;
  const [width, w] = useState(c.width),
    [height, h] = useState(c.height);
  const busy = ['running', 'cancelling'].includes(job.state);
  const run = async (fn: () => Promise<void>) => {
    try {
      err('');
      await fn();
    } catch (e) {
      err((e as Error).message);
    }
  };
  useEffect(() => {
    if (['projects', 'presets'].includes(dialog)) run(async () => show(await api(dialog)));
    if (dialog !== 'export') return;
    const poll = () =>
      run(async () => {
        const next = await api('job');
        setJob(next);
        if (next.state === 'done') notify('导出完成');
      });
    poll();
    const timer = setInterval(poll, 900);
    return () => clearInterval(timer);
  }, [dialog]);
  const importFile = () =>
    choose(dialog === 'projects' ? '.json' : '.txt,.json', async (file) =>
      run(async () => {
        const raw = (await file.text()).replace(/^\uFEFF/, '');
        if (file.name.toLowerCase().endsWith('.txt')) type(raw);
        else {
          const obj = JSON.parse(raw);
          const p = Array.isArray(obj) ? { messages: obj } : obj;
          if (dialog === 'projects') {
            sequencePlan(p);
            await save();
            load({ ...p, title: p.title || file.name });
            close();
          } else {
            sequencePlan({ messages: p.messages });
            update({ messages: p.messages });
            close();
          }
        }
      }),
    );
  const complete = async (p: Project, id?: string) => {
    sequencePlan(p);
    await save();
    load(p, id);
    close();
  };
  const size = (width: number, height: number) => {
    try {
      sequencePlan({ ...project, settings: { ...project.settings, width, height } });
      err('');
    } catch (e) {
      err((e as Error).message);
      return;
    }
    w(width);
    h(height);
    update({ settings: { width, height } }, true);
  };
  const settings = () => {
    if (preset === 'actor') return { hero: c.hero, actors: c.actors, extraAvatars: c.extraAvatars };
    if (preset === 'bg')
      return {
        background: c.background,
        screen: c.screen,
        clips: c.clips,
        brightness: c.brightness,
        blur: c.blur,
        zoom: c.zoom,
        bgX: c.bgX,
        bgY: c.bgY,
        pushIn: c.pushIn,
        pan: c.pan,
      };
    if (preset === 'motion')
      return {
        motion: c.motion,
        cps: c.cps,
        intro: c.intro,
        pause: c.pause,
        scale: c.scale,
        x: c.x,
        y: c.y,
        contrast: c.contrast,
        font: c.font,
        fontSize: c.fontSize,
        avatarSize: c.avatarSize,
      };
    const { width, height, fps, ...rest } = c;
    return rest;
  };
  const titles: Record<string, string> = {
    paste: '导入聊天记录',
    export: '导出视频',
    projects: '项目管理',
    presets: '预设库',
    render: '画幅与帧率',
  };
  return (
    <div
      className="backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog" role="dialog">
        <h2>
          {titles[dialog]}
          <span className="spacer" />
          <Btn title="关闭" onClick={close}>
            <X />
          </Btn>
        </h2>
        {dialog === 'paste' ? (
          <>
            <textarea
              autoFocus
              placeholder={'小明：今天晚上有空吗？\n我：晚上七点见。'}
              rows={9}
              value={text}
              onChange={(e) => type(e.target.value)}
            />
            <p>支持中英文冒号。没有人名前缀的行会接到上一条消息后面。替换仅影响当前镜头。</p>
            <div className="line">
              <button onClick={importFile}>
                <Upload />
                TXT / JSON
              </button>
              <span className="spacer" />
              {['追加', '替换'].map((v, i) => (
                <button
                  key={v}
                  className={i ? 'primary' : ''}
                  onClick={() =>
                    run(async () => {
                      const messages = parseChat(text);
                      sequencePlan({ messages });
                      update({
                        messages: i
                          ? messages
                          : [...(shot ? project.shots![shot - 1] : project).messages, ...messages],
                      });
                      close();
                    })
                  }
                >
                  {v}消息
                </button>
              ))}
            </div>
          </>
        ) : dialog === 'projects' ? (
          <>
            <div className="line">
              项目名
              <input value={title} onChange={(e) => name(e.target.value)} />
              <button
                onClick={() => {
                  setTitle(title.trim() || '未命名项目');
                  close();
                }}
              >
                重命名
              </button>
            </div>
            <div className="line">
              <button onClick={() => run(() => complete(fresh()))}>
                <Plus />
                新建
              </button>
              <button onClick={() => run(() => complete(startProject))}>载入示例</button>
              <button onClick={importFile}>
                <Upload />
                导入 JSON
              </button>
              <button onClick={() => download(project.title || 'project', project)}>
                <FileJson />
                导出 JSON
              </button>
            </div>
            <h3>
              本机项目
              <span className="spacer" />
              <button
                onClick={() =>
                  run(async () => {
                    await save(true);
                    close();
                  })
                }
              >
                <Save />
                另存副本
              </button>
            </h3>
            {list.map((item) => (
              <button
                className="entry"
                key={item.id}
                onClick={() =>
                  run(async () => {
                    await save();
                    const p = await api('projects/' + item.id);
                    sequencePlan(p);
                    load(p, item.id);
                    close();
                  })
                }
              >
                <FolderOpen />
                {item.title}
                <span className="spacer" />
                {new Date(item.date).toLocaleString()}
              </button>
            ))}
          </>
        ) : dialog === 'presets' ? (
          <>
            <Seg
              values={{ all: '完整镜头设置', actor: '角色', bg: '背景', motion: '动效' }}
              value={preset}
              onChange={setPreset}
            />
            <div className="line">
              <input placeholder="预设名称" value={text} onChange={(e) => type(e.target.value)} />
              <button
                className="primary"
                disabled={!text.trim()}
                onClick={() =>
                  run(async () => {
                    await api('presets/' + crypto.randomUUID(), { title: text, settings: settings() });
                    show(await api('presets'));
                    type('');
                  })
                }
              >
                <Save />
                保存预设
              </button>
            </div>
            <h3>已保存 · 点击应用到当前镜头</h3>
            {list.map((item) => (
              <button
                className="entry"
                key={item.id}
                onClick={() =>
                  run(async () => {
                    update({ settings: (await api('presets/' + item.id)).settings });
                    close();
                  })
                }
              >
                {item.title}
                <span className="spacer" />
                {new Date(item.date).toLocaleDateString()}
              </button>
            ))}
          </>
        ) : (
          <>
            <fieldset disabled={busy}>
              {dialog === 'export' && (
                <>
                  <h3>文件格式</h3>
                  <Seg
                    values={{ mp4: 'MP4 · H.264', mov: '透明 MOV · ProRes 4444' }}
                    value={format}
                    onChange={setFormat}
                  />
                  <p>
                    {format === 'mov'
                      ? '移除外部背景，保留手机、手和聊天。清空屏幕也可透出底层。'
                      : '透明区域将显示为黑色。完成后点击输出路径查看视频。'}
                  </p>
                </>
              )}
              <h3>画幅</h3>
              <Seg
                value={String(c.width / c.height)}
                values={{ [16 / 9]: '16:9 横屏', [9 / 16]: '9:16 竖屏', 1: '1:1 正方形' }}
                onChange={(k) => {
                  const n = Math.min(c.width, c.height);
                  size(
                    Math.round((n * Math.max(1, +k)) / 2) * 2,
                    Math.round((n * Math.max(1, 1 / +k)) / 2) * 2,
                  );
                }}
              />
              <div className="line">
                <select
                  value={Math.min(c.width, c.height)}
                  onChange={(e) => {
                    const ratio = c.width / c.height,
                      n = +e.target.value;
                    if (n)
                      size(
                        Math.round((n * Math.max(1, ratio)) / 2) * 2,
                        Math.round((n * Math.max(1, 1 / ratio)) / 2) * 2,
                      );
                  }}
                >
                  <option value="">自定义</option>
                  <option value={720}>720p</option>
                  <option value={1080}>1080p</option>
                  <option value={1440}>2K</option>
                  <option value={2160}>4K</option>
                </select>
                <input
                  type="number"
                  aria-label="宽度"
                  step={2}
                  value={width}
                  onChange={(e) => w(+e.target.value)}
                />{' '}
                ×{' '}
                <input
                  type="number"
                  aria-label="高度"
                  step={2}
                  value={height}
                  onChange={(e) => h(+e.target.value)}
                />
                <button
                  onClick={() =>
                    run(async () => {
                      sequencePlan({ ...project, settings: { ...project.settings, width, height } });
                      size(width, height);
                    })
                  }
                >
                  应用
                </button>
              </div>
              <h3>帧率</h3>
              <Seg
                values={{ 24: '24 FPS', 30: '30 FPS', 60: '60 FPS' }}
                value={String(c.fps)}
                onChange={(fps) => update({ settings: { fps: +fps } }, true)}
              />
            </fieldset>
            <p>
              {c.width} × {c.height}　{plan.parts.length} 个镜头　{plan.duration} 帧　
              {(plan.duration / c.fps).toFixed(2)} 秒
            </p>
            {dialog === 'render' ? (
              <button className="primary wide" onClick={close}>
                完成
              </button>
            ) : (
              <>
                {busy && (
                  <>
                    <progress value={job.progress} max={100} />
                    <p>{job.path}</p>
                  </>
                )}
                {job.state === 'done' && (
                  <p>
                    上次导出完成　
                    <a href={'/output/' + job.file} download>
                      {job.path}
                    </a>
                  </p>
                )}
                {job.state === 'error' && <pre>{job.error}</pre>}
                {job.state === 'cancelled' && <p>导出已取消</p>}
                {busy ? (
                  <div className="line">
                    <Loader2 className="spin" />
                    {job.state === 'running' ? job.phase||'渲染中' : '正在取消'} {job.progress}%
                    <span className="spacer" />
                    <button onClick={() => run(async () => setJob(await api('cancel', {})))}>取消导出</button>
                  </div>
                ) : (
                  <button
                    className="primary wide"
                    disabled={!!problem || width !== c.width || height !== c.height}
                    onClick={() =>
                      run(async () => {
                        await save();
                        setJob(await api('render', { project, format }));
                      })
                    }
                  >
                    <Clapperboard />
                    {job.state==='error'?'重试导出':'开始导出'}
                  </button>
                )}
              </>
            )}
            {problem && <p className="error">{problem}</p>}
            {width !== c.width || height !== c.height ? <p>请先应用自定义尺寸。</p> : null}
          </>
        )}
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
