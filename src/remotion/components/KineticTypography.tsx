import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

interface KineticTypographyProps {
  narration: string;
  durationInFrames: number;
}

const HORROR_KEYWORDS =
  /(अर्थी|मुर्दे|मुर्दा|कफन|परछाई|परछाइयाँ|काली|डर|सांसें|अंधेरी|सन्नाटा|दरवाजा|लालटेन|चेहरा|खून|मौत)/;

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  narration,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const words = narration.split(/\s+/).filter(Boolean);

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
        bottom: 220,
        padding: '0 64px',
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
          fontSize: 46,
          lineHeight: 1.35,
          fontWeight: 900,
          textAlign: 'center',
          WebkitTextStroke: '3px #000000',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 10px rgba(0,0,0,0.95)',
        }}
      >
        {visibleWords.map((word, idx) => {
          const isHorrorWord = HORROR_KEYWORDS.test(word);
          const color = isHorrorWord
            ? '#EF4444'
            : idx <= wordInChunk
              ? '#FACC15'
              : '#FFFFFF';

          return (
            <span
              key={`${chunkIdx}-${idx}`}
              style={{
                color,
                marginRight: 10,
                display: 'inline-block',
              }}
            >
              {word}
            </span>
          );
        })}
      </p>
    </div>
  );
};
