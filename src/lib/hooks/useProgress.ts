"use client";
import { useMemo, useSyncExternalStore } from "react";
import { dataRevision, subscribeLocalData } from "../local-storage";
import { getLessonProgress } from "../lesson-progress";
import { getWordLessonProgress } from "../word-lesson-progress";
const serverSnapshot = () => -1;
export function useLocalProgress() {
  const revision = useSyncExternalStore(subscribeLocalData, dataRevision, serverSnapshot);
  return useMemo(() => revision < 0 ? null : { alphabet: getLessonProgress(), words: getWordLessonProgress() }, [revision]);
}
