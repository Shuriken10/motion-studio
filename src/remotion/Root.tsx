
import React from 'react';
import { Composition } from 'remotion';
import { buildFallbackStoryboard } from '../analyzer/fallback-analyzer.js';
import type { RenderProps } from '../types/storyboard.js';
import { MotionStory } from './MotionStory.js';

function createDefaultProps(): RenderProps {
  const fallback = buildFallbackStoryboard(
    'Every morning at six, Maya looked out her window. She built small tools with care. One day a local bakery needed help. Her simple checklist saved them hours. Soon twelve shops used it daily. Small sparks create lasting momentum.'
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
    characterName: fallback.characterName,
    characterPalette: fallback.characterPalette,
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
      component={
        MotionStory as unknown as React.FC<Record<string, unknown>>
      }
      durationInFrames={defaultProps.totalDurationInFrames}
      fps={defaultProps.fps}
      width={defaultProps.width}
      height={defaultProps.height}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => {
        const renderProps = props as unknown as RenderProps;

        return {
          durationInFrames: renderProps.totalDurationInFrames,
          fps: renderProps.fps,
          width: renderProps.width,
          height: renderProps.height,
        };
      }}
    />
  );
};
