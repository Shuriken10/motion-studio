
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
  const { fps, width, height } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const words = narration.split(/\s+/).filter(Boolean);

  const progress = interpolate(
    frame,
    [8, Math.max(12, durationInFrames - 12)],
    [0, words.length],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const activeWordIndex = Math.floor(progress);

  // Responsive typography
  const headlineFontSize = Math.min(38, width * 0.045);

  const captionFontSize = Math.max(
    24,
    Math.min(
      42,
      width * 0.039,
      42 * Math.sqrt(35 / Math.max(words.length, 35))
    )
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: `${height * 0.057}px ${width * 0.063}px ${height * 0.068}px`,
        boxSizing: 'border-box',
        pointerEvents: 'none',
        minWidth: 0,
      }}
    >
      {/* Top kinetic headline */}
      <div
        style={{
          alignSelf: 'center',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          transform: `translateY(${(1 - titleEnter) * -36}px)`,
          opacity: titleEnter,
        }}
      >
        <div
          style={{
            display: 'block',
            width: 'fit-content',
            maxWidth: '100%',
            boxSizing: 'border-box',
            margin: '0 auto',
            padding: '16px 24px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.72)',
            border: `2px solid ${accentColor}`,
            boxShadow: '0 14px 36px rgba(0,0,0,0.35)',
          }}
        >
          <span
            style={{
              display: 'block',
              fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              fontSize: headlineFontSize,
              fontWeight: 800,
              letterSpacing: '0.03em',
              color: '#F8FAFC',
              textTransform: 'uppercase',
              textAlign: 'center',
              overflowWrap: 'anywhere',
              wordBreak: 'break-word',
              lineHeight: 1.2,
            }}
          >
            {headline}
          </span>
        </div>
      </div>

      {/* Bottom synced caption box */}
      <div
        style={{
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          background: 'rgba(2, 6, 23, 0.78)',
          borderRadius: 32,
          padding: '28px 24px',
          border: '1px solid rgba(255,255,255,0.14)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
            fontSize: captionFontSize,
            lineHeight: 1.3,
            fontWeight: 700,
            textAlign: 'center',
            color: '#E2E8F0',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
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
                    idx === activeWordIndex
                      ? 'rgba(245, 158, 11, 0.25)'
                      : 'transparent',
                  borderRadius: 8,
                  padding: '2px 4px',
                  marginRight: 6,
                  display: 'inline-block',
                  maxWidth: '100%',
                  overflowWrap: 'anywhere',
                  wordBreak: 'break-word',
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
