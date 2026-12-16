
import type {
  CameraMotion,
  CharacterAction,
  CharacterMood,
  Scene,
  SceneTheme,
  Storyboard,
  TransitionType,
} from '../types/storyboard.js';

const THEMES: SceneTheme[] = ['dawn', 'midnight', 'ocean', 'amber', 'emerald', 'violet'];
const CAMERAS: CameraMotion[] = ['zoom-in', 'pan-right', 'drift', 'pan-left', 'zoom-out'];
const TRANSITIONS: TransitionType[] = ['fade', 'slide-up', 'zoom-cut'];
const SHAPES: Scene['accentShape'][] = ['circles', 'rings', 'triangles', 'grid', 'stars'];

function splitIntoSentences(story: string): string[] {
  const cleaned = story.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  const raw = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [cleaned];
  return raw.map((s) => s.trim()).filter((s) => s.length > 0);
}

function groupSentencesIntoScenes(sentences: string[], targetScenes = 7): string[] {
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

function buildHeadline(text: string, index: number): string {
  const words = text
    .replace(/[^\w\s'-]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return `Scene ${index + 1}`;
  return words.slice(0, 4).join(' ');
}

function inferMoodAndAction(
  index: number,
  total: number,
  text: string
): { mood: CharacterMood; action: CharacterAction } {
  const lower = text.toLowerCase();
  if (index === total - 1 || /realiz|moment|success|spark|momentum|win|smile/.test(lower)) {
    return { mood: 'celebrating', action: 'celebrate' };
  }
  if (/fail|struggl|wonder|debug|rain|quiet/.test(lower)) {
    return { mood: 'curious', action: 'think' };
  }
  if (/built|build|page|tool|work|cod|creat/.test(lower)) {
    return { mood: 'focused', action: 'walk' };
  }
  if (/week|month|business|shop|people|happy|told/.test(lower)) {
    return { mood: 'happy', action: 'wave' };
  }
  return index === 0
    ? { mood: 'determined', action: 'idle' }
    : { mood: 'focused', action: 'idle' };
}

function normalizeDurationsToRange(
  durations: number[],
  minTotal = 65,
  maxTotal = 84
): number[] {
  if (durations.length === 0) return [];

  const minScene = 6;
  const maxScene = 18;

  const rawSum = durations.reduce((sum, duration) => sum + duration, 0);
  const target = Math.min(maxTotal, Math.max(minTotal, rawSum));

  const result = durations.map((duration) => Math.max(0, duration));

  const adjustedTarget = Math.min(
    durations.length * maxScene,
    Math.max(durations.length * minScene, target)
  );

  const sum = result.reduce((a, b) => a + b, 0);
  const factor = adjustedTarget / Math.max(sum, 1);

  for (let i = 0; i < result.length; i++) {
    result[i] = Math.min(maxScene, Math.max(minScene, result[i] * factor));
  }

  for (let pass = 0; pass < result.length * 2; pass++) {
    const current = result.reduce((a, b) => a + b, 0);
    const difference = adjustedTarget - current;

    if (Math.abs(difference) < 0.01) break;

    const adjustable = result
      .map((duration, index) => ({ duration, index }))
      .filter(({ duration }) =>
        difference > 0 ? duration < maxScene : duration > minScene
      );

    if (adjustable.length === 0) break;

    const adjustment = difference / adjustable.length;

    for (const item of adjustable) {
      result[item.index] = Math.min(
        maxScene,
        Math.max(minScene, result[item.index] + adjustment)
      );
    }
  }

  return result.map((duration) => Number(duration.toFixed(2)));
}

/**
 * Deterministic manual fallback analyzer.
 * Converts any raw story into a 60-90 second storyboard without any external AI API.
 */
export function buildFallbackStoryboard(story: string): Storyboard {
  const sentences = splitIntoSentences(story);
  const chunks = groupSentencesIntoScenes(sentences, 6);

  // Ensure at least 5 scenes by splitting long chunks if story is very short
  while (chunks.length < 5) {
    const longestIdx = chunks.reduce(
      (best, cur, idx) => (cur.length > chunks[best].length ? idx : best),
      0
    );
    const words = chunks[longestIdx].split(/\s+/);
    if (words.length < 6) {
      chunks.push('A quiet moment of reflection carries the story forward.');
      continue;
    }
    const mid = Math.ceil(words.length / 2);
    chunks.splice(longestIdx, 1, words.slice(0, mid).join(' '), words.slice(mid).join(' '));
  }

  const rawDurations = chunks.map((chunk) => {
    const wordCount = chunk.split(/\s+/).filter(Boolean).length;
    // ~2.3 words/sec + 2s visual breathing room
    return Math.min(16, Math.max(7, wordCount / 2.3 + 2));
  });

  const durations = normalizeDurationsToRange(rawDurations, 65, 84);

  const scenes: Scene[] = chunks.map((narration, index) => {
    const { mood, action } = inferMoodAndAction(index, chunks.length, narration);
    return {
      id: `scene-${index + 1}`,
      index,
      headline: buildHeadline(narration, index),
      narration,
      visualDescription: `2D illustrated character (${mood}, ${action}) with parallax ${SHAPES[index % SHAPES.length]} in a ${THEMES[index % THEMES.length]} palette.`,
      durationSeconds: durations[index],
      theme: THEMES[index % THEMES.length],
      characterMood: mood,
      characterAction: action,
      cameraMotion: CAMERAS[index % CAMERAS.length],
      transition: TRANSITIONS[index % TRANSITIONS.length],
      accentShape: SHAPES[index % SHAPES.length],
    };
  });

  const totalDurationSeconds = Number(
    scenes.reduce((acc, s) => acc + s.durationSeconds, 0).toFixed(2)
  );

  return {
    title: buildHeadline(chunks[0], 0),
    characterName: 'Maya',
    characterPalette: {
      skin: '#F6C7A6',
      hair: '#1E293B',
      outfit: '#3B82F6',
      accent: '#F59E0B',
    },
    totalDurationSeconds,
    source: 'manual-fallback',
    scenes,
  };
}
