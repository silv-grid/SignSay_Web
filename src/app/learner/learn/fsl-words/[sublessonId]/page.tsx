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
import type { RecordingPhase as RecordingPhaseType } from "@/components/lessons/letter-practice";
import {
  getWordSubLesson,
  getWordDefinition,
  getNextWordSubLesson,
  wordLesson,
} from "@/lib/constants/word-lessons";
import {
  getWordLessonProgress,
  getCompletedWordSubLessonLetterScores,
  generateWordReviewSet,
  shuffleArray,
  recordWordAttempt,
  completeWordSubLesson,
  unlockNextWordSubLesson,
  areAllWordSubLessonsComplete,
  updateWordSubLessonProgress,
  resetWordSubLessonProgress,
  type FlowStep,
  type ActiveAttemptResult,
  type SubLessonProgress,
} from "@/lib/word-lesson-progress";
import type { AIResult } from "@/lib/session";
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
  currentLetterIndex: number;
  currentAttemptResult: ActiveAttemptResult | null;
  currentLetterAttempts: number;
  reviewLetters: string[];
  currentReviewIndex: number;
  currentReviewResult: ActiveAttemptResult | null;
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
      const { subLessonProgress, reviewLetters, subLessonOrder } = action.payload;
      const { status, reviewCompleted } = subLessonProgress;

      if (status === "completed") {
        return { ...state, step: "already-completed", reviewLetters };
      }
      if (status === "locked") return state;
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

    case "RESTART_FOR_REVIEW":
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

    case "START_REVIEW":
      return { ...state, step: "review-practice", currentReviewIndex: 0, currentReviewResult: null };

    case "REVIEW_ATTEMPT_COMPLETE":
      return { ...state, step: "review-results", currentReviewResult: action.payload };

    case "NEXT_REVIEW_LETTER": {
      const nextIndex = state.currentReviewIndex + 1;
      if (nextIndex >= state.reviewLetters.length) {
        return { ...state, step: "review-complete", currentReviewResult: null };
      }
      return { ...state, step: "review-practice", currentReviewIndex: nextIndex, currentReviewResult: null };
    }

    case "PROCEED_TO_LETTER_DEMO":
      return { ...state, step: "letter-demo", currentAttemptResult: null, currentLetterAttempts: 0 };

    case "START_PRACTICE":
      return { ...state, step: "letter-practice", currentAttemptResult: null };

    case "PRACTICE_COMPLETE":
      return { ...state, step: "letter-results", currentAttemptResult: action.payload, currentLetterAttempts: state.currentLetterAttempts + 1 };

    case "RETRY_PRACTICE":
      return { ...state, step: "letter-practice", currentAttemptResult: null };

    case "PROCEED_NEXT_LETTER":
      return {
        ...state,
        step: "letter-demo",
        currentLetterIndex: state.currentLetterIndex + 1,
        currentAttemptResult: null,
        currentLetterAttempts: 0,
      };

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
        const results = state.assessmentResults;
        const letters = state.assessmentLetters;
        const total = letters.reduce((s, l) => s + (results[l] ?? 0), 0);
        const score = letters.length > 0 ? total / letters.length : 0;
        return {
          ...state,
          step: "assessment-complete",
          currentAssessmentResult: null,
          assessmentPassed: score >= 0.75,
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

export default function WordSubLessonPage() {
  const router = useRouter();
  const params = useParams<{ sublessonId: string }>();
  const subLessonId = params?.sublessonId ?? "";

  useEffect(() => {
    if (!/^\d+-\d+$/.test(subLessonId)) {
      router.replace("/learner/learn/fsl-words");
    }
  }, [subLessonId, router]);

  const subLesson = getWordSubLesson(subLessonId);

  const [state, dispatch] = useReducer(flowReducer, initialFlowState(subLessonId));

  const [recordingPhase, setRecordingPhase] = useState<RecordingPhase>("setup");
  const [countdown, setCountdown] = useState(3);
  const [recordingTime, setRecordingTime] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [capturedFrames, setCapturedFrames] = useState<{ id: string; imageBase64: string }[]>([]);

  const capturedFramesRef = useRef(capturedFrames);
  const currentStepRef = useRef(state.step);
  const frameIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const assessmentSavedRef = useRef(false);
  const initializedRef = useRef(false);

  useEffect(() => { capturedFramesRef.current = capturedFrames; }, [capturedFrames]);
  useEffect(() => { currentStepRef.current = state.step; }, [state.step]);

  const {
    videoRef, canvasRef, state: cameraState,
    startCamera, stopCamera, startRecording, stopRecording, captureFrame,
  } = useCamera();
  const { analyzeSequence } = useAIAnalysis();

  // ── Stable getter for usePracticeSession ──
  const expectedWordRef = useRef<string>("");

  // Wrap analyzeSequence to match the analyzeMultipleFrames signature expected by the hook
  const analyzeFramesForSession = useCallback(
    async (frames: { id: string; imageBase64: string }[], sign: string) => {
      const result = await analyzeSequence(frames, sign);
      return result ? [result] : [];
    },
    [analyzeSequence],
  );

  const handleAutoDetectionComplete = useCallback(
    (result: ActiveAttemptResult) => {
      const activeStep = currentStepRef.current;
      console.log(`[WordPage] Dispatching ${activeStep} result for ${result.letter}`);
      setTimeout(() => {
        if (activeStep === "letter-practice")
          dispatch({ type: "PRACTICE_COMPLETE", payload: result });
        else if (activeStep === "review-practice")
          dispatch({ type: "REVIEW_ATTEMPT_COMPLETE", payload: result });
        else if (activeStep === "assessment-practice")
          dispatch({ type: "ASSESSMENT_ATTEMPT_COMPLETE", payload: result });
      }, 300);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const practiceSession = usePracticeSession({
    videoRef,
    canvasRef,
    captureFrame,
    cameraState,
    getExpectedSign: () => expectedWordRef.current,
    onComplete: handleAutoDetectionComplete,
    analyzeMultipleFrames: analyzeFramesForSession,
    subLessonId,
    subsampleFrames: false, // send all frames to the Keras sequence model
  });

  const startCameraRef = useRef(startCamera);
  const stopCameraRef = useRef(stopCamera);
  useEffect(() => { startCameraRef.current = startCamera; }, [startCamera]);
  useEffect(() => { stopCameraRef.current = stopCamera; }, [stopCamera]);

  // Keep expectedWordRef in sync with the current word being practiced
  useEffect(() => {
    expectedWordRef.current = currentWord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentLetterIndex, state.currentReviewIndex, state.currentAssessmentIndex, state.step]);

  // ── Initialize ──
  useEffect(() => {
    if (!subLesson || initializedRef.current) return;
    initializedRef.current = true;

    let progress = getWordLessonProgress();
    let subLessonProgress = progress.subLessons[subLessonId];

    if (!subLessonProgress) {
      router.replace("/learner/learn/fsl-words");
      return;
    }
    if (subLessonProgress.status === "locked") {
      router.replace("/learner/learn/fsl-words");
      return;
    }

    const assessmentReady = isAssessmentStep(subLessonProgress.currentStep);
    if (subLessonProgress.status === "in-progress" && !assessmentReady) {
      resetWordSubLessonProgress(subLessonId);
      progress = getWordLessonProgress();
      subLessonProgress = progress.subLessons[subLessonId];
    }

    if (subLessonProgress?.currentStep && isAssessmentStep(subLessonProgress.currentStep)) {
      const shuffled = shuffleArray([...subLesson.letters]);
      dispatch({ type: "START_ASSESSMENT", assessmentLetters: shuffled });
      return;
    }

    const reviewLetters =
      subLesson.order > 0
        ? generateWordReviewSet(
            getCompletedWordSubLessonLetterScores(progress, subLessonId),
            8,
          )
        : [];

    dispatch({
      type: "INITIALIZE",
      payload: { subLessonProgress, reviewLetters, subLessonOrder: subLesson.order },
    });
  }, [subLesson, subLessonId, router]);

  // ── Camera lifecycle ──
  useEffect(() => {
    if (PRACTICE_STEPS.includes(state.step)) {
      setRecordingPhase("monitoring");
      setCountdown(3);
      setRecordingTime(0);
      setCapturedFrames([]);
      setAnalysisProgress(0);
      practiceSession.resetSession();
      startCameraRef.current();
      // startMonitoring() fires via the cameraState.isReady effect below
    } else {
      clearAllTimersImperative();
      practiceSession.stopSession();
      stopCameraRef.current();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step]);

  // ── Start auto-monitoring once camera is ready ──
  useEffect(() => {
    if (
      cameraState.isReady &&
      PRACTICE_STEPS.includes(state.step) &&
      practiceSession.phase === "idle"
    ) {
      practiceSession.startMonitoring();
      console.log("[WordPage] Camera ready, auto-monitoring started for:", currentWord());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraState.isReady, state.step, practiceSession.phase]);

  // ── Sync recordingPhase from practiceSession.phase ──
  useEffect(() => {
    const phaseMap: Record<string, RecordingPhaseType> = {
      idle: "setup",
      monitoring: "monitoring",
      buffering: "signing",
      paused: "signing",
      analyzing: "analyzing",
      completed: "done",
      error: "setup",
    };
    const mapped = phaseMap[practiceSession.phase] as RecordingPhaseType | undefined;
    if (mapped) setRecordingPhase(mapped);
  }, [practiceSession.phase]);

  useEffect(() => {
    return () => {
      clearAllTimersImperative();
      practiceSession.stopSession();
      stopCameraRef.current();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Save assessment completion ──
  useEffect(() => {
    if (state.step === "assessment-complete" && !assessmentSavedRef.current) {
      assessmentSavedRef.current = true;
      completeWordSubLesson(
        subLessonId,
        state.assessmentScore,
        state.assessmentPassed,
        state.assessmentResults,
      );
      if (state.assessmentPassed) {
        unlockNextWordSubLesson(subLessonId);
      }
    }
  }, [state.step, state.assessmentScore, state.assessmentPassed, state.assessmentResults, subLessonId]);

  useEffect(() => {
    if (state.step === "assessment-intro" && subLessonId) {
      updateWordSubLessonProgress(subLessonId, {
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
      if (!keepProgressRef.current) resetWordSubLessonProgress(subLessonId);
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      if (!keepProgressRef.current) resetWordSubLessonProgress(subLessonId);
    };
  }, [subLessonId]);

  function clearAllTimersImperative() {
    if (frameIntervalRef.current) { clearInterval(frameIntervalRef.current); frameIntervalRef.current = null; }
    if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
    if (countdownTimerRef.current) { clearInterval(countdownTimerRef.current); countdownTimerRef.current = null; }
  }

  // ── Current word helper ──
  function currentWord(): string {
    const step = currentStepRef.current;
    if (!subLesson) return "";
    if (step === "letter-practice" || step === "letter-results" || step === "letter-demo") {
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

  // ── Recording ──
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
    // Delegate to auto-detection hook for immediate analysis
    if (
      practiceSession.phase === "monitoring" ||
      practiceSession.phase === "buffering" ||
      practiceSession.phase === "paused"
    ) {
      practiceSession.stopSession();
      return;
    }

    // Manual recording fallback
    clearAllTimersImperative();
    setRecordingPhase("analyzing");

    const activeStep = currentStepRef.current;
    const videoBlob = await stopRecording();
    void videoBlob;

    const finalFrame = captureFrame();
    const allFrames = finalFrame
      ? [...capturedFramesRef.current, { id: `frame_final_${Date.now()}`, imageBase64: finalFrame }]
      : capturedFramesRef.current;

    // Send ALL frames to the Keras sequence endpoint (no filtering)
    const framesToAnalyze = allFrames;
    setAnalysisProgress(20);

    let seqResult: AIResult | null = null;
    if (framesToAnalyze.length > 0) {
      seqResult = await analyzeSequence(framesToAnalyze, currentWord());
      setAnalysisProgress(80);
    }

    const best = seqResult?.topPrediction ?? null;
    const confidence = best?.confidence ?? 0;
    const detectedClass = best?.class ?? "No detection";
    const isMatch = detectedClass.trim().toUpperCase() === currentWord().trim().toUpperCase();

    recordWordAttempt(subLessonId, currentWord(), confidence, isMatch);

    const result: ActiveAttemptResult = {
      letter: currentWord(),
      confidence,
      isMatch,
      detectedClass,
      aiResults: seqResult ? [seqResult] : [],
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
  }, [practiceSession, stopRecording, captureFrame, analyzeSequence, subLessonId]);

  const handleVisualOnlyConfirm = useCallback(() => {
    // Word signs are never visual-only — this handler is a safety fallback
    const activeStep = currentStepRef.current;
    const word = currentWord();
    recordWordAttempt(subLessonId, word, 0.75, true);
    const result: ActiveAttemptResult = {
      letter: word,
      confidence: 0.75,
      isMatch: true,
      detectedClass: word,
      aiResults: [],
      isVisualOnly: true,
    };
    if (activeStep === "letter-practice")
      dispatch({ type: "PRACTICE_COMPLETE", payload: result });
    else if (activeStep === "assessment-practice")
      dispatch({ type: "ASSESSMENT_ATTEMPT_COMPLETE", payload: result });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subLessonId]);

  // ── Navigation ──
  const handleProceedNextLetter = useCallback(() => {
    if (!subLesson) return;
    const nextIndex = state.currentLetterIndex + 1;
    if (nextIndex >= subLesson.letters.length) {
      updateWordSubLessonProgress(subLessonId, {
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
    const word = currentWord();
    recordWordAttempt(subLessonId, word, 0.75, true);
    const nextIndex = state.currentLetterIndex + 1;
    if (nextIndex >= subLesson.letters.length) {
      updateWordSubLessonProgress(subLessonId, {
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
    const progress = getWordLessonProgress();
    const reviewLetters =
      subLesson.order > 0
        ? generateWordReviewSet(
            getCompletedWordSubLessonLetterScores(progress, subLessonId),
            8,
          )
        : [];
    dispatch({
      type: "RESTART_FOR_REVIEW",
      subLessonOrder: subLesson.order,
      reviewLetters,
    });
  }, [subLesson, subLessonId]);

  if (!subLesson && state.step !== "loading") return null;

  const cameraPracticeProps = {
    videoRef,
    canvasRef,
    cameraState,
    phase: recordingPhase,
    countdown,
    recordingTime,
    capturedFrameCount: practiceSession.frameCount || capturedFrames.length,
    analysisProgress,
    maxRecordingTime: MAX_RECORDING_TIME,
    onStartRecording: handleStartRecording,
    onStopRecording: handleStopRecording,
    onRetryCamera: () => startCameraRef.current(),
    onVisualOnlyConfirm: handleVisualOnlyConfirm,
    onExit: () => router.push("/learner/learn/fsl-words"),
  };

  // ── Render ──

  if (state.step === "loading") {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="text-blue-400 mx-auto mb-4 animate-spin" />
          <p className="text-white">Loading sub-lesson...</p>
        </div>
      </div>
    );
  }

  if (state.step === "already-completed") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-gray-900 to-gray-900 flex flex-col">
        <header className="px-4 pt-4 pb-2">
          <Link href="/learner/learn/fsl-words">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Trophy size={44} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Sub-lesson {subLesson?.number} Complete!
            </h1>
            <p className="text-gray-400 mb-2">
              You&apos;ve already mastered{" "}
              <span className="text-white font-semibold">
                {subLesson?.title}
              </span>
            </p>
            <p className="text-gray-500 text-sm mb-8">
              You can practice again or continue to the next sub-lesson.
            </p>
            <div className="space-y-3 max-w-xs mx-auto">
              {(() => {
                const next = getNextWordSubLesson(subLessonId);
                return next ? (
                  <Link href={`/learner/learn/fsl-words/${next.id}`}>
                    <button className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2">
                      <ArrowRight size={20} />
                      Continue to {next.number}
                    </button>
                  </Link>
                ) : (
                  <Link href="/learner/learn/fsl-words">
                    <button className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2">
                      <Star size={20} />
                      View All Word Lessons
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
          <Link href="/learner/learn/fsl-words">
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
              Before learning new signs, let&apos;s warm up with some words from previous sub-lessons.
            </p>
            <p className="text-gray-500 text-sm mb-8">
              {state.reviewLetters.length} words selected based on your performance.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {state.reviewLetters.map((l) => (
                <span
                  key={l}
                  className="px-3 py-1 rounded-full bg-blue-500/30 border border-blue-400 text-blue-300 text-sm font-bold"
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
        currentResult={state.step === "review-results" ? state.currentReviewResult : null}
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
          <h2 className="text-2xl font-bold text-white mb-2">Review Complete!</h2>
          <p className="text-gray-400 mb-8">
            Great warm-up! Now let&apos;s learn some new word signs.
          </p>
          <button
            onClick={() => dispatch({ type: "PROCEED_TO_LETTER_DEMO" })}
            className="w-full max-w-xs py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
          >
            <ArrowRight size={20} />
            Learn New Signs
          </button>
        </div>
      </div>
    );
  }

  if (state.step === "letter-demo") {
    const word = subLesson!.letters[state.currentLetterIndex] ?? "";
    const definition = getWordDefinition(word);
    if (!definition) return null;
    return (
      <div>
        <div className="px-4 pt-4 pb-0 bg-gray-900 absolute top-0 left-0 right-0 z-10">
          <Link href="/learner/learn/fsl-words">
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
          lessonType="words"
        />
      </div>
    );
  }

  if (state.step === "letter-practice") {
    const word = subLesson!.letters[state.currentLetterIndex] ?? "";
    return (
      <LetterPractice
        letter={word}
        isVisualOnly={false}
        {...cameraPracticeProps}
      />
    );
  }

  if (state.step === "letter-results") {
    const word = subLesson!.letters[state.currentLetterIndex] ?? "";
    const isLast = state.currentLetterIndex >= subLesson!.letters.length - 1;
    const attemptResult = state.currentAttemptResult ?? {
      letter: word,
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
          <Link href="/learner/learn/fsl-words">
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
            <h2 className="text-2xl font-bold text-white mb-2">Sub-lesson Assessment</h2>
            <p className="text-gray-400 mb-2">
              Sign each word to test what you&apos;ve learned. You need{" "}
              <span className="text-purple-300 font-semibold">75%</span> to pass.
            </p>
            <p className="text-gray-500 text-sm mb-6">
              {state.assessmentLetters.length} words in random order
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {state.assessmentLetters.map((l) => (
                <span
                  key={l}
                  className="px-3 py-1 rounded-full bg-purple-500/30 border border-purple-400 text-purple-300 text-sm font-bold"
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

  if (state.step === "assessment-practice" || state.step === "assessment-results") {
    return (
      <AssessmentStep
        assessmentLetters={state.assessmentLetters}
        currentIndex={state.currentAssessmentIndex}
        currentResult={state.step === "assessment-results" ? state.currentAssessmentResult : null}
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
          <Link href="/learner/learn/fsl-words">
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
                    ? "bg-gradient-to-br from-blue-400 to-blue-600"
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

            <div className="mb-6">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Score</span>
                <span className={state.assessmentPassed ? "text-blue-600 font-bold" : "text-red-500 font-bold"}>
                  {percent}%
                </span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${state.assessmentPassed ? "bg-blue-500" : "bg-red-500"}`}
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
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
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
              <Link href="/learner/learn/fsl-words">
                <button className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors">
                  Back to Word Lessons
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state.step === "sub-lesson-complete") {
    const nextSL = getNextWordSubLesson(subLessonId);
    const allDone = areAllWordSubLessonsComplete(getWordLessonProgress());

    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-gray-900 to-gray-900 flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <div className="relative mb-6">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto shadow-2xl">
              <Trophy size={52} className="text-white" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            Sub-lesson {subLesson?.number} Complete!
          </h1>
          <p className="text-blue-300 font-semibold mb-1">{subLesson?.title}</p>
          <p className="text-gray-400 text-sm mb-8">
            You&apos;ve mastered the{" "}
            <span className="text-white font-semibold">{subLesson?.family}</span> signs.
            {nextSL ? " Keep going!" : " You've completed all word lessons!"}
          </p>

          <div className="space-y-3">
            {allDone ? (
              <Link href="/learner/learn/fsl-words">
                <button className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2">
                  <Star size={20} />
                  All Word Lessons Complete!
                </button>
              </Link>
            ) : nextSL ? (
              <Link href={`/learner/learn/fsl-words/${nextSL.id}`}>
                <button className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2">
                  <ArrowRight size={20} />
                  Next: {nextSL.title}
                </button>
              </Link>
            ) : null}

            <Link href="/learner/learn/fsl-words">
              <button className="w-full py-3 bg-white/10 text-white font-semibold rounded-xl hover:bg-white/20 transition-colors">
                Back to Word Lessons
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
