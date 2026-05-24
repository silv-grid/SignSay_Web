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

const WITH_LESSON = [
  (t: string) => `Ready to practice ${t} signs? Your AI coach is watching in real-time.`,
  (t: string) => `Keep going on ${t}! Your AI coach will check every sign you make.`,
  (t: string) => `Let's sharpen your ${t} skills. Your AI coach gives instant feedback.`,
  (t: string) => `Time to level up your ${t} signs. Your AI coach is ready when you are.`,
];

const NO_LESSON = [
  () => "Start your first lesson and let the AI coach guide your signs in real-time.",
  () => "Your AI coach is ready. Begin the alphabet and get instant sign feedback.",
  () => "New to FSL? Your AI coach will help you nail every hand shape from day one.",
];

export function getAICoachMessage(latestSubLesson: SubLesson | null): string {
  const seed = Math.floor(Date.now() / (1000 * 60 * 60));
  if (latestSubLesson) return WITH_LESSON[seed % WITH_LESSON.length](latestSubLesson.title);
  return NO_LESSON[seed % NO_LESSON.length]();
}
