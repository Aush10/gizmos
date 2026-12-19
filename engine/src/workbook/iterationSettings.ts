// Settings for iterative calculation: letting formulas refer back to themselves
// (directly or through other cells) and recalculating a few times instead of showing #REF!.

export const MAX_ITERATIONS = 5;
export const DEFAULT_ITERATIONS = 3;
/** Stop early once no number changes by more than this between passes (same default as Sheets). */
export const DEFAULT_THRESHOLD = 0.05;

export interface IterationSettings {
  enabled: boolean;
  /** How many calculation passes at most, 1 to MAX_ITERATIONS. */
  maxIterations: number;
  /** Stop early once every number in the loop changes by less than this. */
  threshold: number;
}

export function defaultIteration(): IterationSettings {
  return { enabled: false, maxIterations: DEFAULT_ITERATIONS, threshold: DEFAULT_THRESHOLD };
}

/** Checks and fills in settings (from the user or a saved file). Throws on bad values. */
export function checkIteration(s: Partial<IterationSettings>): IterationSettings {
  const out = { ...defaultIteration(), ...s };
  if (typeof out.enabled !== "boolean") throw new Error("Iterative calculation must be on or off");
  if (!Number.isInteger(out.maxIterations) || out.maxIterations < 1 || out.maxIterations > MAX_ITERATIONS) {
    throw new Error(`Iterations must be a whole number from 1 to ${MAX_ITERATIONS}`);
  }
  if (typeof out.threshold !== "number" || !(out.threshold >= 0)) throw new Error("Threshold must be 0 or more");
  return out;
}
