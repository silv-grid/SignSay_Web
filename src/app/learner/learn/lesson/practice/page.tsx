"use client";

import { aiFeedback } from "@/lib/constants";
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RefreshCw,
  Camera,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function PracticeFeedbackPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(true);
  const [progress, setProgress] = useState(45);
  const [showFeedback, setShowFeedback] = useState(true);

  // Simulate recording animation
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setProgress((prev) => (prev < 100 ? prev + 1 : 0));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRecording]);

  return (
    <div className="min-h-screen bg-gray-900 animate-fade-in flex flex-col">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between z-20 relative">
        <Link href="/learner/learn/lesson">
          <button className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors">
            <X size={20} className="text-white" />
          </button>
        </Link>

        {/* Video Feedback Badge */}
        <div className="flex items-center gap-1.5 bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg animate-pulse-slow">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          Video Feedback
        </div>

        {/* Spacer */}
        <div className="w-10" />
      </header>

      {/* Camera View - Full Height */}
      <section className="relative flex-1 flex flex-col">
        {/* Camera Background */}
        <div className="absolute inset-0 bg-linear-to-br from-gray-800 to-gray-900">
          {/* Simulated camera view with hands */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              {/* Hand gesture placeholder */}
              <div className="w-64 h-64 rounded-full bg-linear-to-br from-gray-700 to-gray-800 flex items-center justify-center animate-float">
                <div className="text-center">
                  <div className="text-6xl mb-2">??</div>
                  <p className="text-white/60 text-sm">Your camera view</p>
                </div>
              </div>

              {/* Recording indicator ring */}
              {isRecording && (
                <div className="absolute -inset-4 border-4 border-red-500/50 rounded-full animate-pulse" />
              )}
            </div>
          </div>

          {/* Recording indicator */}
          {isRecording && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-500/80 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
              <span className="text-white text-xs font-medium">REC</span>
            </div>
          )}
        </div>

        {/* AI Feedback Overlay */}
        {showFeedback && (
          <div className="absolute top-1/4 left-4 right-4 z-10 animate-slide-up">
            <div className="bg-linear-to-br from-amber-50 to-yellow-100 rounded-2xl p-4 border border-yellow-200 shadow-xl">
              <div className="flex items-start gap-3">
                {/* Feedback Icon */}
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
                  <Zap size={20} className="text-amber-500" />
                </div>

                {/* Feedback Content */}
                <div className="flex-1">
                  <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider mb-1">
                    {aiFeedback.type === "pacing"
                      ? "Pacing Suggestion"
                      : "Feedback"}
                  </p>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {aiFeedback.message}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {aiFeedback.detail}
                  </p>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setShowFeedback(false)}
                  className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                >
                  <X size={16} className="text-gray-500" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/90 via-black/60 to-transparent pt-20 pb-8 px-4">
          {/* Progress Slider */}
          <div className="mb-8">
            <div className="relative w-full h-1.5 bg-white/20 rounded-full">
              <div
                className="h-full bg-linear-to-r from-amber-400 to-amber-500 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg border-2 border-amber-400"
                style={{ left: `${progress}%`, marginLeft: "-8px" }}
              />
            </div>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center justify-center gap-6">
            {/* Rewind Button */}
            <button className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors group">
              <SkipBack
                size={24}
                className="text-white group-hover:scale-110 transition-transform"
              />
            </button>

            {/* Play/Pause Button */}
            <button
              onClick={() => {
                setIsPlaying(!isPlaying);
                setIsRecording(!isRecording);
              }}
              className="w-18 h-18 rounded-full bg-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
              style={{ width: "72px", height: "72px" }}
            >
              {isPlaying ? (
                <Pause
                  size={32}
                  className="text-gray-900"
                  fill="currentColor"
                />
              ) : (
                <Play
                  size={32}
                  className="text-gray-900 ml-1"
                  fill="currentColor"
                />
              )}
            </button>

            {/* Forward Button */}
            <button className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors group">
              <SkipForward
                size={24}
                className="text-white group-hover:scale-110 transition-transform"
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => setShowFeedback(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-white text-sm font-semibold rounded-full shadow-md hover:bg-amber-600 transition-colors"
            >
              <RefreshCw size={16} />
              Show Feedback
            </button>

            <Link href="/learner/learn">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white text-sm font-semibold rounded-full shadow-md hover:bg-green-600 transition-colors">
                <Camera size={16} />
                Done
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
