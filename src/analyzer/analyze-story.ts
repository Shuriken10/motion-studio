import { StoryboardSchema, type Storyboard } from '../types/storyboard';
import { buildFallbackStoryboard } from './fallback-analyzer';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function buildPrompt(story: string): string {
  return `You are a 2D stickman thriller/suspense motion-graphics director.
Convert the story below into a vertical 9:16 storyboard.
Enforce a suspense, mystery, survival, zombie apocalypse, or psychological-twist tone with a strong opening hook and unexpected ending.

Return ONLY valid JSON matching this exact structure:
{
  "title": "short 2-4 word story title",
  "genre": "suspense" | "mystery" | "survival" | "zombie" | "psychological-twist",
  "totalDurationSeconds": 72,
  "source": "gemini",
  "scenes": [
    {
      "id": "scene-1",
      "index": 0,
      "narration": "clear spoken narration for this scene",
      "visualDescription": "concise stickman action and background props note",
      "durationSeconds": 11,
      "backgroundTone": "light" | "offwhite" | "dark",
      "setting": "corridor" | "street-rain" | "bunker-door" | "forest-fog" | "car-escape" | "alley",
      "weather": "none" | "rain" | "fog" | "flicker",
      "characterAction": "walk" | "run" | "crouch" | "jump" | "gesture" | "panic" | "confront",
      "hasSecondCharacter": true | false,
      "secondCharacterAction": "none" | "lurk" | "chase" | "confront" | "collapse",
      "cameraMotion": "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "shake",
      "transition": "fade" | "slide-up" | "zoom-cut"
    }
  ]
}
- Create 5 to 8 scenes.
- Sum of durationSeconds MUST be between 60 and 90 seconds.
- Do not include empty or placeholder narration.

STORY:
${story}`;
}

export async function analyzeStory(story: string): Promise<Storyboard> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    console.log('[analyzer] GEMINI_API_KEY not set — using manual fallback analyzer.');
    return buildFallbackStoryboard(story);
  }

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(story) }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Empty response from Gemini API');
    }

    const parsed = JSON.parse(rawText);
    parsed.source = 'gemini';
    const validated = StoryboardSchema.parse(parsed);
    console.log(`[analyzer] Generated ${validated.scenes.length} scenes via Gemini API.`);
    return validated;
  } catch (error) {
    console.warn(
      `[analyzer] Gemini API unavailable (${error instanceof Error ? error.message : String(error)}). Falling back to manual analyzer.`
    );
    return buildFallbackStoryboard(story);
  }
}
