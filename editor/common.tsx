import React from 'react';
import { Portrait } from '../src/Artwork';
import { ids } from '../src/Masks';
import { Project, Scene, Settings, sequencePlan } from '../src/story';
import sample from '../data/chat.json';

export const startProject: Project = {
  title: '晚上七点见',
  messages: sample.messages,
  settings: { mode: 'phone' },
};
export const fresh = (): Project => ({
  title: '未命名项目',
  messages: [{ sender: '小明', text: '你好！' }],
  settings: { mode: 'phone' },
});
export type Media = { file: string; name: string; kind: string };
export type RecordInfo = { id: string; title: string; date: number };
export type Plan = ReturnType<typeof sequencePlan>;
export type Update = (data: Partial<Scene>, global?: boolean) => void;
export type PanelProps = {
  scene: Scene;
  c: Settings;
  update: Update;
  media: Media[];
  upload: (type: string, done: (s: string) => void) => void;
  toast: (s: string) => void;
};
export const visual = '.png,.jpg,.jpeg,.webp,.mp4,.webm,.mov,.m4v',
  sound = '.mp3,.m4a,.wav,.ogg';
export const pad = (v: number) => String(v).padStart(2, '0');
export function stamp(f: number, fps: number, frames = false) {
  return (
    pad(Math.floor(f / fps / 60)) + ':' + pad(Math.floor(f / fps) % 60) + (frames ? ':' + pad(f % fps) : '')
  );
}
export async function api<T = any>(route: string, body?: any): Promise<T> {
  const r = await fetch(
    '/api/' + route,
    body === undefined ? {} : { method: 'POST', body: body instanceof File ? body : JSON.stringify(body) },
  );
  const result = await r.json();
  if (!r.ok) throw Error(result.error || '请求失败');
  return result;
}
export function choose(accept: string, done: (file: File) => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = () => {
    if (input.files?.length) done(input.files[0]);
  };
  input.click();
}
export function download(name: string, obj: any) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
  a.download = name + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const avatarKnown = (s: string) => ids.includes(s.split(':')[0]);
export function Face({ id = '', name = '', size = 36 }: { id?: string; name?: string; size?: number }) {
  return (
    <span className="face" style={{ width: size, height: size }}>
      {id && !avatarKnown(id) ? (
        <img src={'/' + id} />
      ) : (
        <svg viewBox="-4 -15 188 165">
          <Portrait id={id} label={name} />
        </svg>
      )}
    </span>
  );
}
export function Btn({
  title,
  children,
  onClick,
  active,
  disabled,
}: {
  title: string;
  children: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      title={title}
      aria-label={title}
      className={'icon ' + (active ? 'on' : '')}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
export function Seg({
  values,
  value,
  onChange,
}: {
  values: Record<string, React.ReactNode>;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="seg">
      {Object.entries(values).map(([key, label]) => (
        <button key={key} className={value === key ? 'active' : ''} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  change,
  unit = '',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  change: (n: number) => void;
  unit?: string;
}) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        step={step}
        style={{
          background:
            'linear-gradient(to right,var(--main) ' + ((value - min) / (max - min)) * 100 + '%,#414148 0%)',
        }}
        onChange={(e) => change(+e.target.value)}
      />
      <output>
        {+value.toFixed(3)}
        {unit}
      </output>
    </label>
  );
}
export function Tabs({
  options,
  active,
  set,
}: {
  options: Record<string, React.ReactNode>;
  active: string;
  set: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {Object.entries(options).map(([id, label]) => (
        <button key={id} className={active === id ? 'active' : ''} onClick={() => set(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
export function timeOf(plan: Plan, shot: number, i: number) {
  const { story, start } = plan.parts[shot];
  return start + (story.rows.find((r) => r.index === i)?.start ?? 0);
}
export const bgLabel = (src: string, media: Media[]) =>
  media.find((m) => m.file === src)?.name ??
  ({ 'table.png': '咖啡桌', 'cafe.png': '咖啡店', paper: '印刷网点', '': '透明' }[src] || src);
