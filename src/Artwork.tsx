import { Img, staticFile } from 'remotion';
import { family, glyphs, Row } from './story';
import { ids, Mask } from './Masks';

const black = '#050407',
  white = '#fffefa';
const fox = (accent = '#e9ad3e') => (
  <g transform="rotate(-9 96 68)">
    <path
      fill={black}
      d="M21 5 78 32Q98 27 118 33L173 1 158 65 171 78 149 80 157 91 125 99 91 127 65 103 32 87 47 81 24 71 39 60Z"
    />
    <path
      fill={white}
      d="M34 21 67 40 47 50ZM160 19 148 52 131 40ZM42 66 75 76 91 100 108 77 153 64 124 94 92 118 66 94Z"
    />
    <path fill={black} d="M54 72 81 84 72 87ZM137 72 113 87 104 84ZM82 101 101 101 91 110Z" />
    <path fill={white} d="M69 53 83 61 81 65ZM113 54 102 66 99 62Z" />
    <path fill={accent} d="M98 28 83 48 94 46 87 65 106 39 95 42Z" />
  </g>
);
const rabbit = (accent = '#cd2221') => (
  <g transform="rotate(8 90 70)">
    <path
      fill={white}
      stroke={black}
      strokeWidth="8"
      d="M57 52C22 -15 53 -34 81 42L99 42C111 -17 141 -21 135 14L121 53C169 88 132 124 91 123C38 122 18 79 57 52Z"
    />
    <path d="M53 10 65 42 71 41ZM118 12 106 41 112 42Z" />
    <path d="M30 61H153L148 74H142Q140 101 113 94L97 77H87L74 94Q41 102 40 74H33Z" />
    <path fill={white} d="M57 69H65L53 83H46ZM68 69H72L61 83H57ZM119 69H127L113 84H105Z" />
    <path stroke={black} strokeWidth="4" fill="none" d="M76 98Q84 107 91 96Q98 106 106 97" />
    <path d="M84 91H98L91 99Z" />
    <path fill={accent} d="M43 94H60L56 100H39ZM122 94H139L135 100H118Z" />
  </g>
);

export function Portrait({ id = '', label = '我' }: { id?: string; label?: string }) {
  const [kind, , tone] = id.split(':');
  const accent = tone ? '#' + tone : undefined;
  return kind === 'fox' ? (
    fox(accent)
  ) : kind === 'rabbit' ? (
    rabbit(accent)
  ) : ids.includes(kind) ? (
    <Mask id={id} />
  ) : (
    <text
      textAnchor="middle"
      x="91"
      y="100"
      fill={white}
      stroke={black}
      strokeWidth="9"
      paintOrder="stroke"
      fontSize="85"
      fontWeight={900}
      fontFamily={family}
    >
      {glyphs(label)[0]}
    </text>
  );
}

export function Avatar({ row, progress }: { row: Row; progress: number }) {
  const { avatar, scale, cropX = 50, cropY = 50, zoom = 1 } = row.actor;
  const custom = avatar && !ids.includes(avatar.split(':')[0]);
  return (
    <div
      style={{
        position: 'absolute',
        left: row.x - 185 - 45 * (1 - progress),
        top: -72,
        width: 180,
        height: 138,
        scale: Math.min(1.2, scale),
        rotate: -4 - 17 * (1 - progress) + 'deg',
        transformOrigin: '85% 58%',
      }}
    >
      <svg width={180} height={138} viewBox="0 0 180 138" style={{ overflow: 'visible' }}>
        <path fill={black} d="M-11 4 169 16 184 110 34 145Z" />
        <path fill={white} d="M6 16 157 23 170 101 42 131Z" />
        <path fill={avatar === 'fox' ? '#adadaf' : '#77787f'} d="M15 21 152 30 162 97 46 123Z" />
        {!custom && <Portrait id={avatar} label={row.sender} />}
      </svg>
      {custom && (
        <div
          style={{
            position: 'absolute',
            left: 19,
            top: -10,
            width: 143,
            height: 130,
            overflow: 'hidden',
            clipPath: 'polygon(0 0,92% 0,100% 82%,19% 100%)',
          }}
        >
          <Img
            src={staticFile(avatar)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: cropX + '% ' + cropY + '%',
              scale: zoom,
              transformOrigin: cropX + '% ' + cropY + '%',
            }}
          />
        </div>
      )}
    </div>
  );
}

export function Balloon({
  row,
  open,
  ink,
  accent,
}: {
  row: Row;
  open: number;
  ink: boolean;
  accent: boolean;
}) {
  const { width: w, height: h, mine, symbol } = row;
  const light = row.contrast === 'reverse' ? !mine : mine;
  const fg = light ? black : white,
    bg = light ? white : row.contrast === 'ink' ? '#162747' : black;
  const slope = Math.min(w * 0.033, 18);
  const tip = h * 0.49;
  // Nested polygons give the frame unequal, print-like margins.
  const outer = [
    'M 10',
    slope,
    'L',
    w + 8,
    -slope,
    w - 18,
    h + slope * 0.45,
    0,
    h - slope * 0.6,
    2,
    tip + 24,
    -20,
    tip + 22,
    -19,
    tip + 11,
    -53,
    tip + 10,
    -11,
    tip - 14,
    -10,
    tip - 5,
    5,
    tip - 6,
    'Z',
  ].join(' ');
  const inner = [
    'M 19',
    slope + 9,
    'L',
    w - 9,
    13 - slope,
    w - 24,
    h - 11 + slope * 0.45,
    10,
    h - 8 - slope * 0.6,
    12,
    tip + 16,
    -11,
    tip + 15,
    -10,
    tip + 5,
    -31,
    tip + 6,
    -15,
    tip - 4,
    -14,
    tip + 1,
    15,
    tip,
    'Z',
  ].join(' ');
  const reveal = Math.round((w + 100) * (1 - open));
  return (
    <div
      style={{
        position: 'absolute',
        left: row.x,
        top: -h / 2,
        width: w,
        height: h,
        rotate: row.angle + 'deg',
        clipPath:
          open >= 1
            ? 'none'
            : mine
              ? 'inset(-90px -70px -90px ' + (reveal - 25) + 'px)'
              : 'inset(-90px ' + (reveal - 25) + 'px -90px -70px)',
      }}
    >
      <svg width={w} height={h} style={{ position: 'absolute', overflow: 'visible' }}>
        <g transform={mine ? 'translate(' + w + ' 0) scale(-1 1)' : undefined}>
          <path d={outer} fill={fg} />
          <path d={inner} fill={bg} />
        </g>
        {symbol && accent && (
          <text
            x={mine ? 32 : w - 44}
            y={mine ? 19 : 21}
            textAnchor="middle"
            fontFamily="Arial Black, Arial"
            fontWeight={1000}
            fontSize={75}
            fill={bg}
            paintOrder="stroke"
            stroke={fg}
            strokeWidth={12}
            transform={'rotate(' + (mine ? -13 : 14) + ' ' + (mine ? 32 : w - 44) + ' 10)'}
          >
            {'？?'.includes(symbol) ? '?' : '!'}
          </text>
        )}
      </svg>
      {ink && (
        <div
          lang="zh-CN"
          style={{
            position: 'absolute',
            left: 55,
            top: 24,
            fontFamily: row.font,
            fontSize: row.fontSize,
            lineHeight: row.lineHeight + 'px',
            fontWeight: 700,
            color: fg,
            whiteSpace: 'pre',
          }}
        >
          {row.lines.join('\n')}
        </div>
      )}
    </div>
  );
}

export const pin = (row: Row) => (row.mine ? row.x + row.width * 0.57 : row.x - 94);
export function Link({ a, b, p }: { a: Row; b: Row; p: number }) {
  const x = pin(a),
    dx = pin(b) - x,
    dy = b.y - a.y;
  const long = Math.abs(dx) > 200;
  const elbow = long ? dx * 0.52 + (dx > 0 ? 47 : -63) : 145;
  const trail = ['M0 0 L', elbow - 44, dy * (long && dx < 0 ? 0.38 : 0.49), dx, dy].join(' ');
  const spine = ['M0 0 L', elbow, dy * 0.52, dx, dy].join(' ');
  return (
    <svg width={1} height={1} style={{ position: 'absolute', overflow: 'visible', left: x, top: a.y }}>
      <g
        fill="none"
        strokeLinejoin="miter"
        strokeMiterlimit={6}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
      >
        <path
          d={trail}
          pathLength="1"
          stroke="#b50810"
          strokeWidth={long ? 44 : 42}
          transform={long && dx < 0 ? 'translate(-15 -8)' : 'translate(-15 11)'}
        />
        <path d={spine} pathLength="1" stroke="#050307" strokeWidth={long ? 56 : 49} />
      </g>
    </svg>
  );
}
