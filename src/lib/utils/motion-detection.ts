import {
  MOTION_PIXEL_THRESHOLD,
  MOTION_SCORE_THRESHOLD,
} from "@/lib/constants/practice-session";

export interface MotionResult {
  /** Fraction of pixels that changed (0..1) */
  motionScore: number;
  /** true when motionScore exceeds MOTION_SCORE_THRESHOLD */
  isMotion: boolean;
}

/**
 * Compare two ImageData objects (same dimensions) using grayscale brightness diff.
 * Uses only the brightness channel so auto-white-balance drift doesn't trigger false positives.
 */
export function detectMotion(prev: ImageData, curr: ImageData): MotionResult {
  const total = prev.data.length / 4; // RGBA → pixel count
  let changed = 0;

  for (let i = 0; i < prev.data.length; i += 4) {
    const prevBrightness = (prev.data[i] + prev.data[i + 1] + prev.data[i + 2]) / 3;
    const currBrightness = (curr.data[i] + curr.data[i + 1] + curr.data[i + 2]) / 3;
    if (Math.abs(currBrightness - prevBrightness) > MOTION_PIXEL_THRESHOLD) {
      changed++;
    }
  }

  const motionScore = changed / total;
  return { motionScore, isMotion: motionScore > MOTION_SCORE_THRESHOLD };
}
