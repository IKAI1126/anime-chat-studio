// Each silhouette has its own cut-outs. Keep the same 180 x 138 artboard as the original duo.
export const names = {
  fox: '闪电狐',
  rabbit: '墨镜兔',
  cat: '夜猫',
  owl: '夜枭',
  panda: '熊猫',
  bat: '蝙蝠',
  wolf: '灰狼',
  tiger: '虎',
  crow: '乌鸦',
  shark: '鲨鱼',
  dog: '猎犬',
  bear: '黑熊',
  frog: '青蛙',
  skull: '骷髅',
  ghost: '幽灵',
  robot: '机器人',
};
export const ids = Object.keys(names);
const heads: Record<string, [string, string, string?]> = {
  cat: [
    'M26 15L69 38Q91 32 114 38L152 8 150 79Q145 110 89 127Q34 111 27 79Z',
    'M36 33L57 45 39 53ZM141 27L124 45 141 51ZM36 96L69 86 91 99 113 86 144 94 90 118Z',
    'M5 70L58 85 12 80ZM18 100L61 92 26 106ZM168 65L126 82 170 72ZM164 90L122 89 155 101Z',
  ],
  owl: [
    'M18 12L90 37 161 9 149 48Q170 110 90 132Q12 110 31 49Z',
    'M29 37L89 58 150 34Q151 108 97 91L90 114 81 91Q25 106 29 37Z',
    'M46 102L74 109 86 126ZM135 102L105 108 94 126Z',
  ],
  panda: [
    'M54 17Q20 -3 14 32Q11 50 30 60Q1 116 88 127Q174 117 150 54Q176 16 145 11Q128 6 117 20Z',
    'M29 82Q50 44 72 61Q83 77 58 96Q38 103 29 82ZM110 60Q134 45 148 81Q132 114 106 83Z',
  ],
  bat: [
    'M7 12L55 44 61 15 91 43 125 11 126 43 175 17 159 83Q127 69 114 110L90 128 74 111Q48 73 20 91Z',
    'M20 30L50 54 28 69ZM164 35L133 55 151 68ZM64 90L84 100 77 114ZM119 90L101 100 110 113Z',
  ],
  wolf: [
    'M17 1L72 34 111 29 154 5 146 61 170 78 143 82 157 94 116 106 85 134 46 99 13 90 34 75 7 69 35 56Z',
    'M30 25L61 46 41 50ZM141 24L120 43 136 49ZM29 80L67 84 90 56 109 86 144 77 88 125Z',
  ],
  tiger: [
    'M18 20L53 11 68 29 113 26 136 8 164 22 151 52 160 81 127 114 89 130 50 114 19 80 29 53Z',
    'M40 38L74 45 61 23 83 42 90 22 98 41 116 26 110 45 143 33 123 50 148 53 117 62 90 51 65 62 31 53 61 48ZM29 91L67 85 91 97 112 82 150 88 90 121Z',
    'M14 69L54 86 19 80ZM165 63L126 84 161 75Z',
  ],
  crow: [
    'M10 49L41 40 13 23 65 31 45 6 102 26Q142 32 144 72L175 98 141 94 73 128 78 108 27 116 52 92 12 84 33 67Z',
    'M43 44L77 54 54 56ZM130 71L159 91 114 85 86 111 105 76ZM54 99L80 87 73 97Z',
  ],
  shark: [
    'M17 85Q34 49 64 40L56 2 105 36Q137 43 167 78L152 94 128 114 67 115 27 98Z',
    'M33 84L90 91 148 80 133 110 61 111Z',
    'M41 49L19 27 27 65ZM141 56L166 33 159 70ZM51 90L61 104 71 90 83 106 93 92 103 105 116 90 124 100 134 85Z',
  ],
  dog: [
    'M9 84L25 19 56 18 88 29 129 9 149 18 175 75 144 88 132 77 120 115 91 128 53 114 44 77 28 96Z',
    'M29 77L42 29 45 52ZM134 27L151 70 136 58ZM84 38L95 39 102 80 121 96 112 114 69 116 57 96 76 80Z',
  ],
  bear: [
    'M34 48C-11 17 42 -12 61 27Q93 16 119 27C143 -10 187 25 148 47Q183 127 91 129Q-1 127 34 48Z',
    'M38 37Q22 19 46 24ZM131 31Q154 14 140 42ZM56 108Q56 76 91 81Q126 80 126 108Q92 131 56 108Z',
  ],
  frog: [
    'M21 76Q18 19 57 22L89 39 119 21Q163 16 158 72Q177 96 152 111Q94 138 30 112Q4 94 21 76Z',
    'M28 64Q32 17 72 44L79 70ZM101 70L111 41Q147 20 150 64ZM23 82Q84 111 156 79Q101 143 23 82Z',
  ],
  skull: [
    'M29 68Q12 8 93 8Q169 9 151 72L141 94 121 97 114 126 64 128 58 96 36 95Z',
    'M40 55L79 66Q65 102 40 75ZM102 65L140 52Q141 93 114 86ZM90 78L100 96 82 95ZM75 107H81V126H75ZM96 107H102V126H96Z',
  ],
  ghost: [
    'M13 126L33 47Q43 6 92 10Q144 9 149 65L171 119 135 103 120 132 87 112 61 132 48 102Z',
    'M42 78Q34 25 78 44L79 75ZM105 74L102 46Q142 28 137 74ZM78 94Q94 74 103 102L90 112Z',
  ],
  robot: [
    'M16 54L29 53 29 30 82 27 84 4 99 3 95 27 152 24 152 49 168 51 166 95 150 93 137 115 49 125 26 101 14 101Z',
    'M36 46L144 41 137 89 43 93ZM64 104H75V115H64ZM84 104H95V114H84ZM104 102H115V112H104Z',
  ],
};
export function Mask({ id }: { id: string }) {
  const [kind, expression, tone, symbol] = id.split(':');
  const mood =
    expression ??
    (kind === 'bear' || kind === 'frog'
      ? 'happy'
      : kind === 'owl' || kind === 'ghost'
        ? 'surprise'
        : kind === 'panda'
          ? 'sleep'
          : 'sharp');
  const mark =
    symbol ??
    (['cat', 'bat', 'frog'].includes(kind)
      ? 'star'
      : ['wolf', 'crow', 'shark', 'tiger'].includes(kind)
        ? 'slash'
        : 'none');
  const paths = heads[kind];
  if (!paths) return null;
  const accent = tone
    ? '#' + tone
    : ['bat', 'wolf', 'cat', 'shark', 'tiger'].includes(kind)
      ? '#fe4955'
      : '#f2b03f';
  const inverse = ['owl', 'panda', 'ghost', 'frog', 'robot', 'skull'].includes(kind);
  const eye = inverse ? '#070609' : '#fffefa';
  return (
    <g transform="rotate(-6 90 68)" fill="#070609">
      <path d={paths[0]} stroke="#050407" strokeWidth="6" />
      <path d={paths[1]} fill="#fffefa" />
      {paths[2] && <path d={paths[2]} />}
      {[false, true].map((i) => (
        <g key={String(i)} transform={i ? 'translate(180 0) scale(-1 1)' : undefined} fill={eye}>
          {mood === 'happy' ? (
            <path d="M42 73Q57 39 78 72L59 64Z" />
          ) : mood === 'sleep' ? (
            <path d="M39 62L77 70 51 73Z" />
          ) : mood === 'surprise' ? (
            <circle cx="59" cy="68" r="9" />
          ) : (
            <path d="M39 54L80 69 56 74Z" />
          )}
          {mood === 'sharp' && <path fill={accent} d="M54 63L65 68 60 78Z" />}
        </g>
      ))}
      {kind === 'panda' && <path fill="#fffefa" d="M61 108Q63 86 91 88Q117 87 121 106Q95 128 61 108Z" />}
      {['cat', 'wolf', 'dog', 'bear', 'tiger', 'panda'].includes(kind) && (
        <path d="M78 91H102L91 101 108 107 90 105 75 110 87 101Z" />
      )}
      {mark === 'bolt' ? (
        <path fill={accent} d="M96 14L77 40 89 38 81 59 106 28 94 31Z" />
      ) : mark === 'star' ? (
        <path fill={accent} d="M94 13L98 29 116 29 100 39 104 52 90 42 74 51 81 37 69 27 85 28Z" />
      ) : mark === 'slash' ? (
        <path fill={accent} d="M117 18L88 55 101 26ZM104 53L128 22 119 40Z" />
      ) : null}
    </g>
  );
}
export function generateAvatar(prompt: string) {
  const kind =
    ids.find((k) => prompt.includes(k) || prompt.includes(names[k as keyof typeof names])) ||
    Object.entries({
      猫头鹰: 'owl',
      鹰: 'owl',
      狐: 'fox',
      兔: 'rabbit',
      狼: 'wolf',
      猫: 'cat',
      犬: 'dog',
      狗: 'dog',
      熊: 'bear',
      蛙: 'frog',
      鲨: 'shark',
      鬼: 'ghost',
      鸦: 'crow',
    }).find(([k]) => prompt.includes(k))?.[1] ||
    'cat';
  const tone =
    Object.entries({
      红: 'ef3447',
      蓝: '41aaff',
      紫: 'ab80ff',
      绿: '47e0a4',
      粉: 'ff80bf',
      白: 'ffffff',
      橙: 'fa8421',
    }).find(([s]) => prompt.includes(s))?.[1] || 'f2b03f';
  return [
    kind,
    /开心|笑/.test(prompt)
      ? 'happy'
      : /困|闭眼/.test(prompt)
        ? 'sleep'
        : /惊/.test(prompt)
          ? 'surprise'
          : 'sharp',
    tone,
    /星/.test(prompt) ? 'star' : /斜|疤/.test(prompt) ? 'slash' : /无纹/.test(prompt) ? 'none' : 'bolt',
  ].join(':');
}
