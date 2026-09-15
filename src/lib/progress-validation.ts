import type { LessonProgress } from "./lesson-progress";
const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const score = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
const integer = (value: unknown) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const date = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value));
const steps = new Set(["loading","already-completed","review-intro","review-practice","review-results","review-complete","letter-demo","letter-practice","letter-results","assessment-intro","assessment-practice","assessment-results","assessment-complete","sub-lesson-complete"]);
export function validProgress(value: unknown, lesson?: { id: string; subLessons: {id: string; letters: string[]}[] }): value is LessonProgress {
  if (!record(value) || typeof value.lessonId !== "string" || !record(value.subLessons) || !score(value.finalAssessmentScore) || typeof value.finalAssessmentPassed !== "boolean" || typeof value.certificateGenerated !== "boolean" || !date(value.updatedAt)) return false;
  if (lesson && value.lessonId !== lesson.id) return false;
  return Object.entries(value.subLessons).every(([id,sub]) => {
    if (!record(sub) || sub.subLessonId !== id || !["locked","available","in-progress","completed"].includes(String(sub.status)) || typeof sub.reviewCompleted !== "boolean" || !Array.isArray(sub.lettersCompleted) || !sub.lettersCompleted.every(letter=>typeof letter === "string" && letter.length<=80) || !record(sub.letterScores) || !integer(sub.currentLetterIndex) || !steps.has(String(sub.currentStep)) || typeof sub.assessmentPassed !== "boolean" || !score(sub.assessmentScore) || !record(sub.assessmentLetterResults)) return false;
    if (lesson) {
      const definition = lesson.subLessons.find(item => item.id === id);
      if (!definition || (sub.currentLetterIndex as number) >= definition.letters.length) return false;
      const allowed = new Set(definition.letters.map(letter => letter.trim().toUpperCase()));
      const completed = sub.lettersCompleted.map(letter => String(letter).trim().toUpperCase());
      if (new Set(completed).size !== completed.length || completed.some(letter => !allowed.has(letter))) return false;
      if ([...Object.keys(sub.letterScores), ...Object.keys(sub.assessmentLetterResults)].some(letter => !allowed.has(letter.trim().toUpperCase()))) return false;
    }
    if ((sub.completedAt !== undefined && !date(sub.completedAt)) || (sub.lastActiveAt !== undefined && !date(sub.lastActiveAt))) return false;
    return Object.values(sub.assessmentLetterResults).every(score) && Object.values(sub.letterScores).every(item => record(item) && typeof item.letter === "string" && score(item.bestConfidence) && integer(item.attempts) && typeof item.isCompleted === "boolean" && date(item.lastAttemptAt));
  });
}
