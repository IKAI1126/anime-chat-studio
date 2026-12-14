import { useState } from 'react';
import { Film, ImagePlus, Plus, Trash2, Upload, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Settings } from '../src/story';
import { Seg, Btn, Tabs, PanelProps, Slider, bgLabel, visual, sound } from './common';

export function Inspector({ c, update, media, upload, open }: { open: (s: string) => void } & PanelProps) {
  const [tab, set] = useState('look'),
    [surface, select] = useState('background');
  const phone = c.mode === 'phone';
  const target = phone && surface === 'screen' ? 'screen' : 'background';
  const src = c[target];
  const patch = (settings: Partial<Settings>) => update({ settings });
  const put = (file: string) =>
    patch(target === 'screen' ? { screen: file } : { background: file, clips: [] });
  const range = (key: keyof Settings, label: string, min: number, max: number, step = 1, unit = '') => (
    <Slider
      label={label}
      value={Number(c[key])}
      min={min}
      max={max}
      step={step}
      change={(n) => patch({ [key]: n })}
      unit={unit}
    />
  );
  const images = media.filter((m) => !m.kind.startsWith('audio'));
  const audios = media.filter((m) => m.kind.startsWith('audio'));
  const choices = (value: string, change: (s: string) => void) => (
    <select value={value} onChange={(e) => change(e.target.value)}>
      {['table.png', 'cafe.png', 'paper', ...images.map((m) => m.file)].map((s) => (
        <option key={s} value={s}>
          {bgLabel(s, media)}
        </option>
      ))}
      {!['table.png', 'cafe.png', 'paper', ...images.map((m) => m.file)].includes(value) && (
        <option value={value}>{bgLabel(value, media)}</option>
      )}
    </select>
  );
  const track = (key: 'music' | 'open' | 'close' | 'send' | 'receive', text: string) => (
    <label className="line">
      {text}
      <select value={c[key]} onChange={(e) => patch({ [key]: e.target.value })}>
        <option value="">关闭</option>
        {key !== 'music' &&
          Object.entries({
            'open.wav': '入场',
            'close.wav': '退场',
            'send.wav': '发送',
            'ming.wav': '消息 A',
            'wang.wav': '消息 B',
          }).map(([s, n]) => (
            <option key={s} value={s}>
              {n}
            </option>
          ))}
        {audios.map((a) => (
          <option key={a.file} value={a.file}>
            {a.name}
          </option>
        ))}
      </select>
      <Btn title={'上传' + text} onClick={() => upload(sound, (s) => patch({ [key]: s }))}>
        <Upload />
      </Btn>
    </label>
  );
  return (
    <aside className="inspector">
      <Tabs active={tab} set={set} options={{ look: '画面', motion: '动效', sound: '声音' }} />
      <div className="scroll">
        {tab === 'look' ? (
          <>
            {phone && (
              <section>
                <h3>手持样式</h3>
                <Seg
                  values={{ neutral: '中性', male: '男手', female: '女手' }}
                  value={c.hand}
                  onChange={(hand) => patch({ hand })}
                />
              </section>
            )}
            <section>
              <h3>
                {phone ? '背景设置' : '场景背景'}
                <span className="spacer" />
                {phone && (
                  <div className="pills">
                    <button
                      className={target === 'background' ? 'on' : ''}
                      onClick={() => select('background')}
                    >
                      环境
                    </button>
                    <button className={target === 'screen' ? 'on' : ''} onClick={() => select('screen')}>
                      屏幕
                    </button>
                  </div>
                )}
              </h3>
              <div className="thumbs">
                {['table.png', 'cafe.png', 'paper'].map((s) => (
                  <button
                    title={bgLabel(s, media)}
                    key={s}
                    className={
                      (s === src && !c.clips.length ? 'selected ' : '') + (s === 'paper' ? 'paper' : '')
                    }
                    onClick={() => put(s)}
                  >
                    {s !== 'paper' && <img src={'/' + s} />}
                    <span>{bgLabel(s, media)}</span>
                  </button>
                ))}
              </div>
              <div className="line">
                <button className="wide" onClick={() => upload(visual, put)}>
                  <ImagePlus />
                  图片 / 视频
                </button>
                <label className="swatch" title="纯色背景">
                  <input
                    type="color"
                    value={src.startsWith('#') ? src : '#d3000a'}
                    onChange={(e) => put(e.target.value)}
                  />
                  纯色
                </label>
                <button className={!src ? 'active' : ''} onClick={() => put('')}>
                  透明
                </button>
              </div>
              {images.length > 0 && <div className="line">{choices(src, put)}</div>}
              {target === 'background' && (
                <>
                  {range('blur', '模糊', 0, 24, 1, ' px')}
                  {range('brightness', '亮度', 0.1, 2, 0.01, '×')}
                  {range('pushIn', '动态推近', 0, 0.5, 0.005)}
                  <details>
                    <summary>
                      裁切与移动 <ChevronDown />
                    </summary>
                    {range('zoom', '缩放', 1, 3, 0.01, '×')}
                    {range('bgX', '水平焦点', 0, 100, 1, '%')}
                    {range('bgY', '垂直焦点', 0, 100, 1, '%')}
                    {range('pan', '横移', -30, 30, 1, '%')}
                  </details>
                  <details>
                    <summary>
                      背景拼接 · {c.clips.length} 段 <ChevronDown />
                    </summary>
                    {c.clips.map((clip, i) => {
                      const change = (v: Partial<typeof clip>) =>
                        patch({ clips: c.clips.map((p, j) => (i === j ? { ...p, ...v } : p)) });
                      return (
                        <div key={i}>
                          <div className="line">
                            {choices(clip.src, (s) => change({ src: s }))}
                            <Btn
                              title="删除片段"
                              onClick={() => patch({ clips: c.clips.filter((_, j) => i !== j) })}
                            >
                              <Trash2 />
                            </Btn>
                          </div>
                          {i !== c.clips.length - 1 && (
                            <Slider
                              label="持续"
                              value={clip.seconds}
                              min={0.1}
                              max={60}
                              step={0.1}
                              unit="s"
                              change={(seconds) => change({ seconds })}
                            />
                          )}
                          {/\.(mp4|m4v|webm|mov)$/.test(clip.src) && (
                            <Slider
                              label="入点"
                              value={clip.trim || 0}
                              min={0}
                              max={90}
                              step={0.1}
                              unit="s"
                              change={(trim) => change({ trim })}
                            />
                          )}
                        </div>
                      );
                    })}
                    <button
                      className="wide"
                      onClick={() => patch({ clips: [...c.clips, { src: src || 'table.png', seconds: 4 }] })}
                    >
                      <Plus />
                      追加背景
                    </button>
                    <p>最后一段持续到镜头结束。</p>
                  </details>
                </>
              )}
            </section>
            <section>
              <h3>构图</h3>
              {range('scale', phone ? '手机大小' : '对话大小', 0.6, 1.4, 0.01, '×')}
              {range('x', '水平位置', -45, 45, 1, '%')}
              {range('y', '垂直位置', -45, 45, 1, '%')}
            </section>
          </>
        ) : tab === 'motion' ? (
          <>
            <section>
              <h3>阅读节奏</h3>
              {range('cps', '阅读速度', 2, 15, 0.5, ' 字/s')}
              {range('pause', '额外间隔', 0, 4, 0.01, ' s')}
              {range('motion', '动画速度', 0.5, 2, 0.05, '×')}
              {range('intro', '入场等待', 0, 5, 0.01, ' s')}
            </section>
            <section>
              <h3>文字与气泡</h3>
              <label className="line">
                字体
                <select value={c.font} onChange={(e) => patch({ font: e.target.value })}>
                  <option value="">思源黑体 / 默认</option>
                  <option value="Microsoft YaHei, sans-serif">微软雅黑</option>
                  <option value="SimSun, serif">宋体</option>
                  <option value="KaiTi, serif">楷体</option>
                  <option value="Yu Gothic, sans-serif">游ゴシック</option>
                </select>
              </label>
              {range('fontSize', '字号', 30, 68, 1, ' px')}
              {range('avatarSize', '头像大小', 0.65, 1.2, 0.01, '×')}
              <Seg
                values={{ classic: '经典', reverse: '反色', ink: '藏蓝' }}
                value={c.contrast}
                onChange={(contrast) => patch({ contrast })}
              />
            </section>
          </>
        ) : (
          <>
            <section>
              <h3>消息音效</h3>
              {range('volume', '音量', 0, 1, 0.01)}
              {track('open', '入场')}
              {track('receive', '接收')}
              {track('send', '发送')}
              {track('close', '退场')}
              <p>角色专属提示音优先。音量设为 0 可关闭所有提示音。</p>
            </section>
            <section>
              <h3>背景音乐</h3>
              {track('music', '音乐')}
              {range('musicVolume', '音量', 0, 1, 0.01)}
              <p>在当前镜头循环播放。</p>
            </section>
          </>
        )}
        <section>
          <button className="wide" onClick={() => open('presets')}>
            <SlidersHorizontal />
            保存或应用预设
          </button>
        </section>
      </div>
    </aside>
  );
}
