"use client";

import { useState, useRef, useCallback, useEffect } from "react";

export interface CameraState {
  isReady: boolean;
  isRecording: boolean;
  error: string | null;
  stream: MediaStream | null;
}

export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  state: CameraState;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  startRecording: () => void;
  stopRecording: () => Promise<Blob | null>;
  captureFrame: () => string | null;
  recordedChunks: Blob[];
}

export function useCamera(): UseCameraReturn {
  const getSupportedMimeType = () => {
    if (typeof MediaRecorder === "undefined") return "";
    const candidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ];
    return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
  };

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const isStartingRef = useRef(false);

  const [state, setState] = useState<CameraState>({
    isReady: false,
    isRecording: false,
    error: null,
    stream: null,
  });

  // Start the camera
  const startCamera = useCallback(async () => {
    // Prevent multiple simultaneous startCamera calls
    if (isStartingRef.current) return;
    isStartingRef.current = true;

    try {
      setState((prev) => ({ ...prev, error: null }));

      // Stop any existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      // Set the stream to the video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        // Wait for video to be ready before playing
        await new Promise<void>((resolve, reject) => {
          const video = videoRef.current!;

          const handleCanPlay = () => {
            video.removeEventListener("canplay", handleCanPlay);
            video.removeEventListener("error", handleError);
            resolve();
          };

          const handleError = () => {
            video.removeEventListener("canplay", handleCanPlay);
            video.removeEventListener("error", handleError);
            reject(new Error("Video failed to load"));
          };

          // If video is already ready, resolve immediately
          if (video.readyState >= 3) {
            resolve();
          } else {
            video.addEventListener("canplay", handleCanPlay);
            video.addEventListener("error", handleError);
          }
        });

        // Play with proper error handling for interrupted play requests
        try {
          await videoRef.current.play();
        } catch (playError) {
          // Ignore "play() was interrupted" errors - video will autoplay anyway
          if (
            playError instanceof Error &&
            !playError.message.includes("interrupted")
          ) {
            throw playError;
          }
        }
      }

      setState({
        isReady: true,
        isRecording: false,
        error: null,
        stream,
      });
    } catch (error) {
      console.error("Camera error:", error);
      setState((prev) => ({
        ...prev,
        isReady: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to access camera. Please allow camera permissions.",
      }));
    } finally {
      isStartingRef.current = false;
    }
  }, []);

  // Stop the camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState({
      isReady: false,
      isRecording: false,
      error: null,
      stream: null,
    });
  }, []);

  // Start recording
  const startRecording = useCallback(() => {
    if (!streamRef.current) return;

    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }

    recordedChunksRef.current = [];

    const mimeType = getSupportedMimeType();
    const mediaRecorder = new MediaRecorder(
      streamRef.current,
      mimeType ? { mimeType } : undefined,
    );

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start(100); // Capture in 100ms chunks

    setState((prev) => ({ ...prev, isRecording: true }));
  }, [state.stream]);

  // Stop recording and return the blob
  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    const mediaRecorder = mediaRecorderRef.current;

    const buildBlob = () => {
      if (!recordedChunksRef.current.length) return null;
      const mimeType =
        mediaRecorder?.mimeType && mediaRecorder.mimeType.length > 0
          ? mediaRecorder.mimeType
          : "video/webm";
      return new Blob(recordedChunksRef.current, { type: mimeType });
    };

    if (!mediaRecorder || mediaRecorder.state === "inactive") {
      return buildBlob();
    }

    return new Promise((resolve) => {
      mediaRecorder.onstop = () => {
        const blob = buildBlob();
        setState((prev) => ({ ...prev, isRecording: false }));
        resolve(blob);
      };

      try {
        mediaRecorder.requestData();
      } catch {
        // Ignore requestData errors; stopping will still flush available data.
      }

      mediaRecorder.stop();
    });
  }, []);

  // Capture a single frame as base64
  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !state.isReady) return null;

    const context = canvas.getContext("2d");
    if (!context) return null;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw the current video frame
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to base64
    return canvas.toDataURL("image/jpeg", 0.8);
  }, [state.isReady]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    videoRef,
    canvasRef,
    state,
    startCamera,
    stopCamera,
    startRecording,
    stopRecording,
    captureFrame,
    recordedChunks: recordedChunksRef.current,
  };
}
