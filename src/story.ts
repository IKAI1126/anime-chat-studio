import preset from '../data/preset.json';
import phone from '../data/phone.json';

export type Message = { sender: string; text: string; hold?: number; avatar?: string };
export type Actor = {
  avatar?: string;
  sound?: string;
  scale?: number;
  cropX?: number;
  cropY?: number;
  zoom?: number;
  volume?: number;
};
export type Clip = { src: string; seconds: number; trim?: number };
export const tuning = {
  width: 1920,
  height: 1080,
  hand: 'neutral',
  font: '',
  fontSize: 46,
  avatarSize: 1,
  x: 0,
  y: 0,
  scale: 1,
  contrast: 'classic',
  intro: 0.62,
  pan: 0,
  bgX: 50,
  bgY: 50,
  zoom: 1,
  blur: 0,
  brightness: 1,
  music: '',
  musicVolume: 0.25,
  open: 'open.wav',
  close: 'close.wav',
  send: 'send.wav',
  receive: 'ming.wav',
  clips: [] as Clip[],
  extraAvatars: [] as string[],
};
export type Settings = Omit<typeof preset, 'actors'> &
  typeof tuning & {
    actors: Record<string, Actor>;
    mode: 'overlay' | 'phone';
    screen: string;
  };
export type Scene = { messages: Message[]; settings?: Partial<Settings> };
export type Project = Scene & { shots?: Scene[]; title?: string };
export const defaults: Settings = { ...tuning, ...preset, mode: 'overlay', screen: phone.screen };
export const phoneSettings: Partial<Settings> = { ...phone, mode: 'phone', blur: 3, brightness: 0.86 };
export function settingsFor(input: Scene): Settings {
  return { ...defaults, ...(input.settings?.mode === 'phone' ? phoneSettings : {}), ...input.settings };
}
export function scenes(project: Project): Scene[] {
  const { width, height, fps } = settingsFor(project);
  return [
    { messages: project.messages, settings: project.settings },
    ...(project.shots ?? []).map((s) => ({
      messages: s.messages,
      settings: { ...s.settings, width, height, fps },
    })),
  ];
}

export function parseChat(raw: string): Message[] {
  const messages: Message[] = [];
  let pending = 0;
  for (const line of raw.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const match = line.match(/^([^：:\n]+?)[：:](.*)$/u);
    const prev = messages.at(-1);
    if (match && match[1].trim()) {
      messages.push({ sender: match[1].trim(), text: match[2] });
      pending = 0;
    } else if (!line.trim()) {
      pending++;
    } else if (prev) {
      prev.text += '\n'.repeat(1 + pending) + line;
      pending = 0;
    } else throw Error('首行需要以 人名：消息 开头');
  }
  return messages;
}

export const family = '"Noto Sans SC","Microsoft YaHei","Yu Gothic","Segoe UI Emoji",sans-serif';
export const size = 46,
  leading = 59;
const splitter = new Intl.Segmenter('zh', { granularity: 'grapheme' });
const words = new Intl.Segmenter('zh', { granularity: 'word' });
export const glyphs = (value: string) => Array.from(splitter.segment(value), (s) => s.segment);
type Measure = (text: string) => number;

export function wrap(text: string, measure: Measure, limit = 484) {
  const result: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    const chars = glyphs(paragraph);
    const breaks = new Set<number>();
    let boundary = 0;
    for (const token of words.segment(paragraph)) {
      boundary += glyphs(token.segment).length;
      breaks.add(boundary);
    }
    if (!chars.length) result.push('');
    for (let start = 0; start < chars.length; ) {
      let end = start + 1;
      while (end < chars.length && measure(chars.slice(start, end + 1).join('')) <= limit) end++;
      // Avoid orphan punctuation and distribute short closing lines across two rows.
      if (end < chars.length) {
        if (chars.length - end <= 3 && end - start >= 7) end = Math.ceil((start + chars.length) / 2);
        let before = end;
        while (before > start && !breaks.has(before)) before--;
        if (before - start >= 3) end = before;
        if (end - start > 4 && /^[很更最太挺]$/.test(chars[end - 1]) && breaks.has(end - 1)) end--;
        while (
          end > start + 1 &&
          (/[，。、？！,.!?：；”’）]/u.test(chars[end]) || /[（“‘]/u.test(chars[end - 1]))
        )
          end--;
      }
      result.push(chars.slice(start, end).join(''));
      start = end;
    }
  }
  return result;
}

export function plan(input: Project, measure: Measure) {
  const handset = input.settings?.mode === 'phone';
  const cfg = settingsFor(input);
  if (
    ![cfg.width, cfg.height].every((n) => Number.isInteger(n) && n >= 240 && n <= 7680 && n % 2 === 0) ||
    cfg.width * cfg.height > 16777216
  )
    throw Error('分辨率需为 240 至 7680 的偶数，最多 1677 万像素');
  if (!(cfg.fontSize >= 28 && cfg.fontSize <= 72 && cfg.intro >= 0 && cfg.intro <= 60))
    throw Error('请检查字号或入场时长');
  if (
    !Array.isArray(cfg.clips) ||
    cfg.clips.some(
      (clip) =>
        typeof clip.src !== 'string' ||
        !(clip.seconds > 0 && clip.seconds <= 3600) ||
        !((clip.trim ?? 0) >= 0),
    ) ||
    !Array.isArray(cfg.extraAvatars) ||
    cfg.extraAvatars.some((v) => typeof v !== 'string')
  )
    throw Error('素材列表无效');
  if (
    !['phone', 'overlay'].includes(cfg.mode) ||
    ![
      cfg.screen,
      cfg.background,
      cfg.music,
      cfg.hero,
      cfg.font,
      cfg.open,
      cfg.close,
      cfg.send,
      cfg.receive,
    ].every((v) => typeof v === 'string') ||
    !cfg.actors ||
    typeof cfg.actors !== 'object' ||
    Object.values(cfg.actors).some(
      (a) =>
        !a ||
        typeof a !== 'object' ||
        typeof (a.avatar ?? '') !== 'string' ||
        typeof (a.sound ?? '') !== 'string',
    )
  )
    throw Error('背景、声音或人物设置无效');
  if (
    ![
      cfg.x,
      cfg.y,
      cfg.scale,
      cfg.blur,
      cfg.zoom,
      cfg.pan,
      cfg.bgX,
      cfg.bgY,
      cfg.avatarSize,
      cfg.brightness,
      cfg.musicVolume,
    ].every(Number.isFinite) ||
    cfg.scale <= 0 ||
    cfg.scale > 5 ||
    cfg.musicVolume < 0 ||
    cfg.musicVolume > 1
  )
    throw Error('画面或音量参数无效');
  const lineHeight = Math.round((cfg.fontSize * 59) / 46);
  if (!Array.isArray(input.messages) || !input.messages.length) throw Error('聊天记录为空');
  if (
    ![24, 30, 60].includes(cfg.fps) ||
    !(cfg.cps > 0 && cfg.cps <= 30) ||
    !(cfg.motion >= 0.5 && cfg.motion <= 2) ||
    !(cfg.pause >= 0 && cfg.pause < 60) ||
    !(cfg.volume >= 0 && cfg.volume <= 1) ||
    !(cfg.pushIn >= 0 && cfg.pushIn <= 0.5)
  )
    throw Error('请检查帧率、阅读速度、停顿、动画速度、背景推近和音量');
  const f = (sec: number) => Math.round(sec * cfg.fps);
  const enter = f(0.34 / cfg.motion);
  let cursor = f(cfg.intro),
    y = 0,
    previous = 0;
  const rows = input.messages.flatMap(({ sender, text, hold: custom, avatar }, index) => {
    if (
      typeof sender !== 'string' ||
      typeof text !== 'string' ||
      !sender.trim() ||
      !text.trim() ||
      typeof (avatar ?? '') !== 'string'
    )
      throw Error('第 ' + (index + 1) + ' 条缺少发送者或内容');
    const mine = sender === cfg.hero;
    const base = Object.hasOwn(cfg.actors, sender) ? cfg.actors[sender] : {};
    const actor = { ...base, avatar: avatar || base.avatar, scale: (base.scale ?? 1) * cfg.avatarSize };
    const lines = wrap(text, measure);
    // Large messages are paged at line boundaries. Only the first page has a chime.
    return Array.from({ length: Math.ceil(lines.length / 6) }, (_, page) => {
      const part = lines.slice(page * 6, page * 6 + 6);
      const width = Math.max(195, Math.ceil(Math.max(...part.map(measure))) + 112);
      const height = part.length * lineHeight + 54;
      const extent = Math.max(height, mine ? 120 : Math.max(150, 150 * actor.scale));
      if (previous) y += (previous + extent) / 2 + 57;
      previous = extent;
      const variation = [46, 5, 65, 24, 0, 67, 19, 32][index % 8];
      // The holding thumb covers the far right of the display. Leave a fixed
      // gutter there even when the previous reply moves up past the thumb.
      const x = handset
        ? mine
          ? 808 - width - variation * 0.35
          : Math.min(247 + variation * 0.6, 844 - width)
        : mine
          ? 1814 - width - variation * 0.5
          : 1165 + variation;
      const count = glyphs(part.join('')).length;
      const start = cursor;
      const hold =
        custom !== undefined && !page
          ? Math.max(1, f(custom))
          : Math.ceil(cfg.fps * (Math.max(1.03, count / cfg.cps) + Number(cfg.pause)));
      if (!Number.isFinite(hold) || hold > cfg.fps * 3600) throw Error('停留时长超出范围');
      cursor += enter + hold;
      return {
        sender,
        mine,
        actor,
        lines: part,
        width,
        height,
        x,
        y,
        extent,
        start,
        hold,
        page,
        index,
        font: cfg.font || family,
        fontSize: cfg.fontSize,
        lineHeight,
        contrast: cfg.contrast,
        angle: handset
          ? [-1.2, 0.6, -1.5, -2, 0.4, -1.6, -1, 0.5][index % 8]
          : [-5, -3.8, -4.6, -6, -4, -5.6, -4.8, -3.7][index % 8],
        symbol: page * 6 + 6 >= lines.length ? text.trim().match(/[?？!！]$/u)?.[0] : undefined,
      };
    });
  });
  // Stop between complete messages. Reserve room for both the ear tips and punctuation.
  const stops = rows.map((row, i) => {
    const bottom = 910 - row.extent / 2;
    const ideal = Math.min(413 + row.y * 0.65, bottom);
    if (i < 3 && rows[0].extent / 2 + row.y + 35 <= ideal) return ideal - row.y;
    let first = Math.max(0, i - 3);
    while (first < i && row.y - rows[first].y + rows[first].extent / 2 + 44 > bottom) first++;
    return Math.min(ideal - row.y, rows[first].extent / 2 + 55 - rows[first].y);
  });
  const exit = cursor + f(0.53);
  return { cfg, rows, stops, enter, exit, duration: exit + f(0.46 / cfg.motion) + f(0.48) };
}
export type Story = ReturnType<typeof plan>;
export type Row = Story['rows'][number];

export function inBrowser(project: Project) {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const cfg = settingsFor(project);
  ctx.font = '700 ' + cfg.fontSize + 'px ' + (cfg.font || family);
  return plan(project, (t) => ctx.measureText(t).width);
}

export function sequencePlan(project: Project) {
  if (typeof (project.title ?? '') !== 'string') throw Error('项目名称无效');
  let duration = 0;
  const parts = scenes(project).map((s) => {
    const story = inBrowser(s);
    const start = duration;
    duration += story.duration;
    return { story, start };
  });
  return { parts, duration, cfg: parts[0].story.cfg };
}
