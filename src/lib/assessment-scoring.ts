/** Model confidence counts only when the expected sign was recognized. */
export function matchedScore(attempt: { confidence: number; isMatch: boolean; isVisualOnly?: boolean }): number {
  return !attempt.isVisualOnly && attempt.isMatch && Number.isFinite(attempt.confidence)
    ? Math.min(1, Math.max(0, attempt.confidence)) : 0;
}
export function passesAttempt(attempt: { confidence: number; isMatch: boolean; isVisualOnly?: boolean }): boolean {
  return matchedScore(attempt) >= 0.75;
}
export function assessmentAverage(results: Record<string, number>, assessedSigns: string[]): number {
  const signs = [...new Set(assessedSigns)];
  return signs.length ? signs.reduce((sum, sign) => sum + matchedScore({ confidence: results[sign] ?? 0, isMatch: true }), 0) / signs.length : 0;
}
