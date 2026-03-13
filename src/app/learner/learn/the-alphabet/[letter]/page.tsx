"use client";

import {
  ChevronLeft,
  Play,
  ArrowRight,
  Clock,
  Bookmark,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getAlphabetLesson } from "@/lib/constants/alphabet-lessons";
import { isLetterUnlocked } from "@/lib/session";

export default function AlphabetLessonPage() {
  const router = useRouter();
  const params = useParams<{ letter: string }>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(30);

  const letter = useMemo(
    () => (params?.letter ? params.letter.toString().toUpperCase() : ""),
    [params],
  );

  const lesson = useMemo(() => getAlphabetLesson(letter), [letter]);

  useEffect(() => {
    if (!letter || !lesson) {
      router.replace("/learner/learn/the-alphabet");
      return;
    }

    if (!isLetterUnlocked(letter)) {
      router.replace("/learner/learn/the-alphabet?locked=true");
    }
  }, [letter, lesson, router]);

  if (!lesson) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 animate-fade-in flex flex-col">
      {/* Header */}
      <header className="px-4 pt-4 pb-2 bg-gray-900">
        <div className="flex items-center justify-between">
          <Link href="/learner/learn/the-alphabet">
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <ChevronLeft size={20} className="text-white" />
            </button>
          </Link>
          <div className="text-center">
            <h1 className="text-white font-bold">{lesson.title}</h1>
            <p className="text-white/60 text-xs">
              Lesson {lesson.order + 1} of 26
            </p>
          </div>
          <div className="w-10" />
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
                Instructor: Maria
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
          <div className="aspect-video bg-linear-to-br from-amber-100 to-amber-200 flex items-center justify-center relative">
            <div className="w-full h-full bg-linear-to-br from-amber-50 to-amber-100 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-linear-to-br from-amber-300 to-amber-400 mx-auto mb-2 flex items-center justify-center">
                  <span className="text-4xl">{lesson.letter}</span>
                </div>
                <p className="text-amber-800 text-sm font-medium">Sign Demo</p>
              </div>
            </div>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-16 h-16 rounded-full bg-linear-to-r from-amber-500 to-amber-400 flex items-center justify-center shadow-xl hover:scale-110 transition-transform">
                <Play
                  size={28}
                  className="text-white ml-1"
                  fill="currentColor"
                />
              </div>
            </button>

            <div className="absolute bottom-3 left-3 z-10">
              <div className="flex items-center gap-1 bg-black/40 backdrop-blur-sm rounded-full px-2 py-1">
                <Volume2 size={14} className="text-white" />
              </div>
            </div>
          </div>

          {/* Video Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-white/80 text-xs">0:05</span>
              <div className="flex-1 h-1.5 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-amber-400 to-amber-500 rounded-full transition-all"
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Sign the letter {lesson.letter}
          </h2>
          <p className="text-gray-500">{lesson.description}</p>

          <Link href={`/learner/learn/the-alphabet/${lesson.letter.toLowerCase()}/practice`}>
            <div className="mt-6 bg-linear-to-br from-amber-50 to-yellow-100 rounded-2xl p-4 border border-yellow-200 shadow-md hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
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
        </div>
      </section>
    </div>
  );
}
