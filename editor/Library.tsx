import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ClipboardPaste,
  Image,
  Plus,
  Trash2,
  Upload,
  Users,
  MessagesSquare,
  Sparkles,
  Smile,
  Check,
  GripVertical,
  Crown,
  Download,
  X,
} from 'lucide-react';
import { Actor, Message } from '../src/story';
import { ids, names, generateAvatar } from '../src/Masks';
import {
  avatarKnown,
  Btn,
  download,
  Face,
  PanelProps,
  Slider,
  Tabs,
  timeOf,
  Plan,
  stamp,
  sound,
  visual,
} from './common';

export function Library({
  scene,
  c,
  update,
  media,
  upload,
  open,
  focus,
  pause,
  index,
  shot,
  plan,
  toast,
}: PanelProps & {
  open: (k: string) => void;
  focus: (i: number) => void;
  pause: () => void;
  index: number;
  shot: number;
  plan: Plan;
}) {
  const [tab, setTab] = useState('messages'),
    [person, select] = useState(''),
    [prompt, hint] = useState('蓝色星星，开心的猫');
  const [adding, add] = useState(false);
  const [drag, setDrag] = useState(-1);
  const picker = useRef<HTMLDialogElement>(null);
  const lastText = useRef<HTMLTextAreaElement>(null);
  const focusAdded = useRef(false);
  useLayoutEffect(() => {
    if (!focusAdded.current) return;
    focusAdded.current = false;
    lastText.current?.focus();
    lastText.current?.select();
  }, [scene.messages]);
  useEffect(() => {
    if (tab === 'messages')
      document.querySelectorAll('.message')[index]?.scrollIntoView({ block: 'nearest' });
  }, [index, tab, shot]);
  const rows = scene.messages;
  const people = [...new Set([...rows.map((m) => m.sender), ...Object.keys(c.actors), c.hero])];
  const appendMessage = (sender: string) => {
    picker.current?.close();
    focusAdded.current = true;
    update({ messages: [...rows, { sender, text: '新消息' }] });
    focus(rows.length);
  };
  const who = person && people.includes(person) ? person : rows[index]?.sender || people[0];
  const actor: Actor = Object.hasOwn(c.actors, who) ? c.actors[who] : {};
  const patch = (settings: Partial<typeof c>) => update({ settings });
  const change = (v: Actor, settings: Partial<typeof c> = {}) =>
    patch({ ...settings, actors: { ...c.actors, [who]: { ...actor, ...v } } });
  const rename = (name: string, add = false) => {
    if (!name || (name === who && !add)) return;
    if (people.includes(name)) return toast('已有同名角色');
    const actors = { ...c.actors, [name]: add ? { avatar: ids[people.length % ids.length] } : actor };
    if (!add) delete actors[who];
    update({
      settings: { actors, hero: !add && c.hero === who ? name : c.hero },
      messages: rows.map((m) => (!add && m.sender === who ? { ...m, sender: name } : m)),
    });
    select(name);
  };
  const edit = (i: number, v: Partial<Message>) =>
    update({ messages: rows.map((r, j) => (i === j ? { ...r, ...v } : r)) });
  const move = (i: number, to: number) => {
    if (i < 0 || to < 0 || to >= rows.length || i === to) return;
    const messages = rows.slice();
    messages.splice(to, 0, ...messages.splice(i, 1));
    update({ messages });
    focus(to);
  };
  const apply = (avatar: string) => {
    change({ avatar, zoom: 1, cropX: 50, cropY: 50 });
    toast('已应用到 ' + who);
  };
  const custom = actor.avatar && !avatarKnown(actor.avatar);
  const generated = generateAvatar(prompt);
  const allFaces = [
    ...ids,
    ...c.extraAvatars,
    ...media.filter((a) => a.kind.startsWith('image')).map((a) => a.file),
  ];
  return (
    <aside className="library">
      <Tabs
        active={tab}
        set={setTab}
        options={{
          messages: (
            <>
              <MessagesSquare />
              消息
            </>
          ),
          actors: (
            <>
              <Users />
              角色
            </>
          ),
          media: (
            <>
              <Image />
              素材
            </>
          ),
        }}
      />
      {tab === 'messages' ? (
        <>
          <div className="subbar">
            <span>
              对话列表 <b>{rows.length}</b>
            </span>
            <button onClick={() => open('paste')}>
              <ClipboardPaste />
              粘贴导入
            </button>
          </div>
          <div className="scroll messages">
            {rows.map((m, i) => {
              const time = timeOf(plan, shot, i),
                a = c.actors[m.sender],
                mine = m.sender === c.hero;
              return (
                <div
                  key={i}
                  className={'message ' + (i === index ? 'selected' : '')}
                  onClick={() => {
                    if (i !== index) focus(i);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    move(drag, i);
                    setDrag(-1);
                  }}
                >
                  <div
                    className="drag"
                    draggable
                    onDragStart={() => setDrag(i)}
                    onDragEnd={() => setDrag(-1)}
                  >
                    <GripVertical />
                  </div>
                  <button
                    className={'person ' + (mine ? 'hero' : '')}
                    title="编辑角色"
                    onClick={(e) => {
                      e.stopPropagation();
                      select(m.sender);
                      setTab('actors');
                    }}
                  >
                    {mine ? <Crown /> : <Face name={m.sender} id={m.avatar || a?.avatar} />}
                  </button>
                  <div className="copy">
                    <div className="who">
                      <select
                        aria-label={'发送者 ' + (i + 1)}
                        value={m.sender}
                        onChange={(e) => edit(i, { sender: e.target.value, avatar: undefined })}
                      >
                        {people.map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                      <span className="spacer" />
                      <time>{stamp(time, c.fps, true)}</time>
                      <div className="tools">
                        <Btn
                          title="上移"
                          disabled={!i}
                          onClick={(e) => {
                            e.stopPropagation();
                            move(i, i - 1);
                          }}
                        >
                          <ArrowUp />
                        </Btn>
                        <Btn
                          title="下移"
                          disabled={i === rows.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            move(i, i + 1);
                          }}
                        >
                          <ArrowDown />
                        </Btn>
                        <Btn
                          title="删除消息"
                          disabled={rows.length === 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            update({ messages: rows.filter((_, j) => j !== i) });
                            focus(Math.min(i, rows.length - 2));
                          }}
                        >
                          <Trash2 />
                        </Btn>
                      </div>
                    </div>
                    <textarea
                      ref={i === rows.length - 1 ? lastText : undefined}
                      rows={1}
                      aria-label={'消息 ' + (i + 1)}
                      value={m.text}
                      onChange={(e) => edit(i, { text: e.target.value })}
                    />
                  </div>
                  {i === index && !mine && (
                    <div className="expression" title="单条消息表情">
                      <Smile />
                      <select
                        aria-label="单条消息表情"
                        value={m.avatar || ''}
                        onChange={(e) => edit(i, { avatar: e.target.value })}
                      >
                        <option value="">默认头像</option>
                        {allFaces.map((s, j) => (
                          <option key={s} value={s}>
                            {names[s as keyof typeof names] ||
                              media.find((x) => x.file === s)?.name ||
                              '定制 ' + (j + 1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="foot">
            <button
              className="wide"
              aria-haspopup="dialog"
              onClick={() => {
                pause();
                picker.current?.showModal();
              }}
            >
              <Plus />
              添加消息
            </button>
            <dialog
              ref={picker}
              className="sender-picker"
              aria-labelledby="sender-title"
              onClick={(e) => {
                if (e.target === e.currentTarget) e.currentTarget.close();
              }}
            >
              <div className="dialog">
                <h2 id="sender-title">
                  选择发送角色
                  <span className="spacer" />
                  <Btn title="取消" onClick={() => picker.current?.close()}>
                    <X />
                  </Btn>
                </h2>
                <div className="sender-grid">
                  {people.map((name) => (
                    <button key={name} title={name} aria-label={name} onClick={() => appendMessage(name)}>
                      <Face name={name} id={c.actors[name]?.avatar} size={48} />
                      <span className="sender-name">{name}</span>
                      {name === c.hero && <Crown aria-label="主角" />}
                    </button>
                  ))}
                </div>
              </div>
            </dialog>
          </div>
        </>
      ) : tab === 'actors' ? (
        <div className="scroll">
          <section>
            <h3>
              角色管理
              <span className="spacer" />
              <Btn title="新建角色" onClick={() => add(!adding)}>
                <Plus />
              </Btn>
            </h3>
            {adding && (
              <form
                className="line"
                style={{ marginBottom: 12 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = new FormData(e.currentTarget).get('actor');
                  if (v) {
                    rename(String(v).trim(), true);
                    add(false);
                  }
                }}
              >
                <input name="actor" placeholder="新角色名称" autoFocus />
                <button>创建</button>
              </form>
            )}
            <div className="cast">
              {people.map((p) => (
                <button key={p} className={p === who ? 'active' : ''} onClick={() => select(p)}>
                  <Face name={p} id={c.actors[p]?.avatar} />
                  {p}
                  {p === c.hero && <Crown />}
                </button>
              ))}
            </div>
            <div className="line">
              <input
                key={who}
                aria-label="角色名称"
                defaultValue={who}
                onBlur={(e) => rename(e.target.value.trim())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur();
                }}
              />
              <button onClick={() => patch({ hero: who })}>
                {who === c.hero ? (
                  <>
                    <Check />
                    主角
                  </>
                ) : (
                  '设为主角'
                )}
              </button>
            </div>
            {who === c.hero && <p>主角使用右侧反色气泡，隐藏头像。</p>}
          </section>
          <section>
            <h3>
              角色头像 <span className="spacer" />
              <button onClick={() => upload('.jpg,.jpeg,.png,.webp', apply)}>
                <Upload />
                上传
              </button>
            </h3>
            <div className="faces">
              {allFaces.map((id) => (
                <button
                  key={id}
                  title={names[id as keyof typeof names] || id}
                  className={actor.avatar === id ? 'selected' : ''}
                  onClick={() => apply(id)}
                >
                  <Face id={id} size={44} />
                </button>
              ))}
            </div>
            <Slider
              label="头像大小"
              value={actor.scale ?? 1}
              min={0.6}
              max={1.2}
              step={0.01}
              change={(scale) => change({ scale })}
            />
            {custom && (
              <>
                {(['zoom', 'cropX', 'cropY'] as const).map((k, i) => (
                  <Slider
                    key={k}
                    label={['裁切缩放', '横向', '纵向'][i]}
                    value={actor[k] ?? (i ? 50 : 1)}
                    min={i ? 0 : 1}
                    max={i ? 100 : 4}
                    step={i ? 1 : 0.01}
                    change={(n) => change({ [k]: n })}
                  />
                ))}
              </>
            )}
          </section>
          <section>
            <h3>
              <Sparkles />
              定制头像
              <span className="spacer" />
              <Btn
                title="下载透明头像 PNG"
                onClick={async () => {
                  const svg = document.querySelector('.creator .face svg')!.cloneNode(true) as SVGElement;
                  svg.setAttribute('width', '752');
                  svg.setAttribute('height', '660');
                  const img = new window.Image();
                  img.src =
                    'data:image/svg+xml;charset=utf-8,' +
                    encodeURIComponent(new XMLSerializer().serializeToString(svg));
                  await img.decode();
                  const canvas = document.createElement('canvas');
                  canvas.width = 752;
                  canvas.height = 660;
                  canvas.getContext('2d')!.drawImage(img, 0, 0);
                  const link = document.createElement('a');
                  link.href = canvas.toDataURL();
                  link.download = generated.split(':')[0] + '.png';
                  link.click();
                }}
              >
                <Download />
              </Btn>
            </h3>
            <div className="line creator">
              <Face size={62} id={generated} />
              <textarea value={prompt} onChange={(e) => hint(e.target.value)} />
            </div>
            <button
              className="wide"
              onClick={() => {
                change({ avatar: generated }, { extraAvatars: [...new Set([...c.extraAvatars, generated])] });
                toast('已加入头像库并应用到 ' + who);
              }}
            >
              生成并应用
            </button>
            <p>
              本地组合动物、颜色、表情与额纹。未识别的动物默认用猫。输入“紫色、闭眼、闪电、熊猫”试试。狐狸与兔子保留原造型，仅换色。自由绘制可在
              Codex 调用 $chat-avatar。
            </p>
          </section>
          <section>
            <h3>专属提示音</h3>
            <div className="line">
              <select
                value={actor.sound ?? 'default'}
                onChange={(e) => change({ sound: e.target.value === 'default' ? undefined : e.target.value })}
              >
                <option value="default">跟随全局</option>
                <option value="">静音</option>
                <option value="ming.wav">消息 A</option>
                <option value="wang.wav">消息 B</option>
                <option value="send.wav">发送</option>
                {media
                  .filter((m) => m.kind.startsWith('audio'))
                  .map((m) => (
                    <option value={m.file} key={m.file}>
                      {m.name}
                    </option>
                  ))}
              </select>
              <Btn title="上传提示音" onClick={() => upload(sound, (s) => change({ sound: s }))}>
                <Upload />
              </Btn>
            </div>
            <Slider
              label="相对音量"
              value={actor.volume ?? 1}
              min={0}
              max={1}
              step={0.01}
              change={(volume) => change({ volume })}
            />
          </section>
          <section>
            <button className="wide" onClick={() => open('presets')}>
              保存或载入角色预设
            </button>
          </section>
        </div>
      ) : (
        <div className="scroll">
          <section>
            <h3>本地素材</h3>
            <button
              className="wide"
              onClick={() => upload(visual + ',' + sound, () => toast('已加入素材库'))}
            >
              <Upload />
              导入图片、视频或声音
            </button>
            <p>素材保存在本机，可在不同项目中复用。</p>
          </section>
          {media.map((m) => (
            <section key={m.file}>
              <h3>{m.name}</h3>
              {m.kind.startsWith('audio') ? (
                <audio controls src={'/' + m.file} />
              ) : m.kind.startsWith('video') ? (
                <video controls src={'/' + m.file} />
              ) : (
                <img className="asset" src={'/' + m.file} />
              )}
              <div className="line">
                {m.kind.startsWith('audio') ? (
                  <button onClick={() => patch({ music: m.file })}>用作音乐</button>
                ) : (
                  <>
                    <button onClick={() => patch({ background: m.file, clips: [] })}>用作背景</button>
                    <button onClick={() => patch({ screen: m.file })}>用作屏幕</button>
                  </>
                )}
              </div>
            </section>
          ))}
          <section>
            <button className="wide" onClick={() => download('聊天记录', { messages: rows })}>
              <Download />
              导出本镜头聊天 JSON
            </button>
          </section>
        </div>
      )}
    </aside>
  );
}
