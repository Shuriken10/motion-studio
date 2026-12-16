import React from 'react';
import { Composition } from 'remotion';
import { TrialShort } from './TrialShort';

export const TrialRoot: React.FC = () => {
  return (
    <Composition
      id="TrialShort"
      component={TrialShort}
      durationInFrames={360}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
