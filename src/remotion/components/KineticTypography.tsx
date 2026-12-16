import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

interface KineticTypographyProps {
  narration: string;
  durationInFrames: number;
}

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  narration,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();

  const words = narration.split(/\s+/).filter(Boolean);
  const progress = interpolate(frame, [6, Math.max(10, durationInFrames - 10)], [0, words.length], {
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
        justifyContent: 'flex-end',
        padding: '0 64px 110px',
        pointerEvents: 'none',
      }}
    >
      {/* Bottom synced caption box (top pill removed) */}
      <div
        style={{
          background: 'rgba(10, 10, 14, 0.86)',
          borderRadius: 24,
          padding: '28px 36px',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow: '0 18px 44px rgba(0,0,0,0.35)',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
            fontSize: 40,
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
                  color: isActive ? '#FFFFFF' : 'rgba(203, 213, 225, 0.45)',
                  backgroundColor:
                    idx === activeWordIndex ? 'rgba(239, 68, 68, 0.35)' : 'transparent',
                  borderRadius: 6,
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
