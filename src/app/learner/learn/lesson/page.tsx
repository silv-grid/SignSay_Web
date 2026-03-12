"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { currentLesson } from "@/lib/constants";
import {
  ChevronLeft,
  MoreVertical,
  Play,
  Clock,
  Maximize,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

export default function LessonPage() {
  return (
    <div className="min-h-screen bg-[var(--foreground)] animate-fade-in">
      {/* Header */}
      <header className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <Link href="/learner/learn">
            <button className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
          <div className="text-center">
            <h1 className="text-white font-semibold">{currentLesson.title}</h1>
            <p className="text-white/60 text-xs">
              {currentLesson.lessonNumber}
            </p>
          </div>
          <button className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <MoreVertical size={20} className="text-white" />
          </button>
        </div>
      </header>

      {/* Video Player */}
      <section className="px-4 pb-4">
        <div className="relative rounded-2xl overflow-hidden bg-gray-800">
          {/* Instructor Badge */}
          <div className="absolute top-3 left-3 z-10">
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1.5">
              <div className="w-6 h-6 rounded-full bg-[var(--primary)]" />
              <span className="text-white text-xs">
                {currentLesson.instructor}
              </span>
            </div>
          </div>

          {/* Speed Badge */}
          <div className="absolute top-3 right-3 z-10">
            <div className="bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
              <span className="text-white text-xs">1x</span>
            </div>
          </div>

          {/* Video Placeholder */}
          <div className="aspect-video bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
            <button className="w-16 h-16 rounded-full bg-[var(--secondary)] flex items-center justify-center hover:scale-105 transition-transform">
              <Play
                size={28}
                className="text-[var(--foreground)] ml-1"
                fill="currentColor"
              />
            </button>
          </div>

          {/* Video Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            {/* Progress Bar */}
            <div className="flex items-center gap-3 mb-2">
              <span className="text-white/80 text-xs">
                {currentLesson.videoProgress}
              </span>
              <div className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-[var(--secondary)] rounded-full" />
              </div>
              <span className="text-white/80 text-xs">
                {currentLesson.videoDuration}
              </span>
            </div>

            {/* Control Icons */}
            <div className="flex items-center justify-center gap-4">
              <button className="text-white/80 hover:text-white transition-colors">
                <Clock size={18} />
              </button>
              <button className="text-white/80 hover:text-white transition-colors">
                <Maximize size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lesson Content Card */}
      <section className="bg-white rounded-t-3xl -mt-2 min-h-[40vh]">
        <div className="px-5 py-6">
          <h2 className="text-xl font-bold text-[var(--foreground)] mb-2">
            {currentLesson.signTitle}
          </h2>
          <p className="text-[var(--muted)]">{currentLesson.signDescription}</p>

          {/* Try it yourself CTA */}
          <Link href="/learner/learn/lesson/practice">
            <Card variant="highlighted" padding="md" className="mt-6" hoverable>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-[var(--foreground)]"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="12" cy="10" r="3" />
                      <path d="M7 21v-2a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v2" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--foreground)]">
                      Try it yourself
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      AI Feedback Mode
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-[var(--foreground)]" />
              </div>
            </Card>
          </Link>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <Button variant="outline" size="md" className="flex-1">
              <Clock size={16} className="mr-2" />
              Slow Mode
            </Button>
            <Button variant="outline" size="md" className="flex-1">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="mr-2"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              Save Sign
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
