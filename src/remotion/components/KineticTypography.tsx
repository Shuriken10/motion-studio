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

  // Show clean 4-5 word subtitle chunks synced across the shot (like viral Reels/Shorts)
  const chunkSize = 5;
  const totalChunks = Math.max(1, Math.ceil(words.length / chunkSize));
  const chunkIdx = Math.min(
    totalChunks - 1,
    Math.floor(
      interpolate(frame, [0, Math.max(1, durationInFrames - 4)], [0, totalChunks], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    )
  );

  const visibleWords = words.slice(chunkIdx * chunkSize, (chunkIdx + 1) * chunkSize);
  const wordInChunk = Math.floor(
    interpolate(
      frame,
      [
        (chunkIdx / totalChunks) * durationInFrames,
        ((chunkIdx + 1) / totalChunks) * durationInFrames,
      ],
      [0, visibleWords.length],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    )
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 240,
        padding: '0 72px',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily:
            '"Noto Sans Devanagari", system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
          fontSize: 44,
          lineHeight: 1.32,
          fontWeight: 800,
          textAlign: 'center',
          textShadow: '0 4px 12px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.95)',
        }}
      >
        {visibleWords.map((word, idx) => (
          <span
            key={`${chunkIdx}-${idx}`}
            style={{
              color: idx <= wordInChunk ? '#FBBF24' : '#F8FAFC',
              marginRight: 10,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
};
