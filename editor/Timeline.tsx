import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Film,
  Plus,
  Scissors,
  AudioLines,
  MessagesSquare,
  ZoomIn,
  ZoomOut,
  Trash2,
  Copy,
  Clock3,
  Music2,
} from 'lucide-react';
import { Btn, Plan, stamp, pad } from './common';
type Props = {
  plan: Plan;
  shot: number;
  index: number;
  frame: number;
  seek: (f: number) => void;
  focus: (i: number, s: number) => void;
  edit: (action: string) => void;
  resize: (s: number, i: number, seconds?: number) => void;
};
export function Timeline({ plan, shot, index, frame, seek, focus, edit, resize }: Props) {
  const [zoom, setZoom] = useState(1),
    [guide, show] = useState<number>();
  const track = useRef<HTMLDivElement>(null);
  const {
    duration,
    parts,
    cfg: { fps },
  } = plan;
  const pos = (n: number) => (n / duration) * 100 + '%';
  const ticks = Math.max(1, Math.ceil(duration / fps / (12 * zoom)));
  const row = parts[shot].story.rows.find((r) => r.index === index)!;
  function scrub(e: React.PointerEvent) {
    const { left, width } = track.current!.getBoundingClientRect();
    const update = (ev: PointerEvent) => seek(Math.round(((ev.clientX - left) / width) * duration));
    update(e.nativeEvent);
    window.addEventListener('pointermove', update);
    window.addEventListener('pointerup', () => window.removeEventListener('pointermove', update), {
      once: true,
    });
  }
  function drag(e: React.PointerEvent, s: number, i: number, start: number, hold: number) {
    e.stopPropagation();
    e.preventDefault();
    const width = track.current!.getBoundingClientRect().width;
    const delta = (x: number) =>
      Math.max(Math.round(0.1 * fps) - hold, Math.round(((x - e.clientX) / width) * duration));
    const move = (v: PointerEvent) => show(start + delta(v.clientX));
    window.addEventListener('pointermove', move);
    window.addEventListener(
      'pointerup',
      (v) => {
        window.removeEventListener('pointermove', move);
        show(undefined);
        if (delta(v.clientX) !== 0) resize(s, i, (hold + delta(v.clientX)) / fps);
      },
      { once: true },
    );
  }
  useEffect(() => {
    const el = track.current?.parentElement;
    if (!el || zoom <= 1) return;
    const x = (frame / duration) * el.scrollWidth;
    if (x > el.scrollLeft + el.clientWidth || x < el.scrollLeft) el.scrollLeft = x - el.clientWidth * 0.2;
  }, [frame, duration, zoom]);
  return (
    <footer>
      <div className="timelineBar">
        <strong>时间线</strong>
        <i />
        <button onClick={() => edit('add')}>
          <Plus />
          镜头
        </button>
        <Btn title="复制镜头" onClick={() => edit('clone')}>
          <Copy />
        </Btn>
        <Btn title="从当前消息拆分镜头" disabled={!index} onClick={() => edit('split')}>
          <Scissors />
        </Btn>
        {parts.length > 1 && (
          <>
            <Btn title="镜头前移" disabled={!shot} onClick={() => edit('previous')}>
              <ArrowLeft />
            </Btn>
            <Btn title="镜头后移" disabled={shot === parts.length - 1} onClick={() => edit('next')}>
              <ArrowRight />
            </Btn>
          </>
        )}
        <Btn title="删除镜头" disabled={parts.length === 1} onClick={() => edit('delete')}>
          <Trash2 />
        </Btn>
        <i />
        <Clock3 />
        <span>停留</span>
        <input
          type="number"
          aria-label="消息停留秒数"
          min={0.1}
          max={3600}
          step={0.1}
          key={[shot, index, row.hold].join('-')}
          defaultValue={+(row.hold / fps).toFixed(2)}
          onBlur={(e) => {
            const v = +e.target.value;
            if (v > 0 && v <= 3600 && v !== +(row.hold / fps).toFixed(2)) resize(shot, index, v);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
        />
        秒
        <button title="恢复自动阅读时间" onClick={() => resize(shot, index)}>
          自动
        </button>
        <span className="spacer" />
        <Btn title="缩小时间线" onClick={() => setZoom(Math.max(1, zoom / 1.6))}>
          <ZoomOut />
        </Btn>
        <input
          className="zoom"
          aria-label="时间线缩放"
          type="range"
          min={1}
          max={16}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
        />
        <Btn title="放大时间线" onClick={() => setZoom(Math.min(16, zoom * 1.6))}>
          <ZoomIn />
        </Btn>
      </div>
      <div className="timeline">
        <div className="labels">
          <small>{fps} FPS</small>
          <span>
            <Film />
            镜头
          </span>
          <span>
            <MessagesSquare />
            消息
          </span>
          <span>
            <AudioLines />
            声音
          </span>
        </div>
        <div className="lanes">
          <div ref={track} style={{ width: zoom * 100 + '%' }} className="track" onPointerDown={scrub}>
            <div className="ruler">
              {Array.from({ length: Math.ceil(duration / (fps * ticks)) }, (_, i) => (
                <time key={i} style={{ left: pos(i * fps * ticks) }}>
                  {stamp(i * fps * ticks, fps)}
                </time>
              ))}
            </div>
            {parts.map(({ story, start }, s) => {
              const c = story.cfg;
              return (
                <div key={s} style={{ display: 'contents' }}>
                  <button
                    className={'clip scene ' + (s === shot ? 'current' : '')}
                    style={{ left: pos(start), width: pos(story.duration) }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      focus(0, s);
                    }}
                  >
                    {['table.png', 'cafe.png'].includes(c.background) && <img src={'/' + c.background} />}
                    <b>{pad(s + 1)}</b>
                    {c.mode === 'phone' ? '手持手机' : '场景叠加'}{' '}
                    <span>{(story.duration / fps).toFixed(2)}s</span>
                  </button>
                  <div className="clip cue" style={{ left: pos(start), width: pos(story.rows[0].start) }}>
                    入
                  </div>
                  <div
                    className="clip cue"
                    style={{ left: pos(start + story.exit), width: pos(story.duration - story.exit) }}
                  >
                    退场
                  </div>
                  {story.rows.map((r, i) => {
                    const at = start + r.start,
                      end = at + story.enter + r.hold;
                    return (
                      <div key={i} style={{ display: 'contents' }}>
                        <button
                          title={
                            stamp(at, fps, true) +
                            ' ' +
                            r.sender +
                            ' · ' +
                            r.lines.join('') +
                            ' / 拖动右缘调时长'
                          }
                          className={
                            'clip msg ' +
                            (r.mine ? 'mine' : r.sender === story.rows[0].sender ? 'a' : 'b') +
                            (s === shot && index === r.index ? ' current' : '')
                          }
                          style={{ left: pos(at), width: pos(end - at) }}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            r.page ? seek(at + story.enter) : focus(r.index, s);
                          }}
                        >
                          <span>{r.sender}</span>
                          {r.lines.join('')}
                          {!r.page && <i onPointerDown={(e) => drag(e, s, r.index, end, r.hold)} />}
                        </button>
                      </div>
                    );
                  })}
                  {c.music && (
                    <span className="music" style={{ left: pos(start), width: pos(story.duration) }}>
                      <Music2 /> BGM
                    </span>
                  )}
                  {c.volume > 0 &&
                    [
                      ...(c.open ? [Math.max(0, story.rows[0].start - Math.round(0.14 * fps))] : []),
                      ...story.rows
                        .filter(
                          (r) =>
                            !r.page &&
                            (r.actor.sound ?? (r.mine ? c.send : c.receive)) &&
                            r.actor.volume !== 0,
                        )
                        .map((r) => r.start + Math.round(story.enter * 0.2)),
                      ...(c.close ? [story.exit] : []),
                    ].map((t, i) => (
                      <span
                        key={i}
                        className="sfx"
                        title={'提示音 ' + stamp(start + t, fps, true)}
                        style={{ left: pos(start + t), width: pos(fps * 0.48) }}
                      >
                        {[6, 12, 22, 13, 18, 8, 12, 5, 7, 3].map((n, j) => (
                          <i style={{ height: n }} key={j} />
                        ))}
                      </span>
                    ))}
                </div>
              );
            })}
            <div className="needle" style={{ left: pos(frame) }} />
            {guide !== undefined && (
              <div className="needle guide" style={{ left: pos(guide) }}>
                {stamp(guide, fps, true)}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
