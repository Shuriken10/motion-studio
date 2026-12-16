import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Scene, SceneTheme } from '../../types/storyboard.js';

const THEME_PALETTES: Record<
  SceneTheme,
  { bgTop: string; bgBottom: string; shapeA: string; shapeB: string }
> = {
  dawn: {
    bgTop: '#1E1B4B',
    bgBottom: '#4C1D95',
    shapeA: 'rgba(251, 146, 60, 0.22)',
    shapeB: 'rgba(244, 114, 182, 0.18)',
  },
  ocean: {
    bgTop: '#0F172A',
    bgBottom: '#1E3A8A',
    shapeA: 'rgba(56, 189, 248, 0.22)',
    shapeB: 'rgba(45, 212, 191, 0.16)',
  },
  emerald: {
    bgTop: '#064E3B',
    bgBottom: '#0F172A',
    shapeA: 'rgba(52, 211, 153, 0.22)',
    shapeB: 'rgba(163, 230, 53, 0.15)',
  },
  amber: {
    bgTop: '#451A03',
    bgBottom: '#1E293B',
    shapeA: 'rgba(251, 191, 36, 0.22)',
    shapeB: 'rgba(249, 115, 22, 0.16)',
  },
  violet: {
    bgTop: '#2E1065',
    bgBottom: '#0F172A',
    shapeA: 'rgba(167, 139, 250, 0.24)',
    shapeB: 'rgba(232, 121, 249, 0.16)',
  },
  midnight: {
    bgTop: '#020617',
    bgBottom: '#1E293B',
    shapeA: 'rgba(99, 102, 241, 0.22)',
    shapeB: 'rgba(148, 163, 184, 0.14)',
  },
};

interface AnimatedBackgroundProps {
  theme: SceneTheme;
  accentShape: Scene['accentShape'];
  durationInFrames: number;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  theme,
  accentShape,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const palette = THEME_PALETTES[theme];

  const driftSlow = interpolate(frame, [0, durationInFrames], [0, 120]);
  const driftFast = interpolate(frame, [0, durationInFrames], [0, -180]);
  const pulse = Math.sin(frame / 18) * 14;
  const rotate = interpolate(frame, [0, durationInFrames], [0, 45]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(165deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Far parallax layer */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${driftSlow * 0.4}px)`,
        }}
      >
        {accentShape === 'grid' && (
          <g stroke={palette.shapeB} strokeWidth="2" opacity="0.45">
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 100} y1="0" x2={i * 100} y2="1920" />
            ))}
            {Array.from({ length: 20 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 100} x2="1080" y2={i * 100} />
            ))}
          </g>
        )}

        {accentShape === 'rings' && (
          <g fill="none" stroke={palette.shapeA} strokeWidth="6">
            <circle cx="220" cy="420" r={160 + pulse} />
            <circle cx="860" cy="1380" r={240 - pulse} />
            <circle cx="540" cy="960" r={360 + pulse * 0.6} strokeDasharray="24 18" />
          </g>
        )}

        {(accentShape === 'circles' || accentShape === 'grid') && (
          <g>
            <circle cx="180" cy={340 + driftSlow * 0.5} r={190 + pulse} fill={palette.shapeA} />
            <circle cx="910" cy={1460 + driftFast * 0.4} r={250 - pulse} fill={palette.shapeB} />
          </g>
        )}

        {accentShape === 'triangles' && (
          <g transform={`rotate(${rotate * 0.3} 540 960)`}>
            <polygon points="180,260 360,540 60,540" fill={palette.shapeA} />
            <polygon points="880,1220 1040,1520 700,1520" fill={palette.shapeB} />
          </g>
        )}

        {accentShape === 'stars' && (
          <g fill={palette.shapeA}>
            {[
              [180, 260, 18],
              [840, 380, 14],
              [260, 740, 10],
              [920, 960, 20],
              [160, 1340, 16],
              [780, 1540, 12],
            ].map(([cx, cy, r], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy + Math.sin((frame + idx * 15) / 14) * 18}
                r={r + Math.sin((frame + idx * 10) / 10) * 4}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Subtle horizon floor band */}
      <div
        style={{
          position: 'absolute',
          left: -120,
          right: -120,
          bottom: -140,
          height: 520,
          borderRadius: '50% 50% 0 0',
          background: 'rgba(15, 23, 42, 0.38)',
          transform: `translateY(${driftFast * 0.12}px)`,
        }}
      />
    </div>
  );
};
