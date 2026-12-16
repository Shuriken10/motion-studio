import React from 'react';
import { Composition } from 'remotion';
import { buildFallbackStoryboard } from '../analyzer/fallback-analyzer';
import type { RenderProps } from '../types/storyboard';
import { MotionStory } from './MotionStory';

function createDefaultProps(): RenderProps {
  const fallback = buildFallbackStoryboard(
    'At 2:14 AM, every siren in Sector 4 went dead. Ethan pressed his ear against the bunker door, listening to slow footsteps outside. The radio hissed once and died. He crouched behind a table as the iron latch turned. When the door swung open, a soaked figure held the exact same crowbar. It was his own reflection in a mirror, while another pair of footsteps ran toward his back.'
  );
  let cursor = 0;
  const fps = 30;
  const scenes = fallback.scenes.map((scene) => {
    const durationInFrames = Math.round(scene.durationSeconds * fps);
    const synced = {
      ...scene,
      startFrame: cursor,
      durationInFrames,
    };
    cursor += durationInFrames;
    return synced;
  });

  return {
    title: fallback.title,
    genre: fallback.genre,
    fps,
    width: 1080,
    height: 1920,
    totalDurationInFrames: cursor,
    scenes,
  };
}

export const RemotionRoot: React.FC = () => {
  const defaultProps = createDefaultProps();

  return (
    <Composition
      id="MotionStory"
      component={MotionStory}
      durationInFrames={defaultProps.totalDurationInFrames}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => {
        const p = props as RenderProps;
        return {
          durationInFrames: p.totalDurationInFrames,
          fps: p.fps,
          width: p.width,
          height: p.height,
        };
      }}
    />
  );
};
