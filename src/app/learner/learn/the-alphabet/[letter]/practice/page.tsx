"use client";

import { useCamera } from "@/lib/hooks/useCamera";
import {
  useAIAnalysis,
  getBestPrediction,
  calculateOverallConfidence,
} from "@/lib/hooks/useAIAnalysis";
import {
  saveCurrentResult,
  markLetterCompleted,
  unlockNextLetter,
  isLetterUnlocked,
} from "@/lib/session";
import type { CurrentResult, AIResult } from "@/lib/session";
import {
  X,
  Square,
  Camera,
  Loader2,
  AlertCircle,
  CheckCircle,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { getAlphabetLesson } from "@/lib/constants/alphabet-lessons";

type RecordingPhase =
  | "setup"
  | "countdown"
  | "recording"
  | "analyzing"
  | "done";

export default function AlphabetPracticePage() {
  const router = useRouter();
  const params = useParams<{ letter: string }>();

  const letter = useMemo(
    () => (params?.letter ? params.letter.toString().toUpperCase() : ""),
    [params],
  );
  const lesson = useMemo(() => getAlphabetLesson(letter), [letter]);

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

  const [phase, setPhase] = useState<RecordingPhase>("setup");
  const [countdown, setCountdown] = useState(3);
  const [recordingTime, setRecordingTime] = useState(0);
  const [capturedFrames, setCapturedFrames] = useState<
    { id: string; imageBase64: string }[]
  >([]);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  const frameIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const maxRecordingTime = 10;
  const startCameraRef = useRef(startCamera);
  const stopCameraRef = useRef(stopCamera);

  // Keep refs updated
  useEffect(() => {
    startCameraRef.current = startCamera;
    stopCameraRef.current = stopCamera;
  }, [startCamera, stopCamera]);

  useEffect(() => {
    if (!letter || !lesson) {
      router.replace("/learner/learn/the-alphabet");
      return;
    }

    if (!isLetterUnlocked(letter)) {
      router.replace("/learner/learn/the-alphabet?locked=true");
    }
  }, [letter, lesson, router]);

  // Initialize camera on mount
  useEffect(() => {
    startCameraRef.current();
    return () => {
      stopCameraRef.current();
      if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, []);

  const handleStopRecording = useCallback(async () => {
    if (!lesson) return;

    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    setPhase("analyzing");

    const videoBlob = await stopRecording();
    let videoUrl = "";
    if (videoBlob) {
      videoUrl = URL.createObjectURL(videoBlob);
    }

    const finalFrame = captureFrame();
    const allFrames = finalFrame
      ? [
          ...capturedFrames,
          { id: `frame_final_${Date.now()}`, imageBase64: finalFrame },
        ]
      : capturedFrames;

    setAnalysisProgress(10);

    const framesToAnalyze = allFrames.filter((_, i) => i % 2 === 0).slice(0, 5);

    let results: AIResult[] = [];

    if (framesToAnalyze.length > 0) {
      setAnalysisProgress(30);
      results = await analyzeMultipleFrames(framesToAnalyze, lesson.letter);
      setAnalysisProgress(80);
    }

    const bestPrediction = getBestPrediction(results);
    const overallConfidence = calculateOverallConfidence(results);
    const isMatch =
      bestPrediction?.class?.toLowerCase() === lesson.letter.toLowerCase();

    if (isMatch) {
      markLetterCompleted(lesson.letter);
      unlockNextLetter(lesson.letter);
    }

    const currentResult: CurrentResult = {
      recordingId: `rec_${Date.now()}`,
      videoUrl,
      expectedSign: lesson.letter,
      lessonId: `alphabet-${lesson.letter}`,
      lessonTitle: lesson.title,
      alphabetLetter: lesson.letter,
      aiResults: results,
      bestResult:
        results.length > 0
          ? results.reduce((best, r) =>
              (r.topPrediction?.confidence || 0) >
              (best.topPrediction?.confidence || 0)
                ? r
                : best,
            )
          : null,
      overallConfidence,
      isMatch,
      timestamp: new Date().toISOString(),
    };

    saveCurrentResult(currentResult);
    setAnalysisProgress(100);
    setPhase("done");

    setTimeout(() => {
      router.push(
        `/learner/learn/the-alphabet/${lesson.letter.toLowerCase()}/results`,
      );
    }, 500);
  }, [
    lesson,
    stopRecording,
    captureFrame,
    capturedFrames,
    analyzeMultipleFrames,
    router,
  ]);

  const startActualRecording = useCallback(() => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    setPhase("recording");
    setRecordingTime(0);
    setCapturedFrames([]);
    setAnalysisProgress(0);
    startRecording();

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
      setRecordingTime((prev) => {
        const nextTime = prev + 1;
        if (nextTime >= maxRecordingTime) {
          if (recordingTimerRef.current) {
            clearInterval(recordingTimerRef.current);
            recordingTimerRef.current = null;
          }
          handleStopRecording();
        }
        return Math.min(nextTime, maxRecordingTime);
      });
    }, 1000);
  }, [captureFrame, handleStopRecording, startRecording]);

  const handleStartRecording = useCallback(() => {
    if (!cameraState.isReady || phase !== "setup") return;
    setPhase("countdown");
    setCountdown(3);
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          startActualRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [cameraState.isReady, startActualRecording]);

  if (!lesson) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 animate-fade-in flex flex-col">
      <canvas ref={canvasRef} className="hidden" />

      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20 relative">
        <Link href={`/learner/learn/the-alphabet/${lesson.letter.toLowerCase()}`}>
          <button className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors">
            <X size={20} className="text-white" />
          </button>
        </Link>

        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
            phase === "recording"
              ? "bg-red-500 text-white animate-pulse"
              : phase === "analyzing"
                ? "bg-amber-500 text-white"
                : phase === "done"
                  ? "bg-green-500 text-white"
                  : "bg-white/20 text-white"
          }`}
        >
          {phase === "recording" && (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Recording {recordingTime}s
            </>
          )}
          {phase === "analyzing" && (
            <>
              <Loader2 size={14} className="animate-spin" />
              Analyzing...
            </>
          )}
          {phase === "setup" && "Ready to Record"}
          {phase === "countdown" && `Starting in ${countdown}...`}
          {phase === "done" && (
            <>
              <CheckCircle size={14} />
              Complete!
            </>
          )}
        </div>

        <div className="w-10" />
      </header>

      <section className="relative flex-1 flex flex-col">
  <div className="absolute inset-0 bg-linear-to-br from-gray-800 to-gray-900 overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />

          {cameraState.error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/90">
              <div className="text-center p-6">
                <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
                <p className="text-white font-medium mb-2">Camera Error</p>
                <p className="text-gray-400 text-sm mb-4">
                  {cameraState.error}
                </p>
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-green-500 text-white rounded-full text-sm font-medium hover:bg-green-600 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {phase === "recording" && (
            <div className="absolute inset-0 border-4 border-red-500/50 pointer-events-none animate-pulse" />
          )}

          {phase === "countdown" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <div className="text-center">
                <div className="w-32 h-32 rounded-full bg-linear-to-br from-green-400 to-green-600 flex items-center justify-center shadow-2xl animate-bounce">
                  <span className="text-6xl font-bold text-white">
                    {countdown}
                  </span>
                </div>
                <p className="text-white mt-4 font-medium">Get ready!</p>
              </div>
            </div>
          )}

          {phase === "analyzing" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80">
              <div className="text-center p-8">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-gray-600" />
                  <div className="absolute inset-0 rounded-full border-4 border-green-400 border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap size={32} className="text-amber-400" />
                  </div>
                </div>
                <p className="text-white font-bold text-xl mb-2">
                  Analyzing your sign...
                </p>
                <p className="text-gray-400 text-sm mb-4">
                  AI is processing {capturedFrames.length} frames
                </p>
                <div className="w-64 h-2 bg-gray-700 rounded-full overflow-hidden mx-auto">
                  <div
                    className="h-full bg-linear-to-r from-green-400 to-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {phase === "recording" && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-500/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
              <span className="text-white text-xs font-medium">REC</span>
            </div>
          )}

          {(phase === "setup" || phase === "recording") && (
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm rounded-xl px-4 py-2">
              <p className="text-gray-400 text-xs">Sign to practice:</p>
              <p className="text-white font-bold">{lesson.letter}</p>
            </div>
          )}
        </div>

  <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/90 via-black/60 to-transparent pt-20 pb-8 px-4">
          {phase === "recording" && (
            <div className="mb-6">
              <div className="relative w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-red-400 to-red-500 rounded-full transition-all"
                  style={{
                    width: `${(recordingTime / maxRecordingTime) * 100}%`,
                  }}
                />
              </div>
              <p className="text-center text-white/60 text-xs mt-2">
                {maxRecordingTime - recordingTime}s remaining
              </p>
            </div>
          )}

          <div className="flex items-center justify-center gap-6">
            {phase === "setup" && (
              <button
                onClick={handleStartRecording}
                disabled={!cameraState.isReady}
                className="w-20 h-20 rounded-full bg-linear-to-br from-red-500 to-red-600 flex items-center justify-center shadow-xl hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-transform"
              >
                <Camera size={32} className="text-white" />
              </button>
            )}

            {phase === "recording" && (
              <button
                onClick={handleStopRecording}
                className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
              >
                <Square
                  size={32}
                  className="text-red-500"
                  fill="currentColor"
                />
              </button>
            )}
          </div>

          {phase === "setup" && (
            <p className="text-center text-white/60 text-sm mt-4">
              Tap the button to start recording your sign
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
