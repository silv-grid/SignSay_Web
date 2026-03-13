"use client";

import { getCurrentResult, clearCurrentResult } from "@/lib/session";
import type { CurrentResult } from "@/lib/session";
import {
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  XCircle,
  TrendingUp,
  Award,
  RefreshCw,
  Home,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";

export default function ResultsPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [result, setResult] = useState<CurrentResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // Load result on mount
  useEffect(() => {
    const savedResult = getCurrentResult();
    if (savedResult) {
      setResult(savedResult);
    } else {
      // No result found, redirect back
      router.push("/learner/learn/lesson");
    }
  }, [router]);

  // Handle video play/pause
  const togglePlayback = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Restart video
  const restartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  // Try again
  const handleTryAgain = () => {
    clearCurrentResult();
    router.push("/learner/learn/lesson/practice");
  };

  // Go back to lesson
  const handleBackToLesson = () => {
    clearCurrentResult();
    router.push("/learner/learn/lesson");
  };

  // Format confidence as percentage
  const formatConfidence = (confidence: number) => {
    return `${Math.round(confidence * 100)}%`;
  };

  // Get confidence color
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-500";
    if (confidence >= 0.6) return "text-amber-500";
    return "text-red-500";
  };

  // Get confidence gradient
  const getConfidenceGradient = (confidence: number) => {
    if (confidence >= 0.8) return "from-green-400 to-green-600";
    if (confidence >= 0.6) return "from-amber-400 to-amber-600";
    return "from-red-400 to-red-600";
  };

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Zap
            size={48}
            className="text-amber-400 mx-auto mb-4 animate-pulse"
          />
          <p className="text-white">Loading results...</p>
        </div>
      </div>
    );
  }

  const topPrediction = result.bestResult?.topPrediction;
  const confidence =
    typeof topPrediction?.confidence === "number"
      ? topPrediction.confidence
      : 0;
  const detectedClass =
    topPrediction?.class || (confidence === 0 ? "No detection" : "Unknown");
  const aiError =
    confidence === 0 ||
    detectedClass === "No detection" ||
    detectedClass === "Unknown";

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 animate-fade-in">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20 relative">
        <button
          onClick={handleBackToLesson}
          className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <ChevronLeft size={20} className="text-white" />
        </button>

        <h1 className="text-white font-bold">Your Results</h1>

        <div className="w-10" />
      </header>

      {/* Video Replay Section */}
      <section className="px-4 pb-4">
        <div className="relative rounded-2xl overflow-hidden bg-black shadow-2xl">
          {/* Video Player */}
          {result.videoUrl ? (
            <video
              ref={videoRef}
              src={result.videoUrl}
              className="w-full aspect-video object-cover scale-x-[-1]"
              onEnded={() => setIsPlaying(false)}
              loop
            />
          ) : (
            <div className="w-full aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
              <p className="text-gray-400">No video recorded</p>
            </div>
          )}

          {/* AI Detection Overlay - Top */}
          <div className="absolute top-0 left-0 right-0 p-4">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md shadow-lg ${
                aiError
                  ? "bg-red-500/90"
                  : result.isMatch
                    ? "bg-green-500/90"
                    : "bg-amber-500/90"
              }`}
            >
              {aiError ? (
                <XCircle size={18} className="text-white" />
              ) : result.isMatch ? (
                <CheckCircle size={18} className="text-white" />
              ) : (
                <Target size={18} className="text-white" />
              )}
              <div>
                <p className="text-white text-xs font-medium opacity-80">
                  AI Output
                </p>
                <p className="text-white font-bold text-lg leading-tight">
                  {detectedClass}
                </p>
                <p className="text-white text-xs opacity-70">
                  Confidence: {formatConfidence(confidence)}
                </p>
                {aiError && (
                  <span className="text-xs text-white bg-red-600/80 rounded px-2 py-0.5 ml-1">
                    No detection or API error
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Confidence Overlay - Bottom Right */}
          <div className="absolute bottom-16 right-4">
            <div
              className={`px-4 py-3 rounded-2xl backdrop-blur-md bg-gradient-to-br ${getConfidenceGradient(confidence)} shadow-lg`}
            >
              <p className="text-white/80 text-xs font-medium">Confidence</p>
              <p className="text-white font-bold text-2xl">
                {formatConfidence(confidence)}
              </p>
            </div>
          </div>

          {/* Expected Sign Badge */}
          <div className="absolute bottom-16 left-4">
            <div className="px-4 py-3 rounded-2xl backdrop-blur-md bg-white/10 border border-white/20">
              <p className="text-white/60 text-xs font-medium">Expected</p>
              <p className="text-white font-bold text-lg">
                {result.expectedSign}
              </p>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={restartVideo}
                className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <RotateCcw size={20} className="text-white" />
              </button>
              <button
                onClick={togglePlayback}
                className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
              >
                {isPlaying ? (
                  <Pause
                    size={28}
                    className="text-gray-900"
                    fill="currentColor"
                  />
                ) : (
                  <Play
                    size={28}
                    className="text-gray-900 ml-1"
                    fill="currentColor"
                  />
                )}
              </button>
              <div className="w-12" /> {/* Spacer for balance */}
            </div>
          </div>
        </div>
      </section>

      {/* Results Card */}
      <section className="px-4 pb-4">
        <div className="bg-white rounded-3xl p-5 shadow-xl">
          {/* Result Header */}
          <div className="flex items-center gap-4 mb-5">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${
                result.isMatch
                  ? "bg-gradient-to-br from-green-400 to-green-600"
                  : "bg-gradient-to-br from-amber-400 to-amber-600"
              }`}
            >
              {result.isMatch ? (
                <CheckCircle size={32} className="text-white" />
              ) : (
                <TrendingUp size={32} className="text-white" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {result.isMatch ? "Great Job!" : "Keep Practicing!"}
              </h2>
              <p className="text-gray-500">
                {aiError
                  ? "No sign detected. Please try again or check your camera."
                  : result.isMatch
                    ? "You signed it correctly!"
                    : `We detected "${detectedClass}" instead of "${result.expectedSign}"`}
              </p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {/* Confidence */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-amber-500" />
                <span className="text-xs font-semibold text-gray-500 uppercase">
                  Confidence
                </span>
              </div>
              <p
                className={`text-2xl font-bold ${getConfidenceColor(confidence)}`}
              >
                {formatConfidence(confidence)}
              </p>
            </div>

            {/* Match Status */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target size={16} className="text-green-500" />
                <span className="text-xs font-semibold text-gray-500 uppercase">
                  Match
                </span>
              </div>
              <p
                className={`text-2xl font-bold ${result.isMatch ? "text-green-500" : "text-amber-500"}`}
              >
                {result.isMatch ? "Yes" : "Close"}
              </p>
            </div>
          </div>

          {/* Detection Details */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="w-full text-left mb-4"
          >
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-semibold text-gray-700">
                Detection Details
              </span>
              <ChevronLeft
                size={16}
                className={`text-gray-400 transform transition-transform ${showDetails ? "rotate-90" : "-rotate-90"}`}
              />
            </div>
          </button>

          {showDetails && (
            <div className="bg-gray-50 rounded-xl p-4 mb-4 animate-slide-up">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Detected Class</span>
                  <span
                    className={`text-sm font-semibold ${aiError ? "text-red-500" : "text-gray-900"}`}
                  >
                    {detectedClass}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Expected Sign</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {result.expectedSign}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">
                    Confidence Level
                  </span>
                  <span
                    className={`text-sm font-semibold ${getConfidenceColor(confidence)}`}
                  >
                    {formatConfidence(confidence)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Frames Analyzed</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {result.aiResults.length}
                  </span>
                </div>
                {topPrediction && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">
                        Bounding Box
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {topPrediction.width}x{topPrediction.height}
                      </span>
                    </div>
                  </>
                )}
                {aiError && (
                  <div className="flex items-center gap-2 mt-2">
                    <XCircle size={16} className="text-red-500" />
                    <span className="text-xs text-red-600 font-semibold">
                      No detection or API error. Please check your camera or try
                      again.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleTryAgain}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-200 hover:shadow-xl hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw size={20} />
              Try Again
            </button>

            <div className="flex gap-3">
              <Link href="/learner/learn/lesson" className="flex-1">
                <button className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                  <ChevronLeft size={18} />
                  Back to Lesson
                </button>
              </Link>
              <Link href="/learner/learn" className="flex-1">
                <button className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                  <Home size={18} />
                  Home
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tips Section */}
      {!result.isMatch && (
        <section className="px-4 pb-8 animate-slide-up">
          <div className="bg-gradient-to-br from-amber-50 to-yellow-100 rounded-2xl p-4 border border-yellow-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                <Award size={20} className="text-amber-500" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">
                  Tip for Improvement
                </h3>
                <p className="text-sm text-gray-600">
                  Try focusing on your hand shape and positioning. Watch the
                  tutorial video again and pay attention to the subtle
                  movements. Practice makes perfect!
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
