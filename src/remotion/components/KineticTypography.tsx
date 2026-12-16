import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface KineticTypographyProps {
  headline: string;
  narration: string;
  durationInFrames: number;
  accentColor: string;
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  headline,
  narration,
  durationInFrames,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const words = narration.split(/\s+/).filter(Boolean);
  const progress = interpolate(frame, [8, Math.max(12, durationInFrames - 12)], [0, words.length], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const activeWordIndex = Math.floor(progress);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '110px 68px 130px',
        pointerEvents: 'none',
      }}
    >
      {/* Top kinetic headline */}
      <div
        style={{
          alignSelf: 'center',
          transform: `translateY(${(1 - titleEnter) * -36}px)`,
          opacity: titleEnter,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '16px 34px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.72)',
            border: `2px solid ${accentColor}`,
            boxShadow: '0 14px 36px rgba(0,0,0,0.35)',
          }}
        >
          <span
            style={{
              fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              fontSize: 38,
              fontWeight: 800,
              letterSpacing: '0.03em',
              color: '#F8FAFC',
              textTransform: 'uppercase',
            }}
          >
            {headline}
          </span>
        </div>
      </div>

      {/* Bottom synced caption box */}
      <div
        style={{
          background: 'rgba(2, 6, 23, 0.78)',
          borderRadius: 32,
          padding: '34px 40px',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
            fontSize: 42,
            lineHeight: 1.38,
            fontWeight: 700,
            textAlign: 'center',
            color: '#E2E8F0',
          }}
        >
          {words.map((word, idx) => {
            const isActive = idx <= activeWordIndex;
            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  color: isActive ? '#FFFFFF' : 'rgba(203, 213, 225, 0.48)',
                  backgroundColor:
                    idx === activeWordIndex ? 'rgba(245, 158, 11, 0.25)' : 'transparent',
                  borderRadius: 8,
                  padding: '2px 4px',
                  marginRight: 8,
                  display: 'inline-block',
                }}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
};
