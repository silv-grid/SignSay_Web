"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { AIResult } from "@/lib/session";
import type { CameraState } from "@/lib/hooks/useCamera";
import type { ActiveAttemptResult } from "@/lib/lesson-progress";
import { getBestPrediction } from "@/lib/hooks/useAIAnalysis";
import { recordLetterAttempt } from "@/lib/lesson-progress";
import { detectMotion } from "@/lib/utils/motion-detection";
import {
  MONITOR_POLL_INTERVAL_MS,
  MOTION_CANVAS_WIDTH,
  MOTION_CANVAS_HEIGHT,
  MOTION_CONFIRM_FRAMES,
  PREROLL_BUFFER_SIZE,
  POSTROLL_FRAME_COUNT,
  INACTIVITY_TIMEOUT_MS,
  MAX_BUFFER_FRAMES,
  ANALYSIS_FRAME_STEP,
  ANALYSIS_MAX_FRAMES,
  SESSION_MAX_DURATION_MS,
} from "@/lib/constants/practice-session";

export type SessionPhase =
  | "idle"
  | "monitoring"
  | "buffering"
  | "paused"
  | "analyzing"
  | "completed"
  | "error";

const STATUS_LABELS: Record<SessionPhase, string> = {
  idle: "Camera initializing...",
  monitoring: "Show your sign when ready",
  buffering: "Signing detected — keep going!",
  paused: "Hold on... still watching",
  analyzing: "Analyzing your sign...",
  completed: "Done!",
  error: "Something went wrong",
};

interface PracticeSessionInput {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  captureFrame: () => string | null;
  cameraState: CameraState;
  getExpectedSign: () => string;
  onComplete: (result: ActiveAttemptResult) => void;
  analyzeMultipleFrames: (
    frames: { id: string; imageBase64: string }[],
    expectedSign: string,
  ) => Promise<AIResult[]>;
  /** When omitted, recordLetterAttempt is skipped inside the hook — the caller's onComplete must handle persistence */
  subLessonId?: string;
  /** When false, all buffered frames are sent to AI without subsampling (for sequence models). Default: true */
  subsampleFrames?: boolean;
}

export interface PracticeSessionReturn {
  phase: SessionPhase;
  statusLabel: string;
  frameCount: number;
  motionScore: number;
  startMonitoring: () => void;
  stopSession: () => void;
  resetSession: () => void;
}

export function usePracticeSession({
  videoRef,
  captureFrame,
  cameraState,
  getExpectedSign,
  onComplete,
  analyzeMultipleFrames,
  subLessonId = "",
  subsampleFrames = true,
}: PracticeSessionInput): PracticeSessionReturn {
  // ── React state (drives re-renders) ──
  const [phase, setPhase] = useState<SessionPhase>("idle");
  const [frameCount, setFrameCount] = useState(0);
  const [motionScore, setMotionScore] = useState(0);

  // ── Refs (stable, no re-render on change) ──
  const phaseRef = useRef<SessionPhase>("idle");
  const assessmentBufferRef = useRef<{ id: string; imageBase64: string }[]>([]);
  const prerollBufferRef = useRef<{ id: string; imageBase64: string }[]>([]);
  const consecutiveMotionCountRef = useRef(0);
  const consecutiveStillCountRef = useRef(0);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const postrollRemainingRef = useRef(0);
  const motionOffscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevImageDataRef = useRef<ImageData | null>(null);
  const isAnalyzingRef = useRef(false);
  const sessionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stable refs for callbacks so poll interval never needs to be recreated
  const getExpectedSignRef = useRef(getExpectedSign);
  const onCompleteRef = useRef(onComplete);
  const analyzeMultipleFramesRef = useRef(analyzeMultipleFrames);
  useEffect(() => { getExpectedSignRef.current = getExpectedSign; }, [getExpectedSign]);
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);
  useEffect(() => { analyzeMultipleFramesRef.current = analyzeMultipleFrames; }, [analyzeMultipleFrames]);

  // ── Helpers ──
  function transitionTo(next: SessionPhase) {
    phaseRef.current = next;
    setPhase(next);
  }

  function getOffscreenCanvas(): HTMLCanvasElement {
    if (!motionOffscreenCanvasRef.current) {
      const c = document.createElement("canvas");
      c.width = MOTION_CANVAS_WIDTH;
      c.height = MOTION_CANVAS_HEIGHT;
      motionOffscreenCanvasRef.current = c;
    }
    return motionOffscreenCanvasRef.current;
  }

  function addToPreroll(frame: { id: string; imageBase64: string }) {
    const buf = prerollBufferRef.current;
    buf.push(frame);
    if (buf.length > PREROLL_BUFFER_SIZE) buf.shift();
  }

  function stopPollInterval() {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }

  function clearSessionTimeout() {
    if (sessionTimeoutRef.current) {
      clearTimeout(sessionTimeoutRef.current);
      sessionTimeoutRef.current = null;
    }
  }

  // ── Analysis trigger (shared by timeout + manual stop) ──
  // Uses stable refs so the poll interval never needs to be recreated.
  const runAnalysis = useCallback(async () => {
    if (isAnalyzingRef.current) return;
    isAnalyzingRef.current = true;
    stopPollInterval();
    clearSessionTimeout();
    transitionTo("analyzing");

    const buffer = assessmentBufferRef.current;
    const sign = getExpectedSignRef.current();

    console.log(
      `[PracticeSession] Inactivity ${INACTIVITY_TIMEOUT_MS}ms reached, analyzing ${buffer.length} frames for sign: ${sign}`,
    );

    const subsampled = subsampleFrames
      ? buffer.filter((_, i) => i % ANALYSIS_FRAME_STEP === 0).slice(0, ANALYSIS_MAX_FRAMES)
      : buffer;

    let results: AIResult[] = [];
    if (subsampled.length > 0) {
      try {
        results = await analyzeMultipleFramesRef.current(subsampled, sign);
      } catch (err) {
        console.error("[PracticeSession] Analysis failed:", err);
      }
    }

    const best = getBestPrediction(results);
    const confidence = best?.confidence ?? 0;
    const detectedClass = best?.class ?? "No detection";
    const isMatch = detectedClass.toLowerCase() === sign.toLowerCase();

    if (subLessonId) recordLetterAttempt(subLessonId, sign, confidence, isMatch);

    const result: ActiveAttemptResult = {
      letter: sign,
      confidence,
      isMatch,
      detectedClass,
      aiResults: results,
      isVisualOnly: false,
    };

    console.log(
      `[PracticeSession] Done — ${detectedClass} @ ${(confidence * 100).toFixed(1)}%, match=${isMatch}`,
    );

    transitionTo("completed");
    setFrameCount(0);
    isAnalyzingRef.current = false;
    onCompleteRef.current(result);
  }, [subLessonId]); // stable — callbacks accessed via refs

  // ── Poll tick ──
  const pollTick = useCallback(() => {
    const video = videoRef.current;
    const currentPhase = phaseRef.current;

    // If analysis is running or we're done, skip tick
    if (
      currentPhase === "analyzing" ||
      currentPhase === "completed" ||
      currentPhase === "error" ||
      currentPhase === "idle"
    ) {
      return;
    }

    // Capture frame for pre-roll / buffer
    const frameBase64 = captureFrame();
    const frame = frameBase64
      ? { id: `frame_${Date.now()}`, imageBase64: frameBase64 }
      : null;

    // Motion detection via downsampled canvas
    let isMotion = false;
    let score = 0;
    if (video && video.readyState >= 2) {
      const offscreen = getOffscreenCanvas();
      const ctx = offscreen.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, MOTION_CANVAS_WIDTH, MOTION_CANVAS_HEIGHT);
        const currData = ctx.getImageData(
          0,
          0,
          MOTION_CANVAS_WIDTH,
          MOTION_CANVAS_HEIGHT,
        );
        if (prevImageDataRef.current) {
          const result = detectMotion(prevImageDataRef.current, currData);
          isMotion = result.isMotion;
          score = result.motionScore;
        }
        prevImageDataRef.current = currData;
      }
    }

    setMotionScore(score);

    // Always maintain pre-roll
    if (frame) addToPreroll(frame);

    // Phase-specific logic
    switch (currentPhase) {
      case "monitoring": {
        if (isMotion) {
          consecutiveMotionCountRef.current++;
          if (consecutiveMotionCountRef.current >= MOTION_CONFIRM_FRAMES) {
            // Dump pre-roll into assessment buffer
            assessmentBufferRef.current = [...prerollBufferRef.current];
            if (frame) assessmentBufferRef.current.push(frame);
            consecutiveStillCountRef.current = 0;
            setFrameCount(assessmentBufferRef.current.length);
            transitionTo("buffering");
            console.log(
              `[PracticeSession] Sign confirmed after ${consecutiveMotionCountRef.current} frames; ${prerollBufferRef.current.length} pre-roll included`,
            );
          }
        } else {
          consecutiveMotionCountRef.current = 0;
        }
        break;
      }

      case "buffering": {
        if (isMotion) {
          consecutiveStillCountRef.current = 0;
          if (frame) {
            assessmentBufferRef.current.push(frame);
            setFrameCount(assessmentBufferRef.current.length);
          }
          if (assessmentBufferRef.current.length >= MAX_BUFFER_FRAMES) {
            console.log(
              `[PracticeSession] Buffer cap (${MAX_BUFFER_FRAMES} frames) reached, triggering analysis`,
            );
            void runAnalysis();
          }
        } else {
          consecutiveStillCountRef.current++;
          transitionTo("paused");
          const pausedMs =
            consecutiveStillCountRef.current * MONITOR_POLL_INTERVAL_MS;
          console.log(
            `[PracticeSession] Pause detected, debouncing (${pausedMs}ms elapsed)`,
          );
        }
        break;
      }

      case "paused": {
        if (isMotion) {
          consecutiveStillCountRef.current = 0;
          if (frame) {
            assessmentBufferRef.current.push(frame);
            setFrameCount(assessmentBufferRef.current.length);
          }
          transitionTo("buffering");
          console.log(
            `[PracticeSession] Motion resumed, buffer: ${assessmentBufferRef.current.length} frames`,
          );
        } else {
          consecutiveStillCountRef.current++;

          // Post-roll: capture a few more frames before triggering analysis
          if (postrollRemainingRef.current > 0) {
            if (frame) {
              assessmentBufferRef.current.push(frame);
              setFrameCount(assessmentBufferRef.current.length);
            }
            postrollRemainingRef.current--;
          }

          const elapsedMs =
            consecutiveStillCountRef.current * MONITOR_POLL_INTERVAL_MS;

          if (elapsedMs >= INACTIVITY_TIMEOUT_MS && !isAnalyzingRef.current) {
            void runAnalysis();
          } else if (
            elapsedMs >=
            INACTIVITY_TIMEOUT_MS - POSTROLL_FRAME_COUNT * MONITOR_POLL_INTERVAL_MS
          ) {
            // Start capturing post-roll ahead of the timeout
            if (postrollRemainingRef.current === 0) {
              postrollRemainingRef.current = POSTROLL_FRAME_COUNT;
            }
          }
        }
        break;
      }
    }
  }, [videoRef, captureFrame, runAnalysis]);

  // ── Public API ──
  const startMonitoring = useCallback(() => {
    if (
      phaseRef.current !== "idle" &&
      phaseRef.current !== "completed" &&
      phaseRef.current !== "error"
    ) {
      return; // already running
    }

    const sign = getExpectedSignRef.current();
    console.log(`[PracticeSession] Monitoring for: ${sign}`);

    // Reset all state
    assessmentBufferRef.current = [];
    prerollBufferRef.current = [];
    consecutiveMotionCountRef.current = 0;
    consecutiveStillCountRef.current = 0;
    postrollRemainingRef.current = 0;
    prevImageDataRef.current = null;
    isAnalyzingRef.current = false;
    setFrameCount(0);
    setMotionScore(0);

    transitionTo("monitoring");

    stopPollInterval();
    pollIntervalRef.current = setInterval(pollTick, MONITOR_POLL_INTERVAL_MS);

    clearSessionTimeout();
    sessionTimeoutRef.current = setTimeout(() => {
      console.log(`[PracticeSession] Max duration ${SESSION_MAX_DURATION_MS}ms reached, forcing stop`);
      stopSession();
    }, SESSION_MAX_DURATION_MS);
  }, [pollTick, stopSession]);

  const stopSession = useCallback(() => {
    const currentPhase = phaseRef.current;
    if (
      currentPhase === "idle" ||
      currentPhase === "analyzing" ||
      currentPhase === "completed"
    ) {
      return;
    }

    console.log(
      `[PracticeSession] Manual stop, analyzing ${assessmentBufferRef.current.length} frames immediately`,
    );

    if (assessmentBufferRef.current.length === 0) {
      // Nothing buffered — treat as "no sign detected"
      stopPollInterval();
      clearSessionTimeout();
      const sign = getExpectedSignRef.current();
      if (subLessonId) recordLetterAttempt(subLessonId, sign, 0, false);
      const result: ActiveAttemptResult = {
        letter: sign,
        confidence: 0,
        isMatch: false,
        detectedClass: "No detection",
        aiResults: [],
        isVisualOnly: false,
      };
      transitionTo("completed");
      setFrameCount(0);
      onCompleteRef.current(result);
      return;
    }

    void runAnalysis();
  }, [runAnalysis, subLessonId]);

  const resetSession = useCallback(() => {
    stopPollInterval();
    clearSessionTimeout();
    assessmentBufferRef.current = [];
    prerollBufferRef.current = [];
    consecutiveMotionCountRef.current = 0;
    consecutiveStillCountRef.current = 0;
    postrollRemainingRef.current = 0;
    prevImageDataRef.current = null;
    isAnalyzingRef.current = false;
    setFrameCount(0);
    setMotionScore(0);
    transitionTo("idle");
  }, []);

  // Restart monitoring when camera becomes ready (handles re-entry)
  useEffect(() => {
    if (!cameraState.isReady && phaseRef.current !== "idle") {
      // Camera lost — reset
      resetSession();
    }
  }, [cameraState.isReady, resetSession]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPollInterval();
      clearSessionTimeout();
    };
  }, []);

  return {
    phase,
    statusLabel: STATUS_LABELS[phase],
    frameCount,
    motionScore,
    startMonitoring,
    stopSession,
    resetSession,
  };
}
