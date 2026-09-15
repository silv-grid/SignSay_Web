import type { LessonProgress } from "@/lib/lesson-progress";
import type { SubLesson } from "@/lib/constants/lessons";

function toDateKey(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayKey(): string {
  return toDateKey(new Date().toISOString());
}

export interface DailyMissionStatus {
  studiedToday: boolean;
  reviewedToday: boolean;
  assessedToday: boolean;
  completedCount: number;
}

export interface WeakestLetterResult {
  letter: string;
  confidence: number;
}

export function getDailyMissionStatus(progress: LessonProgress): DailyMissionStatus {
  const today = todayKey();
  let studiedToday = false;
  let reviewedToday = false;
  let assessedToday = false;

  for (const sub of Object.values(progress.subLessons)) {
    if (!studiedToday) {
      for (const score of Object.values(sub.letterScores)) {
        if (score.lastAttemptAt && toDateKey(score.lastAttemptAt) === today) {
          studiedToday = true;
          break;
        }
      }
    }
    if (
      !reviewedToday &&
      sub.reviewCompleted &&
      sub.lastActiveAt &&
      toDateKey(sub.lastActiveAt) === today
    ) {
      reviewedToday = true;
    }
    if (!assessedToday && sub.completedAt && toDateKey(sub.completedAt) === today) {
      assessedToday = true;
    }
  }

  if (
    !assessedToday &&
    progress.finalAssessmentPassed &&
    toDateKey(progress.updatedAt) === today
  ) {
    assessedToday = true;
  }

  const completedCount =
    (studiedToday ? 1 : 0) + (reviewedToday ? 1 : 0) + (assessedToday ? 1 : 0);
  return { studiedToday, reviewedToday, assessedToday, completedCount };
}

export function getDaysActive(
  progress: LessonProgress,
  memberSince?: string,
): number {
  const dates = new Set<string>();
  for (const sub of Object.values(progress.subLessons)) {
    for (const score of Object.values(sub.letterScores)) {
      if (score.lastAttemptAt) dates.add(toDateKey(score.lastAttemptAt));
    }
    if (sub.lastActiveAt) dates.add(toDateKey(sub.lastActiveAt));
    if (sub.completedAt) dates.add(toDateKey(sub.completedAt));
  }
  if (memberSince) dates.add(toDateKey(memberSince));
  return dates.size;
}

export function getWeakestLetter(
  progress: LessonProgress,
): WeakestLetterResult | null {
  let weakest: WeakestLetterResult | null = null;
  for (const sub of Object.values(progress.subLessons)) {
    if (sub.status === "locked") continue;
    for (const score of Object.values(sub.letterScores)) {
      if (weakest === null || score.bestConfidence < weakest.confidence) {
        weakest = { letter: score.letter, confidence: score.bestConfidence };
      }
    }
  }
  return weakest;
}

/** Guidance comes from the lesson position, not a generated coach response. */
export function getStudyGuidance(latestSubLesson: SubLesson | null): string {
  return latestSubLesson
    ? `Continue ${latestSubLesson.title}: watch the demonstration, then practise at your own pace.`
    : "Start with the alphabet. Watch each demonstration before trying the sign yourself.";
}
