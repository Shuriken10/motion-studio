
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
  const totalCapacity = durations.length * maxScene;

  // Keep the target achievable within per-scene limits.
  const adjustedTarget = Math.min(
    totalCapacity,
    Math.max(durations.length * minScene, target)
  );

  // Scale all scenes proportionally.
  const sum = result.reduce((a, b) => a + b, 0);
  const factor = adjustedTarget / Math.max(sum, 1);

  for (let i = 0; i < result.length; i++) {
    result[i] = Math.min(maxScene, Math.max(minScene, result[i] * factor));
  }

  // Redistribute any remaining difference without breaking scene limits.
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

  // Correct floating-point rounding.
  return result.map((duration) => Number(duration.toFixed(2)));
}
