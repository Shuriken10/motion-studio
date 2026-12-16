import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { TrialShort } from './TrialShort';

const TrialRoot: React.FC = () => {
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

registerRoot(TrialRoot);
