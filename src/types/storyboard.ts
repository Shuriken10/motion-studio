import { z } from 'zod';

export const CharacterMoodSchema = z.enum([
  'neutral',
  'curious',
  'focused',
  'determined',
  'happy',
  'celebrating',
]);

export const CharacterActionSchema = z.enum([
  'idle',
  'wave',
  'think',
  'walk',
  'celebrate',
]);

export const CameraMotionSchema = z.enum([
  'zoom-in',
  'zoom-out',
  'pan-left',
  'pan-right',
  'drift',
]);

export const SceneThemeSchema = z.enum([
  'dawn',
  'ocean',
  'emerald',
  'amber',
  'violet',
  'midnight',
]);

export const TransitionTypeSchema = z.enum([
  'fade',
  'slide-up',
  'zoom-cut',
]);

export const SceneSchema = z.object({
  id: z.string(),
  index: z.number().int().nonnegative(),
  headline: z.string().min(2).max(60),
  narration: z.string().min(5),
  visualDescription: z.string().min(5),
  durationSeconds: z.number().min(5).max(18),
  theme: SceneThemeSchema,
  characterMood: CharacterMoodSchema,
  characterAction: CharacterActionSchema,
  cameraMotion: CameraMotionSchema,
  transition: TransitionTypeSchema,
  accentShape: z.enum(['circles', 'rings', 'triangles', 'grid', 'stars']),
});

export const StoryboardSchema = z.object({
  title: z.string().min(2).max(80),
  characterName: z.string().min(1).max(30),
  characterPalette: z.object({
    skin: z.string(),
    hair: z.string(),
    outfit: z.string(),
    accent: z.string(),
  }),
  totalDurationSeconds: z.number().min(60).max(90),
  source: z.enum(['gemini', 'manual-fallback']),
  scenes: z.array(SceneSchema).min(5).max(12),
});

export type CharacterMood = z.infer<typeof CharacterMoodSchema>;
export type CharacterAction = z.infer<typeof CharacterActionSchema>;
export type CameraMotion = z.infer<typeof CameraMotionSchema>;
export type SceneTheme = z.infer<typeof SceneThemeSchema>;
export type TransitionType = z.infer<typeof TransitionTypeSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;

export interface SyncedScene extends Scene {
  startFrame: number;
  durationInFrames: number;
  audioFile?: string;
}

export interface RenderProps {
  title: string;
  characterName: string;
  characterPalette: Storyboard['characterPalette'];
  fps: number;
  width: number;
  height: number;
  totalDurationInFrames: number;
  audioTrackPath?: string;
  scenes: SyncedScene[];
}
