"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle, ChevronLeft, Sparkles } from "lucide-react";
import { alphabetLessons } from "@/lib/constants/alphabet-lessons";
import { getAlphabetProgress, AlphabetProgress } from "@/lib/session";

export default function AlphabetIndexPage() {
  const [progress] = useState<AlphabetProgress>(() => getAlphabetProgress());
  const [showCelebration] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    const params = new URLSearchParams(window.location.search);
    return params.get("completed") === "true";
  });

  const completedCount = progress?.completedLetters.length ?? 0;

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/60 via-white to-amber-50/30 animate-fade-in pb-24">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
        <div className="px-5 py-4 flex items-center justify-between">
          <Link href="/learner/learn">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-bold text-gray-900">The Alphabet</h1>
            <p className="text-xs text-gray-500">{completedCount}/26 completed</p>
          </div>
          <div className="w-10" />
        </div>
      </header>

      <section className="px-5 pt-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-green-100">
          <p className="text-xs font-bold text-green-600 uppercase mb-1">
            Progress
          </p>
          <h2 className="text-lg font-bold text-gray-900">
            {completedCount} of 26 letters
          </h2>
          <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{ width: `${(completedCount / 26) * 100}%` }}
            />
          </div>
        </div>

        {showCelebration && (
          <div className="mt-4 rounded-2xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700 flex items-center gap-2">
            <Sparkles size={16} className="text-green-600" />
            You finished the alphabet! Amazing work.
          </div>
        )}
      </section>

      <section className="px-5 pt-6">
        <div className="grid grid-cols-1 gap-3">
          {alphabetLessons.map((lesson) => {
            const isCompleted =
              progress?.completedLetters.includes(lesson.letter) ?? false;

            const cardContent = (
              <div
                className="flex items-center gap-4 p-4 rounded-2xl border shadow-sm transition-all bg-white border-gray-100 hover:border-green-200"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold bg-green-100 text-green-700"
                >
                  {lesson.letter}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-gray-500">{lesson.description}</p>
                </div>
                {isCompleted ? (
                  <CheckCircle size={20} className="text-green-500" />
                ) : (
                  <span className="w-5 h-5 rounded-full border-2 border-gray-300" />
                )}
              </div>
            );

            return (
              <Link
                key={lesson.letter}
                href={`/learner/learn/the-alphabet/${lesson.letter.toLowerCase()}`}
                className="block"
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
