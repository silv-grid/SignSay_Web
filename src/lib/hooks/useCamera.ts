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
  startRecording: () => boolean;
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
  const generationRef = useRef(0);
  const mountedRef = useRef(true);
  const cancelReadyRef = useRef<(() => void) | null>(null);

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
    const generation = ++generationRef.current;
    let acquired: MediaStream | null = null;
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

      acquired = stream;
      if (!mountedRef.current || generation !== generationRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      streamRef.current = stream;

      // Set the stream to the video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        const video = videoRef.current;
        await new Promise<void>((resolve, reject) => {
          const cleanup = () => {
            clearTimeout(timer);
            video.removeEventListener("canplay", ready);
            video.removeEventListener("error", failed);
            cancelReadyRef.current = null;
          };
          const ready = () => { cleanup(); resolve(); };
          const failed = () => { cleanup(); reject(new Error("The camera preview could not start. Retry camera access.")); };
          cancelReadyRef.current = failed;
          const timer = setTimeout(failed, 10000);
          if (video.readyState >= 2) ready();
          else { video.addEventListener("canplay", ready); video.addEventListener("error", failed); }
        });
        if (!mountedRef.current || generation !== generationRef.current) return;
        await video.play();
      } else {
        throw new Error("The camera preview is not available. Please retry.");
      }
      if (!mountedRef.current || generation !== generationRef.current) return;

      setState({
        isReady: true,
        isRecording: false,
        error: null,
        stream,
      });
    } catch (error) {
      acquired?.getTracks().forEach(track => track.stop());
      if (!mountedRef.current || generation !== generationRef.current) return;
      streamRef.current = null;
      const message = error instanceof DOMException && error.name === "NotAllowedError"
        ? "Camera permission was denied. Allow it in your browser and retry."
        : error instanceof DOMException && error.name === "NotFoundError"
          ? "No camera was found. Connect a camera and retry."
          : error instanceof Error ? error.message : "The camera could not start. Please retry.";
      setState({ isReady: false, isRecording: false, stream: null, error: message });
    } finally {
      if (generation === generationRef.current) isStartingRef.current = false;
    }
  }, []);

  // Stop the camera
  const stopCamera = useCallback(() => {
    generationRef.current++;
    isStartingRef.current = false;
    cancelReadyRef.current?.();
    if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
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
  const startRecording = useCallback((): boolean => {
    if (!streamRef.current) return false;
    try {
      if (typeof MediaRecorder === "undefined") throw new Error("Video recording is unavailable in this browser. Try a browser with MediaRecorder support.");
      if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
      const chunks: Blob[] = [];
      recordedChunksRef.current = chunks;
      const mimeType = getSupportedMimeType();
      const mediaRecorder = new MediaRecorder(streamRef.current, mimeType ? { mimeType } : undefined);
      mediaRecorder.ondataavailable = event => { if (event.data.size > 0) chunks.push(event.data); };
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100);
      setState(prev => ({ ...prev, isRecording: true, error: null }));
      return true;
    } catch (error) {
      setState(prev => ({...prev, isRecording:false, error:error instanceof Error ? error.message : "Recording could not start. Please retry."}));
      return false;
    }
  }, []);

  // Stop recording and return the blob
  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    const mediaRecorder = mediaRecorderRef.current;
    const chunks = recordedChunksRef.current;

    const buildBlob = () => {
      if (!chunks.length) return null;
      const mimeType =
        mediaRecorder?.mimeType && mediaRecorder.mimeType.length > 0
          ? mediaRecorder.mimeType
          : "video/webm";
      return new Blob(chunks, { type: mimeType });
    };

    if (!mediaRecorder || mediaRecorder.state === "inactive") {
      return buildBlob();
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        if (mountedRef.current) setState(prev => ({ ...prev, isRecording: false, error: "Recording did not finish. Please retry." }));
        resolve(null);
      }, 5000);
      mediaRecorder.onstop = () => {
        clearTimeout(timeout);
        const blob = buildBlob();
        if (mountedRef.current) setState((prev) => ({ ...prev, isRecording: false }));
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

    if (!video || !canvas || !state.isReady || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null;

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
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      // Invalidate the latest pending permission request, not a captured render value.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      generationRef.current++;
      isStartingRef.current = false;
      cancelReadyRef.current?.();
      if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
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
