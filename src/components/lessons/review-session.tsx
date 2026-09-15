"use client";

import { BookOpen } from "lucide-react";
import { LetterPractice, type RecordingPhase } from "./letter-practice";
import { LetterResults } from "./letter-results";
import type { ActiveAttemptResult } from "@/lib/lesson-progress";
import type { CameraState } from "@/lib/hooks/useCamera";
import type { RefObject } from "react";

interface ReviewSessionProps {
  reviewLetters: string[];
  currentIndex: number;
  currentResult: ActiveAttemptResult | null;
  // Camera props
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  cameraState: CameraState;
  analysisError?: string | null;
  phase: RecordingPhase;
  countdown: number;
  recordingTime: number;
  capturedFrameCount: number;
  analysisProgress: number;
  maxRecordingTime: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onRetryCamera: () => void;
  onNextLetter: () => void;
  onExit: () => void;
}

export function ReviewSession({
  reviewLetters,
  currentIndex,
  currentResult,
  videoRef,
  canvasRef,
  cameraState,
  analysisError,
  phase,
  countdown,
  recordingTime,
  capturedFrameCount,
  analysisProgress,
  maxRecordingTime,
  onStartRecording,
  onStopRecording,
  onRetryCamera,
  onNextLetter,
  onExit,
}: ReviewSessionProps) {
  const currentLetter = reviewLetters[currentIndex] ?? "";
  const isLast = currentIndex === reviewLetters.length - 1;

  if (!currentResult) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col">
        {/* Review header */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-blue-500/20 px-3 py-1.5 rounded-full">
              <BookOpen size={14} className="text-blue-400" />
              <span className="text-blue-400 text-xs font-semibold">
                Review {currentIndex + 1} of {reviewLetters.length}
              </span>
            </div>
            <div className="flex gap-1">
              {reviewLetters.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-6 rounded-full transition-colors ${
                    i < currentIndex
                      ? "bg-green-400"
                      : i === currentIndex
                        ? "bg-blue-400"
                        : "bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <LetterPractice
          letter={currentLetter}
          isVisualOnly={false}
          videoRef={videoRef}
          canvasRef={canvasRef}
          cameraState={cameraState}
          analysisError={analysisError}
          phase={phase}
          countdown={countdown}
          recordingTime={recordingTime}
          capturedFrameCount={capturedFrameCount}
          analysisProgress={analysisProgress}
          maxRecordingTime={maxRecordingTime}
          onStartRecording={onStartRecording}
          onStopRecording={onStopRecording}
          onRetryCamera={onRetryCamera}
          onExit={onExit}
        />
      </div>
    );
  }

  return (
    <LetterResults
      result={currentResult}
      context="review"
      isLastInSequence={isLast}
      onProceed={onNextLetter}
    />
  );
}
