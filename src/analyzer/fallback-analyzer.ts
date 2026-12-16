import type {
  CameraMotion,
  CharacterExpression,
  CharacterPose,
  Scene,
  SfxCue,
  ShotType,
  Storyboard,
  VoiceTone,
} from '../types/storyboard';

const SHOT_ROTATION: ShotType[] = [
  'character-solo',
  'closeup-prop',
  'two-shot',
  'character-solo',
  'lantern-dark',
  'exterior-house',
  'table-scene',
  'window-slit-pov',
];

function splitIntoShortPhrases(story: string): string[] {
  const cleaned = story.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  // Split on Hindi danda (।) as well as English sentence endings and natural clauses
  const rawSentences = cleaned.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) ?? [cleaned];
  const phrases: string[] = [];

  for (const sentence of rawSentences) {
    const s = sentence.trim();
    if (!s) continue;
    const words = s.split(/\s+/);
    if (words.length <= 12) {
      phrases.push(s);
    } else {
      const parts = s.split(/(?<=[,;—])\s+/);
      for (const p of parts) {
        const pw = p.trim().split(/\s+/);
        if (pw.length <= 13) {
          if (p.trim()) phrases.push(p.trim());
        } else {
          const mid = Math.ceil(pw.length / 2);
          phrases.push(pw.slice(0, mid).join(' '));
          phrases.push(pw.slice(mid).join(' '));
        }
      }
    }
  }

  return phrases.filter((p) => /[\p{L}\p{N}]/u.test(p));
}

function inferShotDetails(
  index: number,
  total: number,
  text: string
): {
  shotType: ShotType;
  expression: CharacterExpression;
  pose: CharacterPose;
  sfxCue: SfxCue;
  voiceTone: VoiceTone;
  cameraMotion: CameraMotion;
  propLabel: Scene['propLabel'];
} {
  const lower = text.toLowerCase();

  let shotType: ShotType = SHOT_ROTATION[index % SHOT_ROTATION.length];
  let propLabel: Scene['propLabel'] = 'none';

  if (/door|latch|lock|frame|दरवाज|कुंडी|ताला|केबिन/.test(lower)) {
    shotType = index % 2 === 0 ? 'closeup-prop' : 'character-solo';
    propLabel = 'door';
  } else if (/window|crack|outside|peer|खिड़की|दरार|झांक/.test(lower)) {
    shotType = 'window-slit-pov';
    propLabel = 'window';
  } else if (/lantern|light|dark|silence|hiss|beam|लालटेन|रोशनी|अंधेरी|सन्नाटा|बुझ|कोहरा/.test(lower)) {
    shotType = 'lantern-dark';
    propLabel = 'lantern';
  } else if (/house|bunker|sector|outside|rain|night|2:14|गाँव|सूरज|अमावस|रात|फाटक|पटरी/.test(lower)) {
    shotType = index === 0 ? 'character-solo' : 'exterior-house';
  } else if (/table|glass|water|crowbar|hand|मेज|गिलास|पानी|कप|चाय/.test(lower)) {
    shotType = 'table-scene';
    propLabel = 'glass';
  } else if (/figure|stranger|reflection|two|someone|they|behind|दादाजी|परछाई|आवाज|काका|चौकीदार/.test(lower)) {
    shotType = 'two-shot';
  }

  let expression: CharacterExpression = 'speaking';
  let pose: CharacterPose = 'stand';
  let sfxCue: SfxCue = 'none';
  let voiceTone: VoiceTone = 'tense-mid';
  let cameraMotion: CameraMotion = index % 2 === 0 ? 'push-in' : 'pan-right';

  if (index === 0) {
    expression = 'warning';
    pose = 'warn-hand';
    sfxCue = 'thud';
    voiceTone = 'ominous-deep';
  } else if (index === total - 1 || /mirror|reflection|back|pitch-black|अपनी ही|पीछे|मुर्दे|चेहरा|खुद/.test(lower)) {
    expression = 'shocked';
    pose = 'peek';
    sfxCue = 'riser';
    voiceTone = 'chilling-slow';
    cameraMotion = 'shake';
  } else if (/froze|running|scream|heart|shook|swung|थम गईं|सांसें|पुकारा|फटी/.test(lower)) {
    expression = 'shocked';
    pose = 'peek';
    sfxCue = 'riser';
    voiceTone = 'panic-high';
    cameraMotion = 'shake';
  } else if (/footstep|creak|latch|turn|hiss|died|आहट|कुंडी|खिसक|हिल/.test(lower)) {
    expression = 'scared';
    pose = 'hold-lantern';
    sfxCue = 'creak';
    voiceTone = 'whisper-low';
    cameraMotion = 'push-in';
  } else if (/rule|never|warning|no one|silent|dead|2:14|नियम|सख्त|सन्नाटा|नहीं/.test(lower)) {
    expression = 'warning';
    pose = 'warn-hand';
    sfxCue = 'thud';
    voiceTone = 'ominous-deep';
  } else if (shotType === 'table-scene') {
    expression = 'scared';
    pose = 'hold-glass';
    voiceTone = 'tense-mid';
  }

  return { shotType, expression, pose, sfxCue, voiceTone, cameraMotion, propLabel };
}

function normalizeDurations(durations: number[], minTotal = 62, maxTotal = 84): number[] {
  const sum = durations.reduce((a, b) => a + b, 0);
  if (sum >= minTotal && sum <= maxTotal) {
    return durations.map((d) => Number(d.toFixed(2)));
  }
  const target = sum < minTotal ? minTotal : maxTotal;
  const factor = target / Math.max(sum, 1);
  return durations.map((d) => Number(Math.min(10, Math.max(2.5, d * factor)).toFixed(2)));
}

/**
 * Fast-cut horror/mystery storyboard generator (2.5-5s shots, alternating camera angles).
 */
export function buildFallbackStoryboard(story: string): Storyboard {
  const phrases = splitIntoShortPhrases(story);
  // Keep between 10 and 22 shots for crisp pacing
  const capped = phrases.slice(0, 22);

  const rawDurations = capped.map((p) => {
    const words = p.split(/\s+/).filter(Boolean).length;
    return Math.min(8, Math.max(2.6, words / 2.3 + 0.8));
  });

  const durations = normalizeDurations(rawDurations, 62, 82);

  const scenes: Scene[] = capped.map((narration, index) => {
    const details = inferShotDetails(index, capped.length, narration);
    return {
      id: `scene-${index + 1}`,
      index,
      narration,
      visualDescription: `${details.shotType} (${details.expression}, ${details.pose}, sfx=${details.sfxCue})`,
      durationSeconds: durations[index],
      ...details,
    };
  });

  const totalDurationSeconds = Number(
    scenes.reduce((acc, s) => acc + s.durationSeconds, 0).toFixed(2)
  );

  return {
    title: 'Night Rule',
    genre: 'horror',
    totalDurationSeconds: Math.min(90, Math.max(60, totalDurationSeconds)),
    source: 'manual-fallback',
    scenes,
  };
}
