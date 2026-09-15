"use client";

import { ClipboardCheck } from "lucide-react";
import { LetterPractice, type RecordingPhase } from "./letter-practice";
import { LetterResults } from "./letter-results";
import type { ActiveAttemptResult } from "@/lib/lesson-progress";
import type { CameraState } from "@/lib/hooks/useCamera";
import type { RefObject } from "react";
import { getLetterDefinition } from "@/lib/constants/lessons";

interface AssessmentStepProps {
  assessmentLetters: string[];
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
  onVisualOnlyConfirm: () => void;
  onNextLetter: () => void;
  onExit: () => void;
}

export function AssessmentStep({
  assessmentLetters,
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
  onVisualOnlyConfirm,
  onNextLetter,
  onExit,
}: AssessmentStepProps) {
  const currentLetter = assessmentLetters[currentIndex] ?? "";
  const isLast = currentIndex === assessmentLetters.length - 1;
  const definition = getLetterDefinition(currentLetter);
  const isVisualOnly = definition?.visualOnly ?? false;

  if (!currentResult) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col">
        {/* Assessment header */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-purple-500/20 px-3 py-1.5 rounded-full">
              <ClipboardCheck size={14} className="text-purple-400" />
              <span className="text-purple-400 text-xs font-semibold">
                Assessment {currentIndex + 1} of {assessmentLetters.length}
              </span>
            </div>
            <div className="flex gap-1">
              {assessmentLetters.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-4 rounded-full transition-colors ${
                    i < currentIndex
                      ? "bg-green-400"
                      : i === currentIndex
                        ? "bg-purple-400"
                        : "bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <LetterPractice
          letter={currentLetter}
          isVisualOnly={isVisualOnly}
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
          onVisualOnlyConfirm={onVisualOnlyConfirm}
          onExit={onExit}
        />
      </div>
    );
  }

  return (
    <LetterResults
      result={currentResult}
      context="assessment"
      isLastInSequence={isLast}
      onProceed={onNextLetter}
    />
  );
}
