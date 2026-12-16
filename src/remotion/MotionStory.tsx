import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import type { RenderProps } from '../types/storyboard.js';
import { SceneView } from './components/SceneView.js';

export const MotionStory: React.FC<RenderProps> = ({ scenes, characterPalette }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#020617' }}>
      {scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SceneView scene={scene} characterPalette={characterPalette} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
