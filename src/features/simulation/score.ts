/** Start and end of the scoring window, in seconds of the video. */
export type ScoringWindow = [start: number, end: number];

export const MAX_SCORE = 5;

export interface Attempt {
  score: number;
  /** Seconds into the video. Missing when the key was never pressed. */
  pressedAt?: number;
}

/**
 * The window is cut into five equal parts worth 5, 4, 3, 2 and 1 points.
 * Pressing before it, after it or not at all scores nothing.
 */
export function scorePress(
  pressedAt: number | undefined,
  [start, end]: ScoringWindow,
) {
  if (pressedAt === undefined || pressedAt < start || pressedAt > end) return 0;

  const part = Math.floor(((pressedAt - start) / (end - start)) * MAX_SCORE);

  return Math.max(MAX_SCORE - part, 1);
}
