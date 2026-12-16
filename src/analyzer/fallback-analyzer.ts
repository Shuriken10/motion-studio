import type {
  BackgroundTone,
  CameraMotion,
  Scene,
  SceneSetting,
  SecondaryAction,
  StickmanAction,
  Storyboard,
  TransitionType,
  WeatherEffect,
} from '../types/storyboard';

const TONES: BackgroundTone[] = ['offwhite', 'dark', 'light', 'dark', 'offwhite', 'dark'];
const SETTINGS: SceneSetting[] = [
  'bunker-door',
  'corridor',
  'alley',
  'street-rain',
  'forest-fog',
  'car-escape',
];
const CAMERAS: CameraMotion[] = ['zoom-in', 'pan-right', 'shake', 'pan-left', 'zoom-out'];
const TRANSITIONS: TransitionType[] = ['fade', 'zoom-cut', 'slide-up'];

function splitIntoSentences(story: string): string[] {
  const cleaned = story.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  const raw = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [cleaned];
  return raw.map((s) => s.trim()).filter((s) => s.length > 2);
}

function groupSentencesIntoScenes(sentences: string[], targetScenes = 6): string[] {
  if (sentences.length <= targetScenes) {
    return sentences;
  }
  const groups: string[] = [];
  const perGroup = Math.ceil(sentences.length / targetScenes);
  for (let i = 0; i < sentences.length; i += perGroup) {
    groups.push(sentences.slice(i, i + perGroup).join(' '));
  }
  return groups;
}

function inferSceneDirection(
  index: number,
  total: number,
  text: string
): {
  setting: SceneSetting;
  weather: WeatherEffect;
  action: StickmanAction;
  hasSecondCharacter: boolean;
  secondAction: SecondaryAction;
  tone: BackgroundTone;
} {
  const lower = text.toLowerCase();

  let setting: SceneSetting = SETTINGS[index % SETTINGS.length];
  if (/bunker|door|latch|lock/.test(lower)) setting = 'bunker-door';
  else if (/corridor|hall|flashlight|wall/.test(lower)) setting = 'corridor';
  else if (/rain|street|siren|lightning/.test(lower)) setting = 'street-rain';
  else if (/forest|tree|fog|mist/.test(lower)) setting = 'forest-fog';
  else if (/car|truck|road|highway|headlight/.test(lower)) setting = 'car-escape';

  let weather: WeatherEffect = 'none';
  if (/rain|wet|storm|lightning/.test(lower)) weather = 'rain';
  else if (/fog|mist|smoke|shadow/.test(lower)) weather = 'fog';
  else if (/flicker|flashlight|dark|hiss/.test(lower)) weather = 'flicker';

  let action: StickmanAction = 'walk';
  if (/run|sprint|bolt|flee|rush/.test(lower)) action = 'run';
  else if (/crouch|hide|duck|behind|table/.test(lower)) action = 'crouch';
  else if (/jump|leap|vault/.test(lower)) action = 'jump';
  else if (/froze|panic|heart|shook|scream/.test(lower)) action = 'panic';
  else if (/door|swing|step|mirror|confront|crowbar/.test(lower)) action = 'confront';
  else if (/listen|press|point|radio/.test(lower)) action = 'gesture';

  const hasSecondCharacter =
    index === total - 1 ||
    /footstep|figure|stranger|zombie|shadow|behind|someone|they|chase/.test(lower);

  let secondAction: SecondaryAction = 'none';
  if (hasSecondCharacter) {
    if (/running|chase|toward|behind/.test(lower)) secondAction = 'chase';
    else if (/stepped|doorway|figure|confront/.test(lower)) secondAction = 'confront';
    else secondAction = 'lurk';
  }

  const tone: BackgroundTone =
    weather === 'flicker' || /pitch-black|dark|2:14/.test(lower)
      ? 'dark'
      : TONES[index % TONES.length];

  return { setting, weather, action, hasSecondCharacter, secondAction, tone };
}

function normalizeDurationsToRange(durations: number[], minTotal = 64, maxTotal = 84): number[] {
  const sum = durations.reduce((a, b) => a + b, 0);
  if (sum >= minTotal && sum <= maxTotal) {
    return durations.map((d) => Number(d.toFixed(2)));
  }
  const target = sum < minTotal ? minTotal : maxTotal;
  const factor = target / Math.max(sum, 1);
  return durations.map((d) => Number(Math.min(18, Math.max(6, d * factor)).toFixed(2)));
}

/**
 * Deterministic manual fallback analyzer for suspense/mystery/survival stickman stories.
 */
export function buildFallbackStoryboard(story: string): Storyboard {
  const sentences = splitIntoSentences(story);
  const chunks = groupSentencesIntoScenes(sentences, 6);

  while (chunks.length < 5) {
    const longestIdx = chunks.reduce(
      (best, cur, idx) => (cur.length > chunks[best].length ? idx : best),
      0
    );
    const words = chunks[longestIdx].split(/\s+/);
    if (words.length < 6) break;
    const mid = Math.ceil(words.length / 2);
    chunks.splice(longestIdx, 1, words.slice(0, mid).join(' '), words.slice(mid).join(' '));
  }

  const rawDurations = chunks.map((chunk) => {
    const wordCount = chunk.split(/\s+/).filter(Boolean).length;
    return Math.min(16, Math.max(7, wordCount / 2.2 + 2));
  });

  const durations = normalizeDurationsToRange(rawDurations, 64, 84);

  const scenes: Scene[] = chunks.map((narration, index) => {
    const dir = inferSceneDirection(index, chunks.length, narration);
    return {
      id: `scene-${index + 1}`,
      index,
      narration,
      visualDescription: `Articulated black stickman (${dir.action}) in ${dir.setting} (${dir.tone}, weather: ${dir.weather})${dir.hasSecondCharacter ? ` with second figure (${dir.secondAction})` : ''}.`,
      durationSeconds: durations[index],
      backgroundTone: dir.tone,
      setting: dir.setting,
      weather: dir.weather,
      characterAction: dir.action,
      hasSecondCharacter: dir.hasSecondCharacter,
      secondCharacterAction: dir.secondAction,
      cameraMotion: dir.action === 'panic' || dir.action === 'run' ? 'shake' : CAMERAS[index % CAMERAS.length],
      transition: TRANSITIONS[index % TRANSITIONS.length],
    };
  });

  const totalDurationSeconds = Number(
    scenes.reduce((acc, s) => acc + s.durationSeconds, 0).toFixed(2)
  );

  return {
    title: 'Sector 4',
    genre: 'suspense',
    totalDurationSeconds: Math.min(90, Math.max(60, totalDurationSeconds)),
    source: 'manual-fallback',
    scenes,
  };
}
