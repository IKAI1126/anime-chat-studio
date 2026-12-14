import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, PlayerRef } from '@remotion/player';
import {
  Smartphone,
  Image,
  Maximize,
  Volume2,
  VolumeX,
  Play,
  Pause,
  StepBack,
  StepForward,
  RotateCcw,
  Undo2,
  Redo2,
  Save,
  FolderOpen,
  ChevronDown,
  Check,
  ArrowUpFromLine,
  Ratio,
  MonitorPlay,
  Scan,
  CloudCheck,
} from 'lucide-react';
import { Project, Scene, scenes, settingsFor, sequencePlan, phoneSettings, defaults } from '../src/story';
import { Chat } from '../src/Chat';
import { Library } from './Library';
import { Inspector } from './Inspector';
import { Dialogs } from './Dialogs';
import { Timeline } from './Timeline';
import { api, Btn, choose, Media, Seg, stamp, startProject, timeOf, Plan, Update } from './common';
import './style.css';

function Editor({ initial, id: initialId }: { initial: Project; id: string }) {
  const [project, set] = useState(initial),
    [id, identify] = useState(initialId);
  const [saved, status] = useState('已保存'),
    [media, assets] = useState<Media[]>([]);
  const [importing, pending] = useState(false);
  const [dialog, open] = useState(''),
    [note, notice] = useState('');
  const [frame, at] = useState(0),
    [playing, play] = useState(false),
    [mute, silent] = useState(false);
  const [selection, pick] = useState([0, Math.min(initial.messages.length - 1, 3)]);
  const player = useRef<PlayerRef>(null),
    stage = useRef<HTMLDivElement>(null);
  const undo = useRef<Project[]>([]),
    redo = useRef<Project[]>([]),
    last = useRef(0),
    resume = useRef(false);
  const toastTimer = useRef(0);
  function toast(text: string) {
    notice(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => notice(''), 3000);
  }
  const parts = useMemo(() => scenes(project), [project]);
  const shot = Math.min(selection[0], parts.length - 1),
    scene = parts[shot];
  const index = Math.max(0, Math.min(selection[1], scene.messages.length - 1)),
    c = settingsFor(scene);
  const fallback = useRef<{ data: Project; plan: Plan } | null>(null);
  const { plan, problem, valid } = useMemo(() => {
    try {
      const plan = sequencePlan(project);
      fallback.current = { data: project, plan };
      return { plan, problem: '', valid: project };
    } catch (e) {
      const backup = fallback.current || { plan: sequencePlan(startProject), data: startProject };
      return { plan: backup.plan, problem: (e as Error).message, valid: backup.data };
    }
  }, [project]);
  const fps = plan.cfg.fps;
  const first = Math.min(
    plan.duration - 1,
    Math.max(0, timeOf(plan, 0, Math.min(3, valid.messages.length - 1)) + plan.parts[0].story.enter + 8),
  );
  const limit = (f: number) => Math.max(0, Math.min(plan.duration - 1, Math.round(f)));
  function seek(f: number) {
    const n = limit(f);
    player.current?.pause();
    player.current?.seekTo(n);
    at(n);
    sync(n);
  }
  function sync(f: number) {
    const s = Math.max(
        0,
        plan.parts.findLastIndex((p) => p.start <= f),
      ),
      part = plan.parts[s];
    const row = part.story.rows.findLast((r) => r.start <= f - part.start);
    if (shot !== s || index !== (row?.index ?? 0)) pick([s, row?.index ?? 0]);
  }
  function focus(i: number, s = shot) {
    player.current?.pause();
    pick([s, i]);
    resume.current = true;
  }
  useEffect(() => {
    if (!resume.current || problem) return;
    resume.current = false;
    const n = limit(timeOf(plan, shot, index) + plan.parts[shot].story.enter + 6);
    player.current?.seekTo(n);
    at(n);
  }, [plan, selection, problem]);
  useEffect(() => {
    const p = player.current!;
    const update = ({ detail }: { detail: { frame: number } }) => {
      at(detail.frame);
      if (p.isPlaying()) sync(detail.frame);
    };
    const start = () => play(true),
      end = () => play(false);
    p.addEventListener('frameupdate', update);
    p.addEventListener('play', start);
    p.addEventListener('pause', end);
    p.addEventListener('ended', end);
    return () => {
      p.removeEventListener('frameupdate', update);
      p.removeEventListener('play', start);
      p.removeEventListener('pause', end);
      p.removeEventListener('ended', end);
    };
  }, [plan, index, shot]);
  useEffect(() => {
    at(first);
    api<Media[]>('media')
      .then(assets)
      .catch((e) => toast(e.message));
  }, []);
  const setProject = (p: Project) => {
    const now = Date.now();
    if (now - last.current > 360) {
      undo.current.push(project);
      if (undo.current.length > 80) undo.current.shift();
    }
    last.current = now;
    redo.current = [];
    set(p);
  };
  const history = (back: boolean) => {
    const origin = back ? undo : redo,
      dest = back ? redo : undo;
    const next = origin.current.pop();
    if (!next) return;
    dest.current.push(project);
    last.current = 0;
    set(next);
    focus(index);
  };
  const join = (all: Scene[]) => setProject({ title: project.title, ...all[0], shots: all.slice(1) });
  const update: Update = (partial, global = false) => {
    const all = parts.slice(),
      i = global ? 0 : shot;
    all[i] = { ...parts[i], ...partial, settings: { ...parts[i].settings, ...partial.settings } };
    join(all);
    if (
      partial.messages ||
      global ||
      (partial.settings &&
        ['motion', 'cps', 'pause', 'fontSize', 'font', 'intro'].some((k) => k in partial.settings!))
    )
      focus(index);
  };
  const save = async (copy = false) => {
    if (problem) throw Error(problem);
    const key = copy ? crypto.randomUUID() : id;
    await api('projects/' + key, copy ? { ...project, title: project.title + ' 副本' } : project);
    status('已保存');
    if (copy) toast('已另存项目副本');
  };
  useEffect(() => {
    if (problem) {
      status('待修正');
      return;
    }
    status('保存中');
    localStorage.setItem('chat-current', id);
    const t = setTimeout(
      () =>
        save().catch((e) => {
          status('保存失败');
          toast(e.message);
        }),
      400,
    );
    const flush = () => navigator.sendBeacon('/api/projects/' + id, JSON.stringify(project));
    window.addEventListener('pagehide', flush);
    return () => {
      clearTimeout(t);
      window.removeEventListener('pagehide', flush);
    };
  }, [project, id, problem]);
  const load = (p: Project, key = crypto.randomUUID() as string) => {
    undo.current = [];
    redo.current = [];
    identify(key);
    set(p);
    focus(Math.min(3, p.messages.length - 1), 0);
  };
  const upload = (type: string, done: (s: string) => void) =>
    choose(type, async (file) => {
      try {
        pending(true);
        player.current?.pause();
        toast('正在导入 ' + file.name);
        const asset = await api<Media>('media?name=' + encodeURIComponent(file.name), file);
        assets((prev) => [asset, ...prev]);
        toast('已导入 ' + asset.name);
        done(asset.file);
      } catch (e) {
        toast((e as Error).message);
      } finally {
        pending(false);
      }
    });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest('dialog[open]')) return;
      if (e.key === 'Escape') {
        open('');
        return;
      }
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        save()
          .then(() => toast('已保存项目'))
          .catch((e) => toast(e.message));
        return;
      }
      if (dialog || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        player.current?.toggle();
      }
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        seek(frame + (e.key === 'ArrowLeft' ? -1 : 1));
      }
      if (e.ctrlKey && ['z', 'y'].includes(e.key)) {
        e.preventDefault();
        history(e.key === 'z' && !e.shiftKey);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const edit = (action: string) => {
    const all = parts.slice();
    if (action === 'previous' || action === 'next') {
      const to = shot + (action === 'next' ? 1 : -1);
      all.splice(to, 0, ...all.splice(shot, 1));
      focus(index, to);
    } else if (action === 'delete') {
      all.splice(shot, 1);
      focus(0, Math.max(0, shot - 1));
    } else {
      const next =
        action === 'clone'
          ? scene
          : {
              ...scene,
              messages:
                action === 'split' ? scene.messages.slice(index) : [{ sender: c.hero, text: '新消息' }],
            };
      if (action === 'split') all[shot] = { ...scene, messages: scene.messages.slice(0, index) };
      all.splice(shot + 1, 0, next);
      focus(0, shot + 1);
    }
    join(all);
  };
  const resize = (s: number, i: number, hold?: number) => {
    const all = parts.slice();
    all[s] = { ...all[s], messages: all[s].messages.map((r, j) => (i === j ? { ...r, hold } : r)) };
    join(all);
    focus(i, s);
  };
  const common = { scene, c, update, media, upload, toast, open };
  const aspect = plan.cfg.width / plan.cfg.height;
  return (
    <main>
      <header>
        <div className="brand">
          <svg viewBox="0 0 46 38">
            <path fill="#ff4656" d="M6 4L45 0 37 29 22 29 9 38 11 30 0 31Z" />
            <path fill="white" d="M11 10L35 7 18 16 32 16 10 27 19 19 7 20Z" />
          </svg>
          <b>Anime Chat</b>
          <em>STUDIO</em>
        </div>
        <i />
        <button className="project" onClick={() => open('projects')}>
          <FolderOpen />
          <span>{project.title}</span>
          <ChevronDown />
        </button>
        <span className="saved">
          <Check />
          {saved}
        </span>
        <span className="spacer" />
        <Btn title="撤销 Ctrl+Z" disabled={!undo.current.length} onClick={() => history(true)}>
          <Undo2 />
        </Btn>
        <Btn title="重做 Ctrl+Y" disabled={!redo.current.length} onClick={() => history(false)}>
          <Redo2 />
        </Btn>
        <i />
        <Btn
          title="保存项目 Ctrl+S"
          onClick={() =>
            save()
              .then(() => toast('已保存项目'))
              .catch((e) => toast(e.message))
          }
        >
          <Save />
        </Btn>
        <button
          className="primary"
          onClick={() => {
            player.current?.pause();
            open('export');
          }}
        >
          <ArrowUpFromLine />
          导出视频
        </button>
      </header>
      <div className="workspace">
        <Library
          {...common}
          pause={() => player.current?.pause()}
          index={index}
          focus={focus}
          shot={Math.min(shot, plan.parts.length - 1)}
          plan={plan}
        />
        <div className="viewer">
          <div className="previewBar">
            <span className="previewLabel">
              <MonitorPlay />
              预览
            </span>
            <Seg
              value={c.mode}
              values={{
                phone: (
                  <>
                    <Smartphone />
                    手持手机
                  </>
                ),
                overlay: (
                  <>
                    <Image />
                    场景叠加
                  </>
                ),
              }}
              onChange={(mode) => {
                const d = mode === 'phone' ? phoneSettings : defaults;
                const custom = !['table.png', 'cafe.png'].includes(c.background);
                update({
                  settings: {
                    mode: mode as 'phone' | 'overlay',
                    background: custom ? c.background : d.background,
                    blur: d.blur,
                    brightness: d.brightness,
                    pushIn: d.pushIn,
                  },
                });
                focus(index);
              }}
            />
            <button title="画幅与帧率" onClick={() => open('render')}>
              <Ratio />
              {aspect === 1 ? '1:1' : aspect === 16 / 9 ? '16:9' : aspect === 9 / 16 ? '9:16' : '自定义'}
              <ChevronDown />
            </button>
          </div>
          <div className="cinema" ref={stage}>
            <div
              className="canvas"
              style={{ width: 'min(100cqw, ' + 100 * aspect + 'cqh)', aspectRatio: aspect }}
            >
              <Player
                component={Chat}
                inputProps={valid}
                ref={player}
                compositionWidth={plan.cfg.width}
                compositionHeight={plan.cfg.height}
                durationInFrames={plan.duration}
                fps={fps}
                initialFrame={first}
                style={{ width: '100%', height: '100%' }}
                clickToPlay
                doubleClickToFullscreen
                showVolumeControls={false}
                numberOfSharedAudioTags={8}
                errorFallback={({ error }) => <div className="error">{error.message}</div>}
              />
            </div>
            {problem && <div className="warning">{problem}，正在显示上次有效预览</div>}
          </div>
          <div className="transport">
            <div className="time">
              <strong>{stamp(frame, fps, true)}</strong> / {stamp(plan.duration, fps, true)}
            </div>
            <div className="buttons">
              <Btn
                title="从头播放"
                onClick={() => {
                  seek(0);
                  player.current?.play();
                }}
              >
                <RotateCcw />
              </Btn>
              <Btn title="上一帧" onClick={() => seek(frame - 1)}>
                <StepBack />
              </Btn>
              <button
                className="play"
                aria-label={playing ? '暂停' : '播放'}
                onClick={() => player.current?.toggle()}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <Btn title="下一帧" onClick={() => seek(frame + 1)}>
                <StepForward />
              </Btn>
              <Btn
                title={mute ? '打开声音' : '静音预览'}
                onClick={() => {
                  if (mute) player.current?.unmute();
                  else player.current?.mute();
                  silent(!mute);
                }}
              >
                {mute ? <VolumeX /> : <Volume2 />}
              </Btn>
            </div>
            <div className="right">
              <span>
                {plan.cfg.width} × {plan.cfg.height}
              </span>
              <Btn title="全屏预览" onClick={() => player.current?.requestFullscreen()}>
                <Maximize />
              </Btn>
            </div>
          </div>
        </div>
        <Inspector {...common} />
      </div>
      <Timeline
        plan={plan}
        shot={Math.min(shot, plan.parts.length - 1)}
        index={Math.min(index, plan.parts[Math.min(shot, plan.parts.length - 1)].story.rows.at(-1)!.index)}
        frame={frame}
        seek={seek}
        focus={focus}
        edit={edit}
        resize={resize}
      />
      {dialog && (
        <Dialogs
          {...{
            dialog,
            project,
            plan,
            shot: Math.min(shot, plan.parts.length - 1),
            load,
            update,
            save,
            problem,
          }}
          notify={() => {}}
          close={() => open('')}
          setTitle={(title) => setProject({ ...project, title })}
        />
      )}
      {importing && <div className="backdrop">导入素材中…</div>}
      {note && <div className="toast">{note}</div>}
    </main>
  );
}
const root = createRoot(document.getElementById('root')!);
async function launch() {
  const id = localStorage.getItem('chat-current') || (await api('projects'))[0]?.id || crypto.randomUUID();
  const project = await api<Project | null>('projects/' + id);
  root.render(<Editor initial={project || startProject} id={id} />);
}
launch().catch((e) => root.render(<p>{e.message}</p>));
