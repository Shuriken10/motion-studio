import { z } from 'zod';

export const ShotTypeSchema = z.enum([
  'character-solo',
  'two-shot',
  'closeup-prop',
  'lantern-dark',
  'exterior-house',
  'table-scene',
  'window-slit-pov',
]);

export const CharacterExpressionSchema = z.enum([
  'calm',
  'speaking',
  'warning',
  'scared',
  'shocked',
]);

export const CharacterPoseSchema = z.enum([
  'stand',
  'warn-hand',
  'hold-glass',
  'hold-lantern',
  'peek',
]);

export const SfxCueSchema = z.enum(['none', 'thud', 'creak', 'riser']);

export const CameraMotionSchema = z.enum([
  'push-in',
  'pull-out',
  'pan-left',
  'pan-right',
  'shake',
]);

export const VoiceToneSchema = z.enum([
  'ominous-deep',
  'whisper-low',
  'tense-mid',
  'panic-high',
  'chilling-slow',
]);

export const SceneSchema = z.object({
  id: z.string(),
  index: z.number().int().nonnegative(),
  narration: z.string().min(3),
  visualDescription: z.string().min(5),
  durationSeconds: z.number().min(2).max(12),
  shotType: ShotTypeSchema,
  expression: CharacterExpressionSchema,
  pose: CharacterPoseSchema,
  sfxCue: SfxCueSchema,
  voiceTone: VoiceToneSchema,
  cameraMotion: CameraMotionSchema,
  propLabel: z.enum(['window', 'door', 'lantern', 'glass', 'none']),
});

export const StoryboardSchema = z.object({
  title: z.string().min(2).max(80),
  genre: z.enum(['horror', 'mystery', 'suspense', 'survival', 'psychological-twist']),
  totalDurationSeconds: z.number().min(60).max(90),
  source: z.enum(['gemini', 'manual-fallback']),
  scenes: z.array(SceneSchema).min(8).max(28),
});

export type ShotType = z.infer<typeof ShotTypeSchema>;
export type CharacterExpression = z.infer<typeof CharacterExpressionSchema>;
export type CharacterPose = z.infer<typeof CharacterPoseSchema>;
export type SfxCue = z.infer<typeof SfxCueSchema>;
export type CameraMotion = z.infer<typeof CameraMotionSchema>;
export type VoiceTone = z.infer<typeof VoiceToneSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;

export type SyncedScene = Scene & {
  startFrame: number;
  durationInFrames: number;
  audioFile?: string;
  audioDurationSeconds?: number;
};

export type RenderProps = {
  title: string;
  genre: Storyboard['genre'];
  fps: number;
  width: number;
  height: number;
  totalDurationInFrames: number;
  audioTrackPath?: string;
  scenes: SyncedScene[];
};
