"use client";

import { useParams, useRouter } from "next/navigation";
import { useReducer, useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Trophy,
  RefreshCw,
  ArrowRight,
  BookOpen,
  CheckCircle,
  XCircle,
  Loader2,
  RotateCcw,
  Star,
} from "lucide-react";

import { useCamera } from "@/lib/hooks/useCamera";
import { useAIAnalysis, getBestPrediction } from "@/lib/hooks/useAIAnalysis";
import { usePracticeSession } from "@/lib/hooks/usePracticeSession";
import {
  getSubLesson,
  getLetterDefinition,
  getNextSubLesson,
  alphabetLesson,
} from "@/lib/constants/lessons";
import {
  getLessonProgress,
  getCompletedSubLessonLetterScores,
  generateReviewSet,
  shuffleArray,
  recordLetterAttempt,
  completeSubLesson,
  unlockNextSubLesson,
  areAllSubLessonsComplete,
  updateSubLessonProgress,
  resetSubLessonProgress,
  type FlowStep,
  type ActiveAttemptResult,
  type SubLessonProgress,
} from "@/lib/lesson-progress";
import { LetterDemo } from "@/components/lessons/letter-demo";
import {
  LetterPractice,
  type RecordingPhase,
} from "@/components/lessons/letter-practice";
import { LetterResults } from "@/components/lessons/letter-results";
import { ReviewSession } from "@/components/lessons/review-session";
import { AssessmentStep } from "@/components/lessons/assessment-step";

// ── Reducer ────────────────────────────────────────────────────────────────

interface FlowState {
  step: FlowStep;
  subLessonId: string;
  // New-content phase
  currentLetterIndex: number;
  currentAttemptResult: ActiveAttemptResult | null;
  currentLetterAttempts: number;
  // Review phase
  reviewLetters: string[];
  currentReviewIndex: number;
  currentReviewResult: ActiveAttemptResult | null;
  // Assessment phase
  assessmentLetters: string[];
  currentAssessmentIndex: number;
  assessmentResults: Record<string, number>;
  currentAssessmentResult: ActiveAttemptResult | null;
  assessmentPassed: boolean;
  assessmentScore: number;
}

type FlowAction =
  | {
      type: "INITIALIZE";
      payload: {
        subLessonProgress: SubLessonProgress;
        reviewLetters: string[];
        subLessonOrder: number;
      };
    }
  | { type: "START_REVIEW" }
  | { type: "REVIEW_ATTEMPT_COMPLETE"; payload: ActiveAttemptResult }
  | { type: "NEXT_REVIEW_LETTER" }
  | { type: "PROCEED_TO_LETTER_DEMO" }
  | { type: "START_PRACTICE" }
  | { type: "PRACTICE_COMPLETE"; payload: ActiveAttemptResult }
  | { type: "RETRY_PRACTICE" }
  | { type: "PROCEED_NEXT_LETTER" }
  | { type: "START_ASSESSMENT"; assessmentLetters: string[] }
  | { type: "BEGIN_ASSESSMENT" }
  | { type: "ASSESSMENT_ATTEMPT_COMPLETE"; payload: ActiveAttemptResult }
  | { type: "NEXT_ASSESSMENT_LETTER" }
  | { type: "FINISH_ASSESSMENT" }
  | { type: "RETRY_ASSESSMENT"; assessmentLetters: string[] }
  | { type: "PROCEED_TO_SUB_LESSON_COMPLETE" }
  | {
      type: "RESTART_FOR_REVIEW";
      subLessonOrder: number;
      reviewLetters: string[];
    };

function initialFlowState(subLessonId: string): FlowState {
  return {
    step: "loading",
    subLessonId,
    currentLetterIndex: 0,
    currentAttemptResult: null,
    currentLetterAttempts: 0,
    reviewLetters: [],
    currentReviewIndex: 0,
    currentReviewResult: null,
    assessmentLetters: [],
    currentAssessmentIndex: 0,
    assessmentResults: {},
    currentAssessmentResult: null,
    assessmentPassed: false,
    assessmentScore: 0,
  };
}

const ASSESSMENT_STEPS: FlowStep[] = [
  "assessment-intro",
  "assessment-practice",
  "assessment-results",
  "assessment-complete",
];

const isAssessmentStep = (step: FlowStep): boolean =>
  ASSESSMENT_STEPS.includes(step);

function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "INITIALIZE": {
      const { subLessonProgress, reviewLetters, subLessonOrder } =
        action.payload;
      const { status, reviewCompleted } = subLessonProgress;

      if (status === "completed") {
        return { ...state, step: "already-completed", reviewLetters };
      }
      if (status === "locked") {
        return state; // navigation handled outside
      }
      // available or in-progress
      if (subLessonOrder > 0 && !reviewCompleted) {
        return {
          ...state,
          step: reviewLetters.length > 0 ? "review-intro" : "letter-demo",
          reviewLetters,
          currentLetterIndex: 0,
        };
      }
      return {
        ...state,
        step: "letter-demo",
        reviewLetters,
        currentLetterIndex: 0,
      };
    }

    case "RESTART_FOR_REVIEW": {
      return {
        ...state,
        step: action.subLessonOrder === 0 ? "letter-demo" : "review-intro",
        currentLetterIndex: 0,
        currentAttemptResult: null,
        currentReviewIndex: 0,
        currentReviewResult: null,
        assessmentResults: {},
        currentAssessmentResult: null,
        reviewLetters: action.reviewLetters,
      };
    }

    case "START_REVIEW":
      return {
        ...state,
        step: "review-practice",
        currentReviewIndex: 0,
        currentReviewResult: null,
      };

    case "REVIEW_ATTEMPT_COMPLETE":
      return {
        ...state,
        step: "review-results",
        currentReviewResult: action.payload,
      };

    case "NEXT_REVIEW_LETTER": {
      const nextIndex = state.currentReviewIndex + 1;
      if (nextIndex >= state.reviewLetters.length) {
        return { ...state, step: "review-complete", currentReviewResult: null };
      }
      return {
        ...state,
        step: "review-practice",
        currentReviewIndex: nextIndex,
        currentReviewResult: null,
      };
    }

    case "PROCEED_TO_LETTER_DEMO":
      return { ...state, step: "letter-demo", currentAttemptResult: null, currentLetterAttempts: 0 };

    case "START_PRACTICE":
      return { ...state, step: "letter-practice", currentAttemptResult: null };

    case "PRACTICE_COMPLETE":
      return {
        ...state,
        step: "letter-results",
        currentAttemptResult: action.payload,
        currentLetterAttempts: state.currentLetterAttempts + 1,
      };

    case "RETRY_PRACTICE":
      return { ...state, step: "letter-practice", currentAttemptResult: null };

    case "PROCEED_NEXT_LETTER": {
      const nextLetterIndex = state.currentLetterIndex + 1;
      return {
        ...state,
        step: "letter-demo",
        currentLetterIndex: nextLetterIndex,
        currentAttemptResult: null,
        currentLetterAttempts: 0,
      };
    }

    case "START_ASSESSMENT":
      return {
        ...state,
        step: "assessment-intro",
        assessmentLetters: action.assessmentLetters,
        currentAssessmentIndex: 0,
        assessmentResults: {},
        currentAssessmentResult: null,
        currentLetterAttempts: 0,
      };

    case "BEGIN_ASSESSMENT":
      return { ...state, step: "assessment-practice" };

    case "ASSESSMENT_ATTEMPT_COMPLETE": {
      const { letter, confidence } = action.payload;
      return {
        ...state,
        step: "assessment-results",
        currentAssessmentResult: action.payload,
        assessmentResults: { ...state.assessmentResults, [letter]: confidence },
      };
    }

    case "NEXT_ASSESSMENT_LETTER": {
      const nextIdx = state.currentAssessmentIndex + 1;
      if (nextIdx >= state.assessmentLetters.length) {
        // Compute score from collected results
        const results = state.assessmentResults;
        const letters = state.assessmentLetters;
        const total = letters.reduce((s, l) => s + (results[l] ?? 0), 0);
        const score = letters.length > 0 ? total / letters.length : 0;
        const passed = score >= 0.75;
        return {
          ...state,
          step: "assessment-complete",
          currentAssessmentResult: null,
          assessmentPassed: passed,
          assessmentScore: score,
        };
      }
      return {
        ...state,
        step: "assessment-practice",
        currentAssessmentIndex: nextIdx,
        currentAssessmentResult: null,
      };
    }

    case "FINISH_ASSESSMENT":
      return { ...state, step: "assessment-complete" };

    case "RETRY_ASSESSMENT":
      return {
        ...state,
        step: "assessment-practice",
        currentAssessmentIndex: 0,
        assessmentLetters: action.assessmentLetters,
        assessmentResults: {},
        currentAssessmentResult: null,
      };

    case "PROCEED_TO_SUB_LESSON_COMPLETE":
      return { ...state, step: "sub-lesson-complete" };

    default:
      return state;
  }
}

// ── Page ────────────────────────────────────────────────────────────────────

const MAX_RECORDING_TIME = 10;
const PRACTICE_STEPS: FlowStep[] = [
  "letter-practice",
  "review-practice",
  "assessment-practice",
];

export default function SubLessonPage() {
  const router = useRouter();
  const params = useParams<{ sublessonId: string }>();
  const subLessonId = params?.sublessonId ?? "";

  // Guard: redirect old single-letter bookmarks
  useEffect(() => {
    if (/^[a-z]$|^ng$/i.test(subLessonId) && !/^\d+-\d+$/.test(subLessonId)) {
      router.replace("/learner/learn/the-alphabet");
    }
  }, [subLessonId, router]);

  const subLesson = getSubLesson(subLessonId);

  // ── Reducer ──
  const [state, dispatch] = useReducer(
    flowReducer,
    initialFlowState(subLessonId),
  );

  // ── Recording ephemeral state (outside reducer for stable closures) ──
  const [recordingPhase, setRecordingPhase] = useState<RecordingPhase>("setup");
  const [countdown, setCountdown] = useState(3);
  const [recordingTime, setRecordingTime] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [capturedFrames, setCapturedFrames] = useState<
    { id: string; imageBase64: string }[]
  >([]);

  // ── Refs ──
  const capturedFramesRef = useRef(capturedFrames);
  const currentStepRef = useRef(state.step);
  const frameIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const assessmentSavedRef = useRef(false);
  const initializedRef = useRef(false);

  // Keep refs in sync
  useEffect(() => {
    capturedFramesRef.current = capturedFrames;
  }, [capturedFrames]);
  useEffect(() => {
    currentStepRef.current = state.step;
  }, [state.step]);

  // ── Hooks ──
  const {
    videoRef,
    canvasRef,
    state: cameraState,
    startCamera,
    stopCamera,
    startRecording,
    stopRecording,
    captureFrame,
  } = useCamera();
  const { analyzeMultipleFrames } = useAIAnalysis();

  // ── Expected-sign ref — stable getter for usePracticeSession ──
  const expectedSignRef = useRef<string>("");

  // Callback invoked by usePracticeSession when auto-detection completes.
  // recordLetterAttempt is already called inside the hook before this fires.
  const handleAutoDetectionComplete = useCallback(
    (result: ActiveAttemptResult) => {
      const activeStep = currentStepRef.current;
      console.log(`[Page] Dispatching ${activeStep} result for ${result.letter}`);
      setTimeout(() => {
        if (activeStep === "letter-practice")
          dispatch({ type: "PRACTICE_COMPLETE", payload: result });
        else if (activeStep === "review-practice")
          dispatch({ type: "REVIEW_ATTEMPT_COMPLETE", payload: result });
        else if (activeStep === "assessment-practice")
          dispatch({ type: "ASSESSMENT_ATTEMPT_COMPLETE", payload: result });
      }, 300);
    },
    // dispatch is stable; currentStepRef is a ref (no dep needed)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const practiceSession = usePracticeSession({
    videoRef,
    canvasRef,
    captureFrame,
    cameraState,
    getExpectedSign: () => expectedSignRef.current,
    onComplete: handleAutoDetectionComplete,
    analyzeMultipleFrames,
    subLessonId,
  });

  const startCameraRef = useRef(startCamera);
  const stopCameraRef = useRef(stopCamera);
  useEffect(() => {
    startCameraRef.current = startCamera;
  }, [startCamera]);
  useEffect(() => {
    stopCameraRef.current = stopCamera;
  }, [stopCamera]);

  // Keep expectedSignRef in sync with the current letter being practiced
  useEffect(() => {
    expectedSignRef.current = currentLetter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentLetterIndex, state.currentReviewIndex, state.currentAssessmentIndex, state.step]);

  // ── Initialize on mount ──
  useEffect(() => {
    if (!subLesson || initializedRef.current) return;
    initializedRef.current = true;

    let progress = getLessonProgress();
    let subLessonProgress = progress.subLessons[subLessonId];

    if (!subLessonProgress) {
      router.replace("/learner/learn/the-alphabet");
      return;
    }
    if (subLessonProgress.status === "locked") {
      router.replace("/learner/learn/the-alphabet");
      return;
    }

    const assessmentReady = isAssessmentStep(subLessonProgress.currentStep);
    if (subLessonProgress.status === "in-progress" && !assessmentReady) {
      resetSubLessonProgress(subLessonId);
      progress = getLessonProgress();
      subLessonProgress = progress.subLessons[subLessonId];
    }

    if (
      subLessonProgress?.currentStep &&
      isAssessmentStep(subLessonProgress.currentStep)
    ) {
      const shuffled = shuffleArray([...subLesson.letters]);
      dispatch({ type: "START_ASSESSMENT", assessmentLetters: shuffled });
      return;
    }

    const reviewLetters =
      subLesson.order > 0
        ? generateReviewSet(
            getCompletedSubLessonLetterScores(progress, subLessonId),
            8,
          )
        : [];

    dispatch({
      type: "INITIALIZE",
      payload: {
        subLessonProgress,
        reviewLetters,
        subLessonOrder: subLesson.order,
      },
    });
  }, [subLesson, subLessonId, router]);

  // ── Camera lifecycle ──
  useEffect(() => {
    if (PRACTICE_STEPS.includes(state.step)) {
      const letter = subLesson?.letters[
        state.step === "letter-practice" || state.step === "letter-results" || state.step === "letter-demo"
          ? state.currentLetterIndex
          : state.step === "review-practice" || state.step === "review-results"
            ? state.currentReviewIndex
            : state.currentAssessmentIndex
      ] ?? "";
      const def = getLetterDefinition(letter);
      const isVisual = def?.visualOnly ?? false;

      // Visual-only letters skip auto-detection; everything else starts monitoring
      setRecordingPhase(isVisual ? "setup" : "monitoring");
      setCountdown(3);
      setRecordingTime(0);
      setCapturedFrames([]);
      setAnalysisProgress(0);
      practiceSession.resetSession();
      startCameraRef.current();
      // startMonitoring() is triggered by the cameraState.isReady effect below
    } else {
      clearAllTimersImperative();
      practiceSession.stopSession();
      stopCameraRef.current();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step]);

  // ── Start auto-monitoring once the camera is ready ──
  useEffect(() => {
    if (
      cameraState.isReady &&
      PRACTICE_STEPS.includes(state.step) &&
      practiceSession.phase === "idle"
    ) {
      const letter = subLesson?.letters[
        state.step === "letter-practice" || state.step === "letter-results" || state.step === "letter-demo"
          ? state.currentLetterIndex
          : state.step === "review-practice" || state.step === "review-results"
            ? state.currentReviewIndex
            : state.currentAssessmentIndex
      ] ?? "";
      const def = getLetterDefinition(letter);
      if (!def?.visualOnly) {
        practiceSession.startMonitoring();
        console.log("[Page] Camera ready, auto-monitoring started for:", letter);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraState.isReady, state.step, practiceSession.phase]);

  // ── Sync recordingPhase from practiceSession.phase ──
  useEffect(() => {
    const phaseMap: Record<string, RecordingPhase> = {
      idle: "setup",
      monitoring: "monitoring",
      buffering: "signing",
      paused: "signing",
      analyzing: "analyzing",
      completed: "done",
      error: "setup",
    };
    const mapped = phaseMap[practiceSession.phase] as RecordingPhase | undefined;
    if (mapped) setRecordingPhase(mapped);
  }, [practiceSession.phase]);

  // ── Cleanup on unmount ──
  useEffect(() => {
    return () => {
      clearAllTimersImperative();
      practiceSession.stopSession();
      stopCameraRef.current();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Save assessment completion to localStorage once ──
  useEffect(() => {
    if (state.step === "assessment-complete" && !assessmentSavedRef.current) {
      assessmentSavedRef.current = true;
      completeSubLesson(
        subLessonId,
        state.assessmentScore,
        state.assessmentPassed,
        state.assessmentResults,
      );
      if (state.assessmentPassed) {
        unlockNextSubLesson(subLessonId);
      }
    }
  }, [
    state.step,
    state.assessmentScore,
    state.assessmentPassed,
    state.assessmentResults,
    subLessonId,
  ]);

  // ── Save current letter index for resume ──
  useEffect(() => {
    if (state.step === "assessment-intro" && subLessonId) {
      updateSubLessonProgress(subLessonId, {
        currentLetterIndex: 0,
        currentStep: "assessment-intro",
        status: "in-progress",
      });
    }
  }, [state.step, subLessonId]);

  const keepProgressRef = useRef(false);
  useEffect(() => {
    keepProgressRef.current =
      isAssessmentStep(state.step) ||
      state.step === "sub-lesson-complete" ||
      state.step === "already-completed";
  }, [state.step]);

  useEffect(() => {
    const handlePageHide = () => {
      if (!keepProgressRef.current) {
        resetSubLessonProgress(subLessonId);
      }
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      if (!keepProgressRef.current) {
        resetSubLessonProgress(subLessonId);
      }
    };
  }, [subLessonId]);

  // ── Timer helpers (imperative refs, no useCallback needed) ──
  function clearAllTimersImperative() {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }

  // ── Recording callbacks ──
  const handleStartRecording = useCallback(() => {
    if (!cameraState.isReady || recordingPhase !== "setup") return;
    setRecordingPhase("countdown");
    setCountdown(3);

    let count = 3;
    countdownTimerRef.current = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(countdownTimerRef.current!);
        countdownTimerRef.current = null;
        startActualRecording();
      }
    }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraState.isReady, recordingPhase]);

  const startActualRecording = useCallback(() => {
    setRecordingPhase("recording");
    setRecordingTime(0);
    setCapturedFrames([]);
    startRecording();

    let elapsed = 0;

    frameIntervalRef.current = setInterval(() => {
      const frame = captureFrame();
      if (frame) {
        setCapturedFrames((prev) => [
          ...prev,
          { id: `frame_${Date.now()}`, imageBase64: frame },
        ]);
      }
    }, 500);

    recordingTimerRef.current = setInterval(() => {
      elapsed++;
      setRecordingTime(elapsed);
      if (elapsed >= MAX_RECORDING_TIME) {
        clearInterval(recordingTimerRef.current!);
        recordingTimerRef.current = null;
        handleStopRecording();
      }
    }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startRecording, captureFrame]);

  const handleStopRecording = useCallback(async () => {
    // When auto-detection is active, delegate to the session hook for immediate analysis
    if (
      practiceSession.phase === "monitoring" ||
      practiceSession.phase === "buffering" ||
      practiceSession.phase === "paused"
    ) {
      practiceSession.stopSession();
      return;
    }

    // Manual recording path (fallback when not in auto-detection)
    clearAllTimersImperative();
    setRecordingPhase("analyzing");

    const activeStep = currentStepRef.current;
    const videoBlob = await stopRecording();
    void videoBlob; // video replay not used in inline flow

    const finalFrame = captureFrame();
    const allFrames = finalFrame
      ? [
          ...capturedFramesRef.current,
          { id: `frame_final_${Date.now()}`, imageBase64: finalFrame },
        ]
      : capturedFramesRef.current;

    const framesToAnalyze = allFrames.filter((_, i) => i % 2 === 0).slice(0, 5);
    setAnalysisProgress(20);

    let results: Awaited<ReturnType<typeof analyzeMultipleFrames>> = [];
    if (framesToAnalyze.length > 0) {
      results = await analyzeMultipleFrames(framesToAnalyze, currentLetter());
      setAnalysisProgress(80);
    }

    const best = getBestPrediction(results);
    const confidence = best?.confidence ?? 0;
    const detectedClass = best?.class ?? "No detection";
    const isMatch =
      detectedClass.toLowerCase() === currentLetter().toLowerCase();

    // Persist to localStorage
    recordLetterAttempt(subLessonId, currentLetter(), confidence, isMatch);

    const result: ActiveAttemptResult = {
      letter: currentLetter(),
      confidence,
      isMatch,
      detectedClass,
      aiResults: results,
      isVisualOnly: false,
    };

    setAnalysisProgress(100);
    setRecordingPhase("done");

    await new Promise((r) => setTimeout(r, 300));

    if (activeStep === "letter-practice")
      dispatch({ type: "PRACTICE_COMPLETE", payload: result });
    else if (activeStep === "review-practice")
      dispatch({ type: "REVIEW_ATTEMPT_COMPLETE", payload: result });
    else if (activeStep === "assessment-practice")
      dispatch({ type: "ASSESSMENT_ATTEMPT_COMPLETE", payload: result });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceSession, stopRecording, captureFrame, analyzeMultipleFrames, subLessonId]);

  const handleVisualOnlyConfirm = useCallback(() => {
    const activeStep = currentStepRef.current;
    const letter = currentLetter();
    recordLetterAttempt(subLessonId, letter, 0.75, true);
    const result: ActiveAttemptResult = {
      letter,
      confidence: 0.75,
      isMatch: true,
      detectedClass: letter,
      aiResults: [],
      isVisualOnly: true,
    };
    if (activeStep === "letter-practice")
      dispatch({ type: "PRACTICE_COMPLETE", payload: result });
    else if (activeStep === "assessment-practice")
      dispatch({ type: "ASSESSMENT_ATTEMPT_COMPLETE", payload: result });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subLessonId]);

  // ── Helpers to get current letter ──
  function currentLetter(): string {
    const step = currentStepRef.current;
    if (!subLesson) return "";
    if (
      step === "letter-practice" ||
      step === "letter-results" ||
      step === "letter-demo"
    ) {
      return subLesson.letters[state.currentLetterIndex] ?? "";
    }
    if (step === "review-practice" || step === "review-results") {
      return state.reviewLetters[state.currentReviewIndex] ?? "";
    }
    if (step === "assessment-practice" || step === "assessment-results") {
      return state.assessmentLetters[state.currentAssessmentIndex] ?? "";
    }
    return "";
  }

  // ── Navigation callbacks ──
  const handleProceedNextLetter = useCallback(() => {
    if (!subLesson) return;
    const nextIndex = state.currentLetterIndex + 1;
    if (nextIndex >= subLesson.letters.length) {
      // All letters done — go to assessment
      updateSubLessonProgress(subLessonId, {
        currentLetterIndex: 0,
        currentStep: "assessment-intro",
        status: "in-progress",
      });
      const shuffled = shuffleArray([...subLesson.letters]);
      dispatch({ type: "START_ASSESSMENT", assessmentLetters: shuffled });
    } else {
      dispatch({ type: "PROCEED_NEXT_LETTER" });
    }
  }, [subLesson, state.currentLetterIndex, subLessonId]);

  const handleLetterOverride = useCallback(() => {
    if (!subLesson) return;
    const letter = currentLetter();
    recordLetterAttempt(subLessonId, letter, 0.75, true);
    const nextIndex = state.currentLetterIndex + 1;
    if (nextIndex >= subLesson.letters.length) {
      updateSubLessonProgress(subLessonId, {
        currentLetterIndex: 0,
        currentStep: "assessment-intro",
        status: "in-progress",
      });
      const shuffled = shuffleArray([...subLesson.letters]);
      dispatch({ type: "START_ASSESSMENT", assessmentLetters: shuffled });
    } else {
      dispatch({ type: "PROCEED_NEXT_LETTER" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subLesson, state.currentLetterIndex, subLessonId]);

  const handleProceedToSubLessonComplete = useCallback(() => {
    dispatch({ type: "PROCEED_TO_SUB_LESSON_COMPLETE" });
  }, []);

  const handleRetryAssessment = useCallback(() => {
    if (!subLesson) return;
    assessmentSavedRef.current = false;
    const shuffled = shuffleArray([...subLesson.letters]);
    dispatch({ type: "RETRY_ASSESSMENT", assessmentLetters: shuffled });
  }, [subLesson]);

  const handleRestartForReview = useCallback(() => {
    if (!subLesson) return;
    const progress = getLessonProgress();
    const reviewLetters =
      subLesson.order > 0
        ? generateReviewSet(
            getCompletedSubLessonLetterScores(progress, subLessonId),
            8,
          )
        : [];
    dispatch({
      type: "RESTART_FOR_REVIEW",
      subLessonOrder: subLesson.order,
      reviewLetters,
    });
  }, [subLesson, subLessonId]);

  // ── Early return if no sub-lesson data ──
  if (!subLesson && state.step !== "loading") {
    return null;
  }

  // ── Shared camera props (passed to practice components) ──
  const cameraPracticeProps = {
    videoRef,
    canvasRef,
    cameraState,
    phase: recordingPhase,
    countdown,
    recordingTime,
    // During auto-detection, show the hook's frame count; otherwise show the manual capture count
    capturedFrameCount: practiceSession.frameCount || capturedFrames.length,
    analysisProgress,
    maxRecordingTime: MAX_RECORDING_TIME,
    onStartRecording: handleStartRecording,
    onStopRecording: handleStopRecording,
    onRetryCamera: () => startCameraRef.current(),
    onVisualOnlyConfirm: handleVisualOnlyConfirm,
    onExit: () => router.push("/learner/learn/the-alphabet"),
  };

  // ── Render ──

  if (state.step === "loading") {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={48}
            className="text-amber-400 mx-auto mb-4 animate-spin"
          />
          <p className="text-white">Loading sub-lesson...</p>
        </div>
      </div>
    );
  }

  if (state.step === "already-completed") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-900 via-gray-900 to-gray-900 flex flex-col">
        <header className="px-4 pt-4 pb-2">
          <Link href="/learner/learn/the-alphabet">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="w-24 h-24 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Trophy size={44} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Sub-lesson {subLesson?.number} Complete!
            </h1>
            <p className="text-gray-400 mb-2">
              You&apos;ve already mastered{" "}
              <span className="text-white font-semibold">
                {subLesson?.letters.join(", ")}
              </span>
            </p>
            <p className="text-gray-500 text-sm mb-8">
              You can practice again or continue to the next sub-lesson.
            </p>
            <div className="space-y-3 max-w-xs mx-auto">
              {(() => {
                const next = getNextSubLesson(subLessonId);
                return next ? (
                  <Link href={`/learner/learn/the-alphabet/${next.id}`}>
                    <button className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2">
                      <ArrowRight size={20} />
                      Continue to {next.number}
                    </button>
                  </Link>
                ) : (
                  <Link href="/learner/learn/the-alphabet/final-assessment">
                    <button className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2">
                      <Star size={20} />
                      Take Final Assessment
                    </button>
                  </Link>
                );
              })()}
              <button
                onClick={handleRestartForReview}
                className="w-full py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} />
                Practice Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state.step === "review-intro") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-gray-900 to-gray-900 flex flex-col">
        <header className="px-4 pt-4 pb-2">
          <Link href="/learner/learn/the-alphabet">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center mx-auto mb-6">
              <BookOpen size={36} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Quick Review</h2>
            <p className="text-gray-400 mb-2">
              Before learning new signs, let&apos;s warm up with some letters
              from previous sub-lessons.
            </p>
            <p className="text-gray-500 text-sm mb-8">
              {state.reviewLetters.length} letters selected based on your
              performance.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {state.reviewLetters.map((l) => (
                <span
                  key={l}
                  className="w-10 h-10 rounded-full bg-blue-500/30 border border-blue-400 text-blue-300 font-bold flex items-center justify-center"
                >
                  {l}
                </span>
              ))}
            </div>
            <button
              onClick={() => dispatch({ type: "START_REVIEW" })}
              className="w-full max-w-xs py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2 mx-auto"
            >
              <ArrowRight size={20} />
              Start Review
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.step === "review-practice" || state.step === "review-results") {
    return (
      <ReviewSession
        reviewLetters={state.reviewLetters}
        currentIndex={state.currentReviewIndex}
        currentResult={
          state.step === "review-results" ? state.currentReviewResult : null
        }
        {...cameraPracticeProps}
        onNextLetter={() => dispatch({ type: "NEXT_REVIEW_LETTER" })}
      />
    );
  }

  if (state.step === "review-complete") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-gray-900 to-gray-900 flex flex-col items-center justify-center px-6">
        <div className="text-center">
          <CheckCircle size={60} className="text-blue-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">
            Review Complete!
          </h2>
          <p className="text-gray-400 mb-8">
            Great warm-up! Now let&apos;s learn some new signs.
          </p>
          <button
            onClick={() => dispatch({ type: "PROCEED_TO_LETTER_DEMO" })}
            className="w-full max-w-xs py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
          >
            <ArrowRight size={20} />
            Learn New Signs
          </button>
        </div>
      </div>
    );
  }

  if (state.step === "letter-demo") {
    const letter = subLesson!.letters[state.currentLetterIndex] ?? "";
    const definition = getLetterDefinition(letter);
    if (!definition) return null;
    return (
      <div>
        <div className="px-4 pt-4 pb-0 bg-gray-900 absolute top-0 left-0 right-0 z-10">
          <Link href="/learner/learn/the-alphabet">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
        </div>
        <LetterDemo
          definition={definition}
          letterIndex={state.currentLetterIndex}
          totalLetters={subLesson!.letters.length}
          subLessonNumber={subLesson!.number}
          onStartPractice={() => dispatch({ type: "START_PRACTICE" })}
          lessonType="alphabet"
        />
      </div>
    );
  }

  if (state.step === "letter-practice") {
    const letter = subLesson!.letters[state.currentLetterIndex] ?? "";
    const definition = getLetterDefinition(letter);
    return (
      <LetterPractice
        letter={letter}
        isVisualOnly={definition?.visualOnly ?? false}
        {...cameraPracticeProps}
      />
    );
  }

  if (state.step === "letter-results") {
    const letter = subLesson!.letters[state.currentLetterIndex] ?? "";
    const isLast = state.currentLetterIndex >= subLesson!.letters.length - 1;
    const attemptResult = state.currentAttemptResult ?? {
      letter,
      confidence: 0,
      isMatch: false,
      detectedClass: "No detection",
      aiResults: [],
      isVisualOnly: false,
    };
    const canProceed = attemptResult.isVisualOnly || attemptResult.confidence >= 0.75;
    return (
      <LetterResults
        result={attemptResult}
        context="lesson"
        isLastInSequence={isLast}
        onProceed={handleProceedNextLetter}
        onRetry={() => dispatch({ type: "RETRY_PRACTICE" })}
        letterAttempts={state.currentLetterAttempts}
        canProceed={canProceed}
        onOverride={handleLetterOverride}
      />
    );
  }

  if (state.step === "assessment-intro") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-900 via-gray-900 to-gray-900 flex flex-col">
        <header className="px-4 pt-4 pb-2">
          <Link href="/learner/learn/the-alphabet">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-purple-500 flex items-center justify-center mx-auto mb-6">
              <Star size={36} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Sub-lesson Assessment
            </h2>
            <p className="text-gray-400 mb-2">
              Sign each letter to test what you&apos;ve learned. You need{" "}
              <span className="text-purple-300 font-semibold">75%</span> to
              pass.
            </p>
            <p className="text-gray-500 text-sm mb-6">
              {state.assessmentLetters.length} letters in random order
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {state.assessmentLetters.map((l) => (
                <span
                  key={l}
                  className="w-10 h-10 rounded-full bg-purple-500/30 border border-purple-400 text-purple-300 font-bold flex items-center justify-center"
                >
                  {l}
                </span>
              ))}
            </div>
            <button
              onClick={() => dispatch({ type: "BEGIN_ASSESSMENT" })}
              className="w-full max-w-xs py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold rounded-2xl shadow-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 mx-auto"
            >
              <ArrowRight size={20} />
              Begin Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (
    state.step === "assessment-practice" ||
    state.step === "assessment-results"
  ) {
    return (
      <AssessmentStep
        assessmentLetters={state.assessmentLetters}
        currentIndex={state.currentAssessmentIndex}
        currentResult={
          state.step === "assessment-results"
            ? state.currentAssessmentResult
            : null
        }
        {...cameraPracticeProps}
        onNextLetter={() => dispatch({ type: "NEXT_ASSESSMENT_LETTER" })}
      />
    );
  }

  if (state.step === "assessment-complete") {
    const percent = Math.round(state.assessmentScore * 100);
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 flex flex-col">
        <header className="px-4 pt-4 pb-2">
          <Link href="/learner/learn/the-alphabet">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-6 shadow-2xl w-full max-w-sm">
            <div className="text-center mb-6">
              <div
                className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg ${
                  state.assessmentPassed
                    ? "bg-gradient-to-br from-green-400 to-green-600"
                    : "bg-gradient-to-br from-red-400 to-red-600"
                }`}
              >
                {state.assessmentPassed ? (
                  <CheckCircle size={40} className="text-white" />
                ) : (
                  <XCircle size={40} className="text-white" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                {state.assessmentPassed ? "Passed!" : "Not Quite"}
              </h2>
              <p className="text-gray-500 text-sm">
                {state.assessmentPassed
                  ? `You scored ${percent}% — excellent work!`
                  : `You scored ${percent}% — you need 75% to pass.`}
              </p>
            </div>

            {/* Score bar */}
            <div className="mb-6">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Score</span>
                <span
                  className={
                    state.assessmentPassed
                      ? "text-green-600 font-bold"
                      : "text-red-500 font-bold"
                  }
                >
                  {percent}%
                </span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    state.assessmentPassed ? "bg-green-500" : "bg-red-500"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0%</span>
                <span className="text-gray-600">75% required</span>
                <span>100%</span>
              </div>
            </div>

            <div className="space-y-3">
              {state.assessmentPassed ? (
                <button
                  onClick={handleProceedToSubLessonComplete}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowRight size={20} />
                  Continue
                </button>
              ) : (
                <button
                  onClick={handleRetryAssessment}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold rounded-2xl shadow-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw size={20} />
                  Retry Assessment
                </button>
              )}
              <Link href="/learner/learn/the-alphabet">
                <button className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors">
                  Back to Lesson Map
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state.step === "sub-lesson-complete") {
    const nextSL = getNextSubLesson(subLessonId);
    const allDone = areAllSubLessonsComplete(getLessonProgress());

    return (
      <div className="min-h-screen bg-gradient-to-b from-green-900 via-gray-900 to-gray-900 flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="relative mb-6">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mx-auto shadow-2xl">
              <Trophy size={52} className="text-white" />
            </div>
            <div className="absolute -top-1 -right-1 left-0 right-0 flex justify-center">
              <span className="text-3xl">🎉</span>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            Sub-lesson {subLesson?.number} Complete!
          </h1>
          <p className="text-green-300 font-semibold mb-1">
            {subLesson?.letters.join(" · ")}
          </p>
          <p className="text-gray-400 text-sm mb-8">
            You&apos;ve mastered the{" "}
            <span className="text-white font-semibold">
              {subLesson?.family}
            </span>{" "}
            signs.
            {nextSL ? " Keep going!" : " You've completed all sub-lessons!"}
          </p>

          <div className="space-y-3">
            {allDone ? (
              <Link href="/learner/learn/the-alphabet/final-assessment">
                <button className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold rounded-2xl shadow-lg hover:from-amber-600 hover:to-amber-700 transition-all flex items-center justify-center gap-2">
                  <Star size={20} />
                  Take Final Assessment
                </button>
              </Link>
            ) : nextSL ? (
              <Link href={`/learner/learn/the-alphabet/${nextSL.id}`}>
                <button className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2">
                  <ArrowRight size={20} />
                  Next: Sub-lesson {nextSL.number}
                </button>
              </Link>
            ) : null}

            <Link href="/learner/learn/the-alphabet">
              <button className="w-full py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors">
                Back to Lesson Map
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
