import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Audio } from '@remotion/media';
import { useMemo } from 'react';
import { Avatar, Balloon, Link } from './Artwork';
import { sequencePlan, Project, Settings, Story } from './story';
import { Phone, Surface } from './Phone';

const out = Easing.bezier(0.18, 0.79, 0.25, 1);
const ramp = (t: number, a: number, b: number, ease = out) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

function Plate({ cfg }: { cfg: Settings }) {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = f / durationInFrames;
  const scale =
    cfg.zoom + (cfg.mode === 'phone' || cfg.blur ? 0.02 : 0) + cfg.pushIn * t + Math.abs(cfg.pan) / 100;
  const position = cfg.bgX + '% ' + cfg.bgY + '%';
  let from = 0;
  return (
    <AbsoluteFill
      style={{
        transform: 'translateX(' + cfg.pan * (t - 0.5) + '%) scale(' + scale + ')',
        transformOrigin: cfg.mode === 'phone' ? position : '32% 44%',
        filter: 'blur(' + cfg.blur + 'px) brightness(' + cfg.brightness + ')',
      }}
    >
      {!cfg.clips.length ? (
        <Surface source={cfg.background} position={position} />
      ) : (
        cfg.clips.map(({ src, seconds, trim }, i) => {
          const start = from;
          from += Math.max(1, Math.round(seconds * cfg.fps));
          return (
            <Sequence
              key={i}
              name={'背景 ' + (i + 1)}
              from={start}
              durationInFrames={
                i === cfg.clips.length - 1 ? Math.max(1, durationInFrames - start) : from - start
              }
            >
              <Surface source={src} position={position} trim={Math.round((trim || 0) * cfg.fps)} />
            </Sequence>
          );
        })
      )}
    </AbsoluteFill>
  );
}

function Stack({ story }: { story: Story }) {
  const frame = useCurrentFrame();
  const { rows, enter, exit, cfg } = story;
  const leave = ramp(
    frame,
    exit,
    exit + Math.round((0.46 * cfg.fps) / cfg.motion),
    Easing.bezier(0.63, 0, 0.83, 0.46),
  );
  const last = rows.findLastIndex((row) => row.start <= frame);
  if (last < 0 || leave === 1) return null;
  const shift = (i: number) => story.stops[i];
  const active = rows[last];
  const scroll = ramp(frame - active.start, 0, enter, Easing.bezier(0.27, 0.69, 0.25, 1));
  const tall = cfg.width < cfg.height;
  const offset =
    interpolate(scroll, [0, 1], [shift(Math.max(0, last - 1)), shift(last)]) - leave * (tall ? 1900 : 1120);
  // Compensate for the raised left edge of the perspective plane. Move the
  // departing card and its connector together until both clear the top edge.
  const positioned = (i: number) => {
    const row = rows[i];
    if (tall || cfg.mode !== 'phone' || last - i < 4) return row;
    return { ...row, y: row.y - 224 * (last - i === 4 ? scroll : 1) };
  };
  const visible = rows
    .slice(0, last + 1)
    .map((row, i) => ({ row: positioned(i), i, age: (frame - row.start) / enter }))
    .filter(({ row }) => row.y + offset + row.extent / 2 > (tall ? -900 : -100) || row === active);
  return (
    <AbsoluteFill style={{ translate: '0 ' + offset + 'px' }}>
      {visible.map(({ row, i, age }) =>
        i > 0 ? <Link key={i} a={positioned(i - 1)} b={row} p={ramp(age, 0, 0.49)} /> : null,
      )}
      {visible.map(({ row, i, age }) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: row.y - (cfg.mode === 'overlay' && last - i >= 4 ? 32 * scroll : 0),
            left: 0,
          }}
        >
          {!row.mine && age >= 0.1 && <Avatar row={row} progress={ramp(age, 0.1, 0.55)} />}
          {age >= 0.2 && (
            <Balloon row={row} open={ramp(age, 0.2, 0.64)} ink={age >= 0.6} accent={age >= 0.82} />
          )}
        </div>
      ))}
    </AbsoluteFill>
  );
}

function Foley({ story }: { story: Story }) {
  const { fps } = useVideoConfig();
  const { rows, cfg, exit, enter } = story;
  if (!cfg.volume) return null;
  const cues = [
    { start: Math.max(0, rows[0].start - Math.round(0.14 * fps)), src: cfg.open, volume: 1, name: '入场' },
    ...rows
      .filter((row) => !row.page)
      .map((row) => ({
        start: row.start + Math.round(enter * 0.2),
        src: row.actor.sound ?? (row.mine ? cfg.send : cfg.receive),
        volume: row.actor.volume ?? 1,
        name: row.sender,
      })),
    { start: exit, src: cfg.close, volume: 1, name: '退场' },
  ];
  return (
    <>
      {cues.map(
        ({ start, src, name, volume }, i) =>
          src && (
            <Sequence name={name} key={i} from={start} durationInFrames={Math.ceil(fps * 0.48)} layout="none">
              <Audio src={staticFile(src)} volume={cfg.volume * volume} />
            </Sequence>
          ),
      )}
    </>
  );
}

function Shot({ story }: { story: Story }) {
  const c = story.cfg;
  const phone = c.mode === 'phone';
  const fit = Math.min(c.height / 1080, c.width / (phone ? 1280 : 1020)) * c.scale;
  const centerX = phone ? 960 : Math.min(1430, Math.max(960, 1920 - c.width / fit / 2));
  const drop = phone ? Math.max(0, c.height / fit - 1300) * 0.31 : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Sequence name="环境">
        <Plate cfg={c} />
      </Sequence>
      <div
        style={{
          position: 'absolute',
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          left: c.width * (0.5 + c.x / 100) - centerX * fit,
          top: c.height * (0.5 + c.y / 100) - (540 - drop) * fit,
          scale: fit,
        }}
      >
        {phone ? (
          <Sequence name="手持手机">
            <Phone story={story}>
              <Stack story={story} />
            </Phone>
          </Sequence>
        ) : (
          <Sequence name="对话">
            <Stack story={story} />
          </Sequence>
        )}
      </div>
      <Foley story={story} />
      {c.music && c.musicVolume > 0 && <Audio src={staticFile(c.music)} loop volume={c.musicVolume} />}
    </AbsoluteFill>
  );
}

export function Chat(props: Project) {
  const { parts } = useMemo(() => sequencePlan(props), [props.messages, props.settings, props.shots]);
  return (
    <AbsoluteFill>
      {parts.map(({ story, start }, i) => (
        <Sequence name={'镜头 ' + (i + 1)} key={i} from={start} durationInFrames={story.duration}>
          <Shot story={story} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
