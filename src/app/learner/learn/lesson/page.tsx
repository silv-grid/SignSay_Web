"use client";

import { currentLesson } from "@/lib/constants";
import {
  ChevronLeft,
  MoreVertical,
  Play,
  ArrowRight,
  Clock,
  Bookmark,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function LessonPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(30);

  return (
    <div className="min-h-screen bg-gray-900 animate-fade-in flex flex-col">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 bg-gray-900">
        <div className="flex items-center justify-between">
          <Link href="/learner/learn/certifications">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
          <div className="text-center">
            <h1 className="text-white font-bold">{currentLesson.title}</h1>
            <p className="text-white/60 text-xs">
              {currentLesson.lessonNumber}
            </p>
          </div>
          {/* <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
            <MoreVertical size={20} className="text-white" />
          </button> */}
        </div>
      </header>

      {/* Video Player */}
      <section className="px-4 pb-4 shrink-0">
        <div className="relative rounded-2xl overflow-hidden bg-linear-to-br from-gray-700 to-gray-900 shadow-2xl">
          {/* Instructor Badge */}
          <div className="absolute top-3 left-3 z-10">
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1.5">
              <div className="w-6 h-6 rounded-full bg-linear-to-br from-green-400 to-green-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">M</span>
              </div>
              <span className="text-white text-xs font-medium">
                {currentLesson.instructor}
              </span>
            </div>
          </div>

          {/* Speed Badge */}
          <div className="absolute top-3 right-3 z-10">
            <div className="bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1">
              <span className="text-white text-xs font-medium">1x</span>
            </div>
          </div>

          {/* Video Placeholder - Instructor Image */}
          <div className="aspect-video bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center relative">
            {/* Placeholder for instructor video */}
            <div className="w-full h-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-300 to-amber-400 mx-auto mb-2 flex items-center justify-center">
                  <span className="text-4xl">??</span>
                </div>
                <p className="text-amber-800 text-sm font-medium">Sign Demo</p>
              </div>
            </div>

            {/* Play Button Overlay */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 flex items-center justify-center shadow-xl hover:scale-110 transition-transform">
                <Play
                  size={28}
                  className="text-white ml-1"
                  fill="currentColor"
                />
              </div>
            </button>

            {/* Volume Indicator */}
            <div className="absolute bottom-3 left-3 z-10">
              <div className="flex items-center gap-1 bg-black/40 backdrop-blur-sm rounded-full px-2 py-1">
                <Volume2 size={14} className="text-white" />
              </div>
            </div>
          </div>

          {/* Video Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-white/80 text-xs">0:05</span>
              <div className="flex-1 h-1.5 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-white/80 text-xs">0:12</span>
            </div>
          </div>
        </div>
      </section>

      {/* Lesson Content Card */}
      <section className="bg-white rounded-t-3xl flex-1 min-h-[45vh] shadow-2xl">
        <div className="px-5 py-6">
          {/* Lesson Title */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {currentLesson.signTitle}
          </h2>
          <p className="text-gray-500">{currentLesson.signDescription}</p>

          {/* Try it yourself CTA - Yellow/Amber Card */}
          <Link href="/learner/learn/lesson/practice">
            <div className="mt-6 bg-gradient-to-br from-amber-50 to-yellow-100 rounded-2xl p-4 border border-yellow-200 shadow-md hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Camera Icon */}
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-gray-700"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="18" cy="7" r="1" fill="currentColor" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Try it yourself</h3>
                    <p className="text-xs text-gray-500">AI Feedback Mode</p>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:bg-gray-50 transition-colors">
                  <ArrowRight
                    size={20}
                    className="text-gray-700 group-hover:translate-x-0.5 transition-transform"
                  />
                </div>
              </div>
            </div>
          </Link>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all">
              <Clock size={16} />
              Slow Mode
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all">
              <Bookmark size={16} />
              Save Sign
            </button>
          </div>

          {/* Video Controls at bottom */}
          {/* <div className="mt-8 flex items-center justify-center gap-6">
            <button className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-gray-600"
              >
                <polygon points="19 20 9 12 19 4 19 20" />
                <line x1="5" y1="19" x2="5" y2="5" />
              </svg>
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-16 h-16 rounded-full bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
            >
              <Play size={28} className="text-white ml-1" fill="currentColor" />
            </button>
            <button className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-gray-600"
              >
                <polygon points="5 4 15 12 5 20 5 4" />
                <line x1="19" y1="5" x2="19" y2="19" />
              </svg>
            </button>
          </div> */}

          {/* Progress Slider */}
          {/* <div className="mt-4 px-4">
            <div className="w-full h-1.5 bg-gray-200 rounded-full">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md border-2 border-amber-400" />
              </div>
            </div>
          </div> */}
        </div>
      </section>
    </div>
  );
}
