"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { aiFeedback } from "@/lib/constants";
import { X, Play, Pause, SkipBack, SkipForward, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function PracticeFeedbackPage() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--foreground)] animate-fade-in">
      {/* Header */}
      <header className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <Link href="/learner/learn/lesson">
            <button className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <X size={20} className="text-white" />
            </button>
          </Link>
          <Badge variant="primary" size="md" className="bg-[var(--error)]">
            <span className="w-1.5 h-1.5 rounded-full bg-white mr-1.5 animate-pulse" />
            Video Feedback
          </Badge>
          <div className="w-9" /> {/* Spacer for alignment */}
        </div>
      </header>

      {/* Video Player with Feedback */}
      <section className="relative flex-1">
        {/* Video Background */}
        <div className="aspect-[9/16] max-h-[60vh] mx-4 rounded-2xl overflow-hidden bg-gradient-to-br from-gray-700 to-gray-900 relative">
          {/* User Video Placeholder */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full bg-gray-600 flex items-center justify-center">
              <span className="text-4xl">👋</span>
            </div>
          </div>

          {/* AI Feedback Overlay */}
          <div className="absolute top-1/4 left-4 right-4">
            <Card
              variant="elevated"
              padding="md"
              className="bg-white/95 backdrop-blur-sm"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--secondary)]/20 flex items-center justify-center flex-shrink-0">
                  <RefreshCw
                    size={16}
                    className="text-[var(--secondary-dark)]"
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--foreground)]">
                    {aiFeedback.title}
                  </h3>
                  <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                    {aiFeedback.message}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {aiFeedback.detail}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Video Controls */}
        <div className="px-4 py-6">
          {/* Progress Slider */}
          <div className="relative w-full h-1 bg-white/30 rounded-full mb-6">
            <div className="absolute left-0 top-0 h-full w-1/3 bg-[var(--secondary)] rounded-full" />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-[var(--secondary)] rounded-full shadow-lg"
              style={{ left: "33%" }}
            />
          </div>

          {/* Playback Controls */}
          <div className="flex items-center justify-center gap-6">
            <button className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <SkipBack size={24} className="text-white" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-16 h-16 rounded-full bg-[var(--secondary)] flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? (
                <Pause
                  size={28}
                  className="text-[var(--foreground)]"
                  fill="currentColor"
                />
              ) : (
                <Play
                  size={28}
                  className="text-[var(--foreground)] ml-1"
                  fill="currentColor"
                />
              )}
            </button>

            <button className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <SkipForward size={24} className="text-white" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
