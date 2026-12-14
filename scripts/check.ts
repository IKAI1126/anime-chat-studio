import assert from 'node:assert/strict';
import { glyphs, parseChat, plan, wrap, scenes } from '../src/story';
import { generateAvatar, ids } from '../src/Masks';
import chat from '../data/chat.json';
import { pose } from '../src/pose';

const width = (s: string) => glyphs(s).length * 46;
const sample = plan(chat, width);
assert.deepEqual(
  sample.rows.map((r) => r.start),
  [19, 74, 129, 209, 255, 315, 361, 416],
);
assert.equal(sample.duration, 515);
assert.equal(sample.rows.filter((r) => r.mine).length, 2);
assert.deepEqual(sample.rows[2].lines, ['发现了一个', '很有意思的地方。']);
assert.deepEqual(parseChat('甲：日文：あのね\r\n第二行\r\n\r\n甲:See you at 7:30!\n我：🧑‍🎨'), [
  { sender: '甲', text: '日文：あのね\n第二行' },
  { sender: '甲', text: 'See you at 7:30!' },
  { sender: '我', text: '🧑‍🎨' },
]);
assert.equal(glyphs('🧑‍🎨').length, 1);
const text = '👨‍👩‍👧‍👦今天连着发言，hello world! 早く会いたい。'.repeat(14);
const lines = wrap(text, width);
assert.equal(lines.join(''), text);
assert(lines.every((l) => width(l) <= 484));
for (const fps of [24, 30, 60]) {
  const story = plan(
    {
      messages: [...chat.messages, { sender: '甲', text }, { sender: '甲', text: '\n第一行\n\n后面' }],
      settings: { fps },
    },
    width,
  );
  story.rows.forEach((r, i) => {
    const y = story.stops[i] + r.y;
    assert(y - r.extent / 2 > 0 && y + r.extent / 2 < 1080);
    assert(r.hold >= (glyphs(r.lines.join('')).length * fps) / story.cfg.cps);
    if (i > 0) assert(r.start > story.rows[i - 1].start);
  });
  assert.equal(
    story.rows
      .filter((r) => r.index === 8)
      .flatMap((r) => r.lines)
      .join(''),
    text,
  );
}
assert.throws(() => plan({ messages: [] }, width));
assert.throws(() => parseChat('无发送人'));
assert.equal(sample.cfg.mode, 'overlay');
assert.equal(sample.cfg.background, 'cafe.png');
const mobile = plan({ ...chat, settings: { mode: 'phone' } }, width);
assert.equal(mobile.cfg.background, 'table.png');
assert.equal(mobile.duration, sample.duration);
assert.deepEqual(
  mobile.rows.map((r) => r.start),
  sample.rows.map((r) => r.start),
);
assert.equal(
  plan({ ...chat, settings: { mode: 'phone', background: '', screen: 'sky.mp4' } }, width).cfg.background,
  '',
);
for (const fps of [24, 30, 60]) {
  const story = plan({ ...chat, settings: { mode: 'phone', fps } }, width);
  for (let f = 0; f < story.exit; f++) {
    const camera = pose(f, story);
    assert.equal(camera.matrix, pose(f, story).matrix);
    const latest = story.rows.findLastIndex((r) => r.start <= f);
    if (latest < 0 || f < story.rows[latest].start + story.enter) continue;
    for (const r of story.rows.slice(Math.max(0, latest - 3), latest + 1)) {
      // All four cards including the raised punctuation must fit the camera.
      const top = 562 + r.y + story.stops[latest] - r.height / 2;
      const left = r.x - (r.mine ? 8 : 198);
      const right = r.x + r.width + (r.mine ? 54 : 10);
      assert(left > 0 && right < 866);
      for (const x of [left, right]) {
        for (const y of [top - (r.symbol ? 67 : 36), top + r.height + 36]) {
          const [px, py] = camera.project(x, y);
          assert(px > 0 && px < 1920 && py > 0 && py < 1080, 'Projected card clipped at ' + f);
        }
      }
    }
  }
}
console.log('通过：手持与叠加时间一致、背景隔离、横屏透视安全区、帧确定性');
console.log('通过：样片时序、中文分词、连续发言、多语言、表情、长段分页、24/30/60 fps');
assert.equal(ids.length, 16);
assert.equal(new Set(ids).size, 16);
assert.equal(generateAvatar('红色开心星星猫'), 'cat:happy:ef3447:star');
assert.equal(generateAvatar('蓝色星星，开心的熊猫'), 'panda:happy:41aaff:star');
const project = scenes({
  ...chat,
  settings: { width: 1080, height: 1920, fps: 60, mode: 'phone' },
  shots: [
    {
      messages: [{ sender: '小明', text: '夏天', hold: 3.5, avatar: 'panda' }],
      settings: { mode: 'overlay', fps: 24 },
    },
  ],
});
const second = plan(project[1], width);
assert.equal(second.cfg.fps, 60);
assert.equal(second.cfg.height, 1920);
assert.equal(second.cfg.background, 'cafe.png');
assert.equal(second.rows[0].hold, 210);
assert.equal(second.rows[0].actor.avatar, 'panda');
assert.throws(() => plan({ ...chat, settings: { width: 1919 } }, width));
assert.throws(() => plan({ ...chat, settings: { clips: [{ src: 'x', seconds: -1 }] } }, width));
console.log('通过：定制头像、镜头参数隔离、全局帧率、手动停留、素材和尺寸校验');
