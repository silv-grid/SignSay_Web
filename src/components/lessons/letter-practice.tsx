"use client";

import {
  Camera,
  Square,
  X,
  AlertCircle,
  Loader2,
  CheckCircle,
  Zap,
} from "lucide-react";
import type { RefObject } from "react";
import type { CameraState } from "@/lib/hooks/useCamera";

export type RecordingPhase =
  | "setup"        // camera ready, waiting for manual record tap
  | "countdown"    // 3-2-1 countdown before manual recording
  | "recording"    // manual recording active
  | "analyzing"    // AI is processing frames
  | "done"         // result ready
  | "monitoring"   // auto-detection: watching for sign activity
  | "signing";     // auto-detection: sign confirmed, buffering frames

interface LetterPracticeProps {
  letter: string;
  isVisualOnly: boolean;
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
  onVisualOnlyConfirm?: () => void;
  onExit: () => void;
}

export function LetterPractice({
  letter,
  isVisualOnly,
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
  onExit,
}: LetterPracticeProps) {
  if (isVisualOnly) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center px-6">
        <canvas ref={canvasRef} className="hidden" />
        <button onClick={onExit} className="mb-8 min-h-11 text-sm text-white underline">Back to lesson</button>
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 mx-auto mb-6 flex items-center justify-center shadow-2xl">
            <span className="text-4xl font-bold text-white">{letter}</span>
          </div>
          <h2 className="text-white text-2xl font-bold mb-3">
            Practice: {letter}
          </h2>
          <p className="text-gray-400 text-sm mb-8 max-w-xs mx-auto">
            Form the hand shape you observed in the demo. Hold the position for
            a moment, then confirm when ready.
          </p>
          <button
            onClick={onVisualOnlyConfirm}
            className="w-full max-w-xs py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all"
          >
            I&apos;ve Practiced This ✓
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <canvas ref={canvasRef} className="hidden" />

      {analysisError && <p role="alert" className="mx-4 mt-4 rounded-lg border border-amber-400 bg-amber-950 p-4 text-sm text-amber-100">{analysisError}</p>}
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20 relative">
        <button
          aria-label="Exit practice"
          onClick={onExit}
          className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <X size={20} className="text-white" />
        </button>

        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
            phase === "recording"
              ? "bg-red-500 text-white animate-pulse"
              : phase === "analyzing"
                ? "bg-amber-500 text-white"
                : phase === "done"
                  ? "bg-green-500 text-white"
                  : phase === "signing"
                    ? "bg-green-500 text-white animate-pulse"
                    : phase === "monitoring"
                      ? "bg-blue-500/30 text-blue-200"
                      : "bg-white/20 text-white"
          }`}
        >
          {phase === "recording" && (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              REC {recordingTime}s
            </>
          )}
          {phase === "analyzing" && (
            <>
              <Loader2 size={14} className="animate-spin" />
              Analyzing...
            </>
          )}
          {phase === "setup" && "Ready"}
          {phase === "countdown" && `Starting in ${countdown}...`}
          {phase === "done" && (
            <>
              <CheckCircle size={14} />
              Done!
            </>
          )}
          {phase === "monitoring" && "Watching..."}
          {phase === "signing" && (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Signing!
            </>
          )}
        </div>

        <div className="w-10" />
      </header>

      {/* Camera view */}
      <section className="relative flex-1 flex flex-col">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
          {/* Camera feed */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />

          {/* Camera error */}
          {cameraState.error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/95">
              <div className="text-center p-6">
                <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
                <p className="text-white font-semibold mb-2">Camera Error</p>
                <p className="text-gray-400 text-sm mb-6">{cameraState.error}</p>
                <button
                  onClick={onRetryCamera}
                  className="px-6 py-2.5 bg-green-500 text-white rounded-full text-sm font-semibold hover:bg-green-600 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* Recording border pulse */}
          {phase === "recording" && (
            <div className="absolute inset-0 border-4 border-red-500/60 pointer-events-none animate-pulse rounded-sm" />
          )}

          {/* Signing border glow (auto-detection active) */}
          {phase === "signing" && (
            <div className="absolute inset-0 border-4 border-green-500/70 pointer-events-none animate-pulse rounded-sm" />
          )}

          {/* Countdown overlay */}
          {phase === "countdown" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center">
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-2xl mx-auto">
                  <span className="text-6xl font-bold text-white">{countdown}</span>
                </div>
                <p className="text-white mt-4 font-medium">Get ready!</p>
              </div>
            </div>
          )}

          {/* Analyzing overlay */}
          {phase === "analyzing" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/85">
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
                  AI is processing {capturedFrameCount} frames
                </p>
                <div className="w-64 h-2 bg-gray-700 rounded-full overflow-hidden mx-auto">
                  <div
                    className="h-full bg-gradient-to-r from-green-400 to-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* REC badge */}
          {phase === "recording" && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-500/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
              <span className="text-white text-xs font-semibold">REC</span>
            </div>
          )}

          {/* Sign label */}
          {(phase === "setup" || phase === "recording" || phase === "monitoring" || phase === "signing") && (
            <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm rounded-xl px-4 py-2">
              <p className="text-gray-400 text-xs">Sign:</p>
              <p className="text-white font-bold text-xl">{letter}</p>
            </div>
          )}
        </div>

        {/* Bottom controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-16 pb-10 px-4">
          {/* Recording progress */}
          {phase === "recording" && (
            <div className="mb-6">
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full transition-all"
                  style={{ width: `${(recordingTime / maxRecordingTime) * 100}%` }}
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
                aria-label="Start recording"
                onClick={onStartRecording}
                disabled={!cameraState.isReady}
                className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-xl hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-transform"
              >
                <Camera size={32} className="text-white" />
              </button>
            )}

            {phase === "recording" && (
              <button
                aria-label="Stop recording"
                onClick={onStopRecording}
                className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
              >
                <Square size={32} className="text-red-500" fill="currentColor" />
              </button>
            )}

            {(phase === "monitoring" || phase === "signing") && (
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                  <p className="text-white/80 text-sm font-medium">
                    {phase === "monitoring"
                      ? "Show your sign when ready"
                      : "Signing detected — keep going!"}
                  </p>
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                </div>
                <button
                  aria-label="Stop recording"
                onClick={onStopRecording}
                  className="text-white/30 text-xs hover:text-white/60 transition-colors underline underline-offset-2"
                >
                  Stop &amp; submit now
                </button>
              </div>
            )}
          </div>

          {phase === "setup" && (
            <p className="text-center text-white/60 text-sm mt-4">
              Tap to start recording your sign
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
