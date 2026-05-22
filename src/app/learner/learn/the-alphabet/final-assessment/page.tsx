"use client";

import { useReducer, useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Star,
  ArrowRight,
  CheckCircle,
  XCircle,
  Loader2,
  RefreshCw,
  Award,
} from "lucide-react";

import { useCamera } from "@/lib/hooks/useCamera";
import { useAIAnalysis, getBestPrediction } from "@/lib/hooks/useAIAnalysis";
import { usePracticeSession } from "@/lib/hooks/usePracticeSession";
import type { RecordingPhase as RecordingPhaseType } from "@/components/lessons/letter-practice";
import { getAllLetters, getLetterDefinition, alphabetLesson } from "@/lib/constants/lessons";
import {
  getLessonProgress,
  areAllSubLessonsComplete,
  getAllLetterScores,
  shuffleArray,
  recordLetterAttempt,
  recordFinalAssessment,
  type ActiveAttemptResult,
} from "@/lib/lesson-progress";
import { LetterPractice, type RecordingPhase } from "@/components/lessons/letter-practice";
import { LetterResults } from "@/components/lessons/letter-results";

type AssessmentStep = "guard" | "intro" | "practice" | "results" | "complete";

interface PageState {
  step: AssessmentStep;
  letters: string[];
  currentIndex: number;
  results: Record<string, number>;
  currentResult: ActiveAttemptResult | null;
  finalScore: number;
  passed: boolean;
}

type PageAction =
  | { type: "START"; letters: string[] }
  | { type: "ATTEMPT_COMPLETE"; payload: ActiveAttemptResult }
  | { type: "NEXT_LETTER" }
  | { type: "RETRY"; letters: string[] };

function reducer(state: PageState, action: PageAction): PageState {
  switch (action.type) {
    case "START":
      return { ...state, step: "practice", letters: action.letters, currentIndex: 0, results: {}, currentResult: null };

    case "ATTEMPT_COMPLETE":
      return {
        ...state,
        step: "results",
        currentResult: action.payload,
        results: { ...state.results, [action.payload.letter]: action.payload.confidence },
      };

    case "NEXT_LETTER": {
      const nextIdx = state.currentIndex + 1;
      if (nextIdx >= state.letters.length) {
        const total = state.letters.reduce((s, l) => s + (state.results[l] ?? 0), 0);
        const score = state.letters.length > 0 ? total / state.letters.length : 0;
        const passed = score >= 0.7;
        return { ...state, step: "complete", currentResult: null, finalScore: score, passed };
      }
      return { ...state, step: "practice", currentIndex: nextIdx, currentResult: null };
    }

    case "RETRY":
      return { ...state, step: "practice", letters: action.letters, currentIndex: 0, results: {}, currentResult: null, finalScore: 0, passed: false };

    default:
      return state;
  }
}

const MAX_RECORDING_TIME = 10;

export default function FinalAssessmentPage() {
  const router = useRouter();

  const [state, dispatch] = useReducer(reducer, {
    step: "guard",
    letters: [],
    currentIndex: 0,
    results: {},
    currentResult: null,
    finalScore: 0,
    passed: false,
  });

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
  const finalSavedRef = useRef(false);
  const initializedRef = useRef(false);

  useEffect(() => { capturedFramesRef.current = capturedFrames; }, [capturedFrames]);
  useEffect(() => { currentStepRef.current = state.step; }, [state.step]);

  const { videoRef, canvasRef, state: cameraState, startCamera, stopCamera, startRecording, stopRecording, captureFrame } = useCamera();
  const { analyzeMultipleFrames } = useAIAnalysis();

  const startCameraRef = useRef(startCamera);
  const stopCameraRef = useRef(stopCamera);
  useEffect(() => { startCameraRef.current = startCamera; }, [startCamera]);
  useEffect(() => { stopCameraRef.current = stopCamera; }, [stopCamera]);

  // ── Auto-detection session ──
  const currentLetterRef = useRef<string>("");
  useEffect(() => {
    currentLetterRef.current = state.letters[state.currentIndex] ?? "";
  }, [state.letters, state.currentIndex]);

  const handleAutoDetectionComplete = useCallback((result: ActiveAttemptResult) => {
    // Persist to the correct sub-lesson for this letter
    const subLesson = alphabetLesson.subLessons.find((sl) => sl.letters.includes(result.letter));
    if (subLesson) recordLetterAttempt(subLesson.id, result.letter, result.confidence, result.isMatch);
    setTimeout(() => {
      dispatch({ type: "ATTEMPT_COMPLETE", payload: result });
    }, 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const practiceSession = usePracticeSession({
    videoRef,
    canvasRef,
    captureFrame,
    cameraState,
    getExpectedSign: () => currentLetterRef.current,
    onComplete: handleAutoDetectionComplete,
    analyzeMultipleFrames,
    // subLessonId omitted — persistence handled in handleAutoDetectionComplete above
  });

  // Guard: redirect if not all sub-lessons complete
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const progress = getLessonProgress();
    if (!areAllSubLessonsComplete(progress)) {
      router.replace("/learner/learn/the-alphabet");
      return;
    }

    // Build shuffled letter list (all 27, visual-only get auto-passed)
    const allLetters = getAllLetters();
    const scores = getAllLetterScores(progress);
    // Sort: letters with lower bestConfidence first, then shuffle within tiers
    const sorted = [...allLetters].sort((a, b) => {
      const sa = scores[a]?.bestConfidence ?? 0;
      const sb = scores[b]?.bestConfidence ?? 0;
      return sa - sb;
    });
    const letters = shuffleArray(sorted);
    dispatch({ type: "START", letters });
  }, [router]);

  // Camera lifecycle — fires on step AND currentIndex (restarts per letter)
  useEffect(() => {
    if (state.step === "practice") {
      const letter = state.letters[state.currentIndex] ?? "";
      const def = getLetterDefinition(letter);
      setRecordingPhase(def?.visualOnly ? "setup" : "monitoring");
      setCountdown(3);
      setRecordingTime(0);
      setCapturedFrames([]);
      setAnalysisProgress(0);
      practiceSession.resetSession();
      startCameraRef.current();
    } else {
      clearAllTimers();
      practiceSession.stopSession();
      stopCameraRef.current();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step, state.currentIndex]);

  // Start monitoring once camera is ready
  useEffect(() => {
    if (cameraState.isReady && state.step === "practice" && practiceSession.phase === "idle") {
      const letter = state.letters[state.currentIndex] ?? "";
      const def = getLetterDefinition(letter);
      if (!def?.visualOnly) {
        practiceSession.startMonitoring();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraState.isReady, state.step, state.currentIndex, practiceSession.phase]);

  // Sync recordingPhase from session phase
  useEffect(() => {
    const phaseMap: Record<string, RecordingPhaseType> = {
      idle: "setup", monitoring: "monitoring", buffering: "signing",
      paused: "signing", analyzing: "analyzing", completed: "done", error: "setup",
    };
    const mapped = phaseMap[practiceSession.phase] as RecordingPhaseType | undefined;
    if (mapped) setRecordingPhase(mapped);
  }, [practiceSession.phase]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      practiceSession.stopSession();
      stopCameraRef.current();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save final assessment result once
  useEffect(() => {
    if (state.step === "complete" && !finalSavedRef.current) {
      finalSavedRef.current = true;
      recordFinalAssessment(state.finalScore, state.passed);
    }
  }, [state.step, state.finalScore, state.passed]);

  function clearAllTimers() {
    if (frameIntervalRef.current) { clearInterval(frameIntervalRef.current); frameIntervalRef.current = null; }
    if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
    if (countdownTimerRef.current) { clearInterval(countdownTimerRef.current); countdownTimerRef.current = null; }
  }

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
      if (frame) setCapturedFrames((p) => [...p, { id: `frame_${Date.now()}`, imageBase64: frame }]);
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
    if (
      practiceSession.phase === "monitoring" ||
      practiceSession.phase === "buffering" ||
      practiceSession.phase === "paused"
    ) {
      practiceSession.stopSession();
      return;
    }

    // Manual recording fallback
    clearAllTimers();
    setRecordingPhase("analyzing");
    const currentLetter = state.letters[state.currentIndex] ?? "";
    await stopRecording();
    const finalFrame = captureFrame();
    const allFrames = finalFrame
      ? [...capturedFramesRef.current, { id: `ff_${Date.now()}`, imageBase64: finalFrame }]
      : capturedFramesRef.current;
    const framesToAnalyze = allFrames.filter((_, i) => i % 2 === 0).slice(0, 5);
    setAnalysisProgress(20);
    const results = framesToAnalyze.length > 0
      ? await analyzeMultipleFrames(framesToAnalyze, currentLetter)
      : [];
    const best = getBestPrediction(results);
    const confidence = best?.confidence ?? 0;
    const detectedClass = best?.class ?? "No detection";
    const isMatch = detectedClass.toLowerCase() === currentLetter.toLowerCase();

    // Find which sub-lesson this letter belongs to
    const subLesson = alphabetLesson.subLessons.find((sl) => sl.letters.includes(currentLetter));
    if (subLesson) recordLetterAttempt(subLesson.id, currentLetter, confidence, isMatch);

    setAnalysisProgress(100);
    setRecordingPhase("done");
    await new Promise((r) => setTimeout(r, 300));
    dispatch({
      type: "ATTEMPT_COMPLETE",
      payload: { letter: currentLetter, confidence, isMatch, detectedClass, aiResults: results, isVisualOnly: false },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceSession, stopRecording, captureFrame, analyzeMultipleFrames, state.letters, state.currentIndex]);

  const handleVisualOnlyConfirm = useCallback(() => {
    const currentLetter = state.letters[state.currentIndex] ?? "";
    const subLesson = alphabetLesson.subLessons.find((sl) => sl.letters.includes(currentLetter));
    if (subLesson) recordLetterAttempt(subLesson.id, currentLetter, 0.75, true);
    dispatch({
      type: "ATTEMPT_COMPLETE",
      payload: { letter: currentLetter, confidence: 0.75, isMatch: true, detectedClass: currentLetter, aiResults: [], isVisualOnly: true },
    });
  }, [state.letters, state.currentIndex]);

  if (state.step === "guard") {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 size={48} className="text-amber-400 animate-spin" />
      </div>
    );
  }

  if (state.step === "intro") {
    return null; // intro is skipped — go straight to practice
  }

  if (state.step === "practice") {
    const currentLetter = state.letters[state.currentIndex] ?? "";
    const definition = getLetterDefinition(currentLetter);
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col">
        {/* Assessment header */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between">
            <Link href="/learner/learn/the-alphabet">
              <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <ChevronLeft size={20} className="text-white" />
              </button>
            </Link>
            <div className="flex items-center gap-2 bg-amber-500/20 px-3 py-1.5 rounded-full">
              <Star size={14} className="text-amber-400" />
              <span className="text-amber-400 text-xs font-semibold">
                Final Assessment {state.currentIndex + 1}/{state.letters.length}
              </span>
            </div>
            <div className="flex gap-0.5">
              {state.letters.slice(0, Math.min(27, state.letters.length)).map((_, i) => (
                <div
                  key={i}
                  className={`h-1 w-2 rounded-full ${
                    i < state.currentIndex ? "bg-green-400" : i === state.currentIndex ? "bg-amber-400" : "bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <LetterPractice
          letter={currentLetter}
          isVisualOnly={definition?.visualOnly ?? false}
          videoRef={videoRef}
          canvasRef={canvasRef}
          cameraState={cameraState}
          phase={recordingPhase}
          countdown={countdown}
          recordingTime={recordingTime}
          capturedFrameCount={practiceSession.frameCount || capturedFrames.length}
          analysisProgress={analysisProgress}
          maxRecordingTime={MAX_RECORDING_TIME}
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
          onRetryCamera={() => startCameraRef.current()}
          onVisualOnlyConfirm={handleVisualOnlyConfirm}
          onExit={() => router.push("/learner/learn/the-alphabet")}
        />
      </div>
    );
  }

  if (state.step === "results") {
    const isLast = state.currentIndex >= state.letters.length - 1;
    return (
      <LetterResults
        result={
          state.currentResult ?? {
            letter: state.letters[state.currentIndex] ?? "",
            confidence: 0,
            isMatch: false,
            detectedClass: "No detection",
            aiResults: [],
            isVisualOnly: false,
          }
        }
        context="assessment"
        isLastInSequence={isLast}
        onProceed={() => dispatch({ type: "NEXT_LETTER" })}
      />
    );
  }

  if (state.step === "complete") {
    const percent = Math.round(state.finalScore * 100);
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
                className={`w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center shadow-xl ${
                  state.passed
                    ? "bg-gradient-to-br from-amber-400 to-amber-600"
                    : "bg-gradient-to-br from-red-400 to-red-600"
                }`}
              >
                {state.passed ? (
                  <Award size={48} className="text-white" />
                ) : (
                  <XCircle size={48} className="text-white" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                {state.passed ? "Assessment Passed!" : "Not Yet"}
              </h2>
              <p className="text-gray-500 text-sm">
                {state.passed
                  ? `You scored ${percent}% on the full alphabet!`
                  : `You scored ${percent}%. You need 70% to earn the certificate.`}
              </p>
            </div>

            <div className="mb-6">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Your Score</span>
                <span className={state.passed ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                  {percent}%
                </span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${state.passed ? "bg-amber-500" : "bg-red-500"}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="flex justify-end text-xs text-gray-400 mt-1">
                <span>70% required</span>
              </div>
            </div>

            {/* Letter-by-letter breakdown (compact) */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Results</p>
              <div className="flex flex-wrap gap-1.5">
                {state.letters.map((l) => {
                  const conf = state.results[l] ?? 0;
                  const ok = conf >= 0.6;
                  return (
                    <div
                      key={l}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold ${
                        ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
                      }`}
                      title={`${l}: ${Math.round(conf * 100)}%`}
                    >
                      {l.length > 1 ? l.substring(0, 2) : l}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {state.passed ? (
                <Link href="/learner/learn/the-alphabet/certificate">
                  <button className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold rounded-2xl shadow-lg hover:from-amber-600 hover:to-amber-700 transition-all flex items-center justify-center gap-2">
                    <Award size={20} />
                    Get Certificate
                  </button>
                </Link>
              ) : (
                <button
                  onClick={() => {
                    finalSavedRef.current = false;
                    const progress = getLessonProgress();
                    const scores = getAllLetterScores(progress);
                    const sorted = [...getAllLetters()].sort((a, b) => (scores[a]?.bestConfidence ?? 0) - (scores[b]?.bestConfidence ?? 0));
                    dispatch({ type: "RETRY", letters: shuffleArray(sorted) });
                  }}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold rounded-2xl shadow-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw size={20} />
                  Try Again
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

  return null;
}
