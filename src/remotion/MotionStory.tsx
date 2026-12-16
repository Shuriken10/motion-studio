import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import type { RenderProps } from '../types/storyboard';
import { SceneView } from './components/SceneView';

export const MotionStory: React.FC<RenderProps> = ({ scenes }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0A0A' }}>
      {scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SceneView scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
