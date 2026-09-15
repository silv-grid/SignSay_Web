import { matchedScore, passesAttempt } from "./assessment-scoring";
import { readLocalJson, localWrite } from "./local-storage";
import { validProgress } from "./progress-validation";
import { alphabetLesson } from "@/lib/constants/lessons";
import type { AIResult } from "@/lib/session";

const LESSON_PROGRESS_KEY = "signsay_lesson_progress";

export type SubLessonStatus =
  | "locked"
  | "available"
  | "in-progress"
  | "completed";

export type FlowStep =
  | "loading"
  | "already-completed"
  | "review-intro"
  | "review-practice"
  | "review-results"
  | "review-complete"
  | "letter-demo"
  | "letter-practice"
  | "letter-results"
  | "assessment-intro"
  | "assessment-practice"
  | "assessment-results"
  | "assessment-complete"
  | "sub-lesson-complete";

export interface LetterScore {
  letter: string;
  bestConfidence: number;
  attempts: number;
  isCompleted: boolean;
  lastAttemptAt: string;
}

export interface SubLessonProgress {
  subLessonId: string;
  status: SubLessonStatus;
  reviewCompleted: boolean;
  lettersCompleted: string[];
  letterScores: Record<string, LetterScore>;
  currentLetterIndex: number;
  currentStep: FlowStep;
  assessmentPassed: boolean;
  assessmentScore: number;
  assessmentLetterResults: Record<string, number>;
  completedAt?: string;
  lastActiveAt?: string;
}

export interface LessonProgress {
  lessonId: string;
  subLessons: Record<string, SubLessonProgress>;
  finalAssessmentPassed: boolean;
  finalAssessmentScore: number;
  certificateGenerated: boolean;
  updatedAt: string;
}

export interface ActiveAttemptResult {
  letter: string;
  confidence: number;
  isMatch: boolean;
  detectedClass: string;
  aiResults: AIResult[];
  isVisualOnly: boolean;
}

function defaultSubLessonProgress(
  subLessonId: string,
  status: SubLessonStatus,
): SubLessonProgress {
  return {
    subLessonId,
    status,
    reviewCompleted: false,
    lettersCompleted: [],
    letterScores: {},
    currentLetterIndex: 0,
    currentStep: "letter-demo",
    assessmentPassed: false,
    assessmentScore: 0,
    assessmentLetterResults: {},
  };
}

function defaultLessonProgress(): LessonProgress {
  const subLessons: Record<string, SubLessonProgress> = {};
  alphabetLesson.subLessons.forEach((sl, idx) => {
    subLessons[sl.id] = defaultSubLessonProgress(
      sl.id,
      idx === 0 ? "available" : "locked",
    );
  });
  return {
    lessonId: "alphabet",
    subLessons,
    finalAssessmentPassed: false,
    finalAssessmentScore: 0,
    certificateGenerated: false,
    updatedAt: new Date().toISOString(),
  };
}

export function getLessonProgress(): LessonProgress {
  const parsed = readLocalJson(LESSON_PROGRESS_KEY, (value): value is LessonProgress => validProgress(value, { id: "alphabet", subLessons: alphabetLesson.subLessons }));
  const progress = parsed ?? defaultLessonProgress();
  alphabetLesson.subLessons.forEach((sl, index) => {
    if (!progress.subLessons[sl.id]) progress.subLessons[sl.id] = defaultSubLessonProgress(sl.id, index === 0 ? "available" : "locked");
  });
  return progress;
}

export function saveLessonProgress(progress: LessonProgress): void {
  if (typeof window === "undefined") return;
  progress.updatedAt = new Date().toISOString();
  localWrite(LESSON_PROGRESS_KEY, JSON.stringify(progress));
}

export function getSubLessonProgress(id: string): SubLessonProgress | null {
  const progress = getLessonProgress();
  return progress.subLessons[id] ?? null;
}

export function updateSubLessonProgress(
  id: string,
  update: Partial<SubLessonProgress>,
): LessonProgress {
  const progress = getLessonProgress();
  if (progress.subLessons[id]) {
    progress.subLessons[id] = { ...progress.subLessons[id], ...update };
  }
  saveLessonProgress(progress);
  return progress;
}

export function resetSubLessonProgress(subLessonId: string): LessonProgress {
  const progress = getLessonProgress();
  const current = progress.subLessons[subLessonId];
  if (!current || current.status === "completed") return progress;

  const nextStatus: SubLessonStatus =
    current.status === "locked" ? "locked" : "available";

  progress.subLessons[subLessonId] = defaultSubLessonProgress(
    subLessonId,
    nextStatus,
  );
  saveLessonProgress(progress);
  return progress;
}

export function recordLetterAttempt(
  subLessonId: string,
  letter: string,
  confidence: number,
  isMatch: boolean,
): LessonProgress {
  const progress = getLessonProgress();
  const sub = progress.subLessons[subLessonId];
  if (!sub) return progress;

  const upper = letter.toUpperCase();
  const existing = sub.letterScores[upper];
  sub.letterScores[upper] = {
    letter: upper,
    bestConfidence: Math.max(matchedScore({ confidence, isMatch }), existing?.bestConfidence ?? 0),
    attempts: (existing?.attempts ?? 0) + 1,
    isCompleted: passesAttempt({ confidence, isMatch }) || (existing?.isCompleted ?? false),
    lastAttemptAt: new Date().toISOString(),
  };

  if (passesAttempt({ confidence, isMatch }) && !sub.lettersCompleted.includes(upper)) {
    sub.lettersCompleted = [...sub.lettersCompleted, upper];
  }

  if (sub.status === "available" || sub.status === "locked") {
    sub.status = "in-progress";
  }

  sub.lastActiveAt = new Date().toISOString();

  saveLessonProgress(progress);
  return progress;
}

export function completeSubLesson(
  subLessonId: string,
  assessmentScore: number,
  passed: boolean,
  assessmentLetterResults: Record<string, number>,
): LessonProgress {
  const progress = getLessonProgress();
  const sub = progress.subLessons[subLessonId];
  if (!sub) return progress;

  sub.assessmentPassed = passed;
  sub.assessmentScore = assessmentScore;
  sub.assessmentLetterResults = assessmentLetterResults;
  if (passed) {
    sub.status = "completed";
    sub.completedAt = new Date().toISOString();
  }

  sub.lastActiveAt = new Date().toISOString();

  saveLessonProgress(progress);
  return progress;
}

export function unlockNextSubLesson(currentId: string): LessonProgress {
  const progress = getLessonProgress();
  const subLessons = alphabetLesson.subLessons;
  const idx = subLessons.findIndex((sl) => sl.id === currentId);
  if (idx === -1 || idx >= subLessons.length - 1) return progress;

  const nextId = subLessons[idx + 1].id;
  const next = progress.subLessons[nextId];
  if (next && next.status === "locked") {
    next.status = "available";
  }

  saveLessonProgress(progress);
  return progress;
}

export function getAllLetterScores(
  progress: LessonProgress,
): Record<string, LetterScore> {
  const all: Record<string, LetterScore> = {};
  Object.values(progress.subLessons).forEach((sub) => {
    if (sub.status === "completed" || sub.status === "in-progress") {
      Object.assign(all, sub.letterScores);
    }
  });
  return all;
}

export function getCompletedSubLessonLetterScores(
  progress: LessonProgress,
  excludeSubLessonId: string,
): Record<string, LetterScore> {
  const all: Record<string, LetterScore> = {};
  Object.values(progress.subLessons).forEach((sub) => {
    if (sub.subLessonId !== excludeSubLessonId && sub.status === "completed") {
      Object.assign(all, sub.letterScores);
    }
  });
  return all;
}

export function generateReviewSet(
  letterScores: Record<string, LetterScore>,
  count = 8,
): string[] {
  const pool = Object.values(letterScores)
    .filter((ls) => !ls.letter.startsWith("NG")) // visual-only letters don't need review
    .map((ls) => ({
      letter: ls.letter,
      weight: Math.max(0.05, 1.2 - ls.bestConfidence),
    }));

  if (pool.length === 0) return [];

  const result: string[] = [];
  const available = [...pool];

  while (result.length < Math.min(count, available.length)) {
    const total = available.reduce((s, w) => s + w.weight, 0);
    let rand = Math.random() * total;
    for (let i = 0; i < available.length; i++) {
      rand -= available[i].weight;
      if (rand <= 0) {
        result.push(available[i].letter);
        available.splice(i, 1);
        break;
      }
    }
  }

  return result;
}

export function recordFinalAssessment(
  score: number,
  passed: boolean,
): LessonProgress {
  const progress = getLessonProgress();
  progress.finalAssessmentPassed = passed;
  progress.finalAssessmentScore = score;
  saveLessonProgress(progress);
  return progress;
}

export function markCertificateGenerated(): LessonProgress {
  const progress = getLessonProgress();
  progress.certificateGenerated = true;
  saveLessonProgress(progress);
  return progress;
}

export function areAllSubLessonsComplete(progress: LessonProgress): boolean {
  return alphabetLesson.subLessons.every(
    (sl) => progress.subLessons[sl.id]?.status === "completed",
  );
}

export function getOverallProgressPercent(progress: LessonProgress): number {
  const subLessons = alphabetLesson.subLessons;
  const N = subLessons.length;
  if (N === 0) return 0;

  let earned = 0;
  for (const sl of subLessons) {
    const sub = progress.subLessons[sl.id];
    if (!sub) continue;
    const activityScore =
      sl.letters.length > 0 ? new Set(sub.lettersCompleted.filter(letter => sl.letters.some(known => known.trim().toUpperCase() === letter.trim().toUpperCase()))).size / sl.letters.length : 0;
    const assessmentScore = sub.assessmentPassed ? 1 : 0;
    earned += activityScore + assessmentScore;
  }

  return Math.round((earned / (2 * N)) * 100);
}

export function getLatestActiveSubLesson(
  progress: LessonProgress,
): string | null {
  let latestId: string | null = null;
  let latestTime = "";

  for (const sl of alphabetLesson.subLessons) {
    const sub = progress.subLessons[sl.id];
    if (!sub || sub.status === "locked") continue;
    const t = sub.lastActiveAt ?? sub.completedAt ?? "";
    if (t > latestTime) {
      latestTime = t;
      latestId = sl.id;
    }
  }

  return latestId ?? getFirstAvailableSubLesson(progress);
}

export function getFirstAvailableSubLesson(
  progress: LessonProgress,
): string | null {
  for (const sl of alphabetLesson.subLessons) {
    const sub = progress.subLessons[sl.id];
    if (sub?.status === "in-progress" || sub?.status === "available") {
      return sl.id;
    }
  }
  return null;
}

// Fisher-Yates shuffle
export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A self-confirmed study step is completion, never a model score or attempt. */
export function recordLetterStudy(subLessonId: string, letter: string): LessonProgress {
  const progress = getLessonProgress();
  const sub = progress.subLessons[subLessonId];
  const key = letter.trim().toUpperCase();
  if (!sub || !alphabetLesson.subLessons.find(item => item.id === subLessonId)?.letters.includes(key)) return progress;
  if (!sub.lettersCompleted.includes(key)) sub.lettersCompleted.push(key);
  if (sub.status === "available") sub.status = "in-progress";
  sub.lastActiveAt = new Date().toISOString();
  saveLessonProgress(progress);
  return progress;
}
