import { z } from 'zod';

export const BackgroundToneSchema = z.enum(['light', 'offwhite', 'dark']);

export const SceneSettingSchema = z.enum([
  'corridor',
  'street-rain',
  'bunker-door',
  'forest-fog',
  'car-escape',
  'alley',
]);

export const StickmanActionSchema = z.enum([
  'walk',
  'run',
  'crouch',
  'jump',
  'gesture',
  'panic',
  'confront',
]);

export const SecondaryActionSchema = z.enum([
  'none',
  'lurk',
  'chase',
  'confront',
  'collapse',
]);

export const WeatherEffectSchema = z.enum(['none', 'rain', 'fog', 'flicker']);

export const CameraMotionSchema = z.enum([
  'zoom-in',
  'zoom-out',
  'pan-left',
  'pan-right',
  'shake',
]);

export const TransitionTypeSchema = z.enum(['fade', 'slide-up', 'zoom-cut']);

export const SceneSchema = z.object({
  id: z.string(),
  index: z.number().int().nonnegative(),
  narration: z.string().min(5),
  visualDescription: z.string().min(5),
  durationSeconds: z.number().min(5).max(20),
  backgroundTone: BackgroundToneSchema,
  setting: SceneSettingSchema,
  weather: WeatherEffectSchema,
  characterAction: StickmanActionSchema,
  hasSecondCharacter: z.boolean(),
  secondCharacterAction: SecondaryActionSchema,
  cameraMotion: CameraMotionSchema,
  transition: TransitionTypeSchema,
});

export const StoryboardSchema = z.object({
  title: z.string().min(2).max(80),
  genre: z.enum(['suspense', 'mystery', 'survival', 'zombie', 'psychological-twist']),
  totalDurationSeconds: z.number().min(60).max(90),
  source: z.enum(['gemini', 'manual-fallback']),
  scenes: z.array(SceneSchema).min(5).max(12),
});

export type BackgroundTone = z.infer<typeof BackgroundToneSchema>;
export type SceneSetting = z.infer<typeof SceneSettingSchema>;
export type StickmanAction = z.infer<typeof StickmanActionSchema>;
export type SecondaryAction = z.infer<typeof SecondaryActionSchema>;
export type WeatherEffect = z.infer<typeof WeatherEffectSchema>;
export type CameraMotion = z.infer<typeof CameraMotionSchema>;
export type TransitionType = z.infer<typeof TransitionTypeSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;

export interface SyncedScene extends Scene {
  startFrame: number;
  durationInFrames: number;
  audioFile?: string;
  audioDurationSeconds?: number;
}

export interface RenderProps {
  title: string;
  genre: Storyboard['genre'];
  fps: number;
  width: number;
  height: number;
  totalDurationInFrames: number;
  audioTrackPath?: string;
  scenes: SyncedScene[];
}
