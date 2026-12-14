import type { ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Video } from '@remotion/media';
import { Grip, Case, Thumb } from './Handset';
import type { Story } from './story';
import { pose } from './pose';

export function Surface({
  source,
  position = '50% 50%',
  trim = 0,
}: {
  source: string;
  position?: string;
  trim?: number;
}) {
  if (!source) return null;
  if (source === 'paper')
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#ead6ac',
          backgroundImage:
            'radial-gradient(#d9bf8f 2px, transparent 2px),linear-gradient(116deg,transparent 48%,#a13438 48% 60%,#242332 60%)',
          backgroundSize: '12px 12px,100% 100%',
        }}
      />
    );
  if (source.startsWith('#')) return <AbsoluteFill style={{ backgroundColor: source }} />;
  const url = staticFile(source);
  if (/\.(mp4|mov|webm|m4v)$/i.test(source)) {
    return (
      <Video
        src={url}
        muted
        loop
        trimBefore={trim}
        objectFit="cover"
        style={{ width: '100%', height: '100%', objectPosition: position }}
      />
    );
  }
  return (
    <Img src={url} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position }} />
  );
}

function Glass({ drift }: { drift: number }) {
  return (
    <svg width={1000} height={2100} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <g transform={`translate(${drift} 0)`}>
        <path fill="#ffefe5" opacity=".115" d="M-190 0H1030L-190 1308Z" />
        <path fill="#fffcef" opacity=".048" d="M-190 1352L1020 56V118L-190 1414Z" />
      </g>
      <path fill="#691224" opacity=".18" d="M0 0H6V2100H0Z M987 0H1000V2100H987Z" />
      <path fill="#fcdbbd" opacity=".32" d="M0 365H3V1250H0Z" />
      <circle cx="500" cy="33" r="13" fill="#10101a" />
      <circle cx="500" cy="33" r="6" fill="#30304b" />
    </svg>
  );
}

export function Phone({ story, children }: { story: Story; children: ReactNode }) {
  const frame = useCurrentFrame();
  const { matrix, flex, reflection } = pose(frame, story);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1000,
        height: 2100,
        transformOrigin: '0 0',
        transform: matrix,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: story.cfg.screen
            ? undefined
            : 'path(evenodd, "M-400 -100 H1900 V2400 H-400Z M0 65 Q0 0 65 0 H935 Q1000 0 1000 65 V2035 Q1000 2100 935 2100 H65 Q0 2100 0 2035Z")',
        }}
      >
        <Grip hand={story.cfg.hand} />
        <Case />
      </div>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 66, overflow: 'hidden' }}>
        <Surface source={story.cfg.screen} />
        {story.cfg.screen === '#d3000a' && (
          <svg width={1000} height={2100} style={{ position: 'absolute', inset: 0 }} fill="#fff8eb">
            <path d="M24 827l5 9 6 2-1 7 5 17-8-5-3 8-4-18-6-2 6-5Z M36 880l5 5-4 6-3-6Z" />
            <path d="M934 908l4 8-5 5-5-7Z M963 923l6 4-4 9-5-2Z M947 942l3 2-4 3Z" />
            <path d="M732 1469l7 4-2 5-6-1Z M702 1461l3 1-1 5-3-1Z M755 1452l8 3-1 11-9 2-4-8Z" />
          </svg>
        )}
        <div style={{ position: 'absolute', left: 0, top: 562, width: 1000, height: 1080 }}>{children}</div>
        {story.cfg.screen && <Glass drift={reflection} />}
      </div>
      <Thumb flex={flex} hand={story.cfg.hand} />
    </div>
  );
}
