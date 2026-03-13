"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock, CheckCircle, ChevronLeft } from "lucide-react";
import {
  alphabetLessons,
  alphabetLetters,
} from "@/lib/constants/alphabet-lessons";
import {
  getAlphabetProgress,
  AlphabetProgress,
} from "@/lib/session";

export default function AlphabetIndexPage() {
  const searchParams = useSearchParams();
  const [progress] = useState<AlphabetProgress>(() => getAlphabetProgress());

  const completedCount = progress?.completedLetters.length ?? 0;
  const unlockedIndex = progress?.currentUnlockedLetterIndex ?? 0;
  const lockedNotice = searchParams.get("locked") === "true";

  const unlockedLetters = useMemo(() => {
    return new Set(
      alphabetLetters
        .slice(0, unlockedIndex + 1)
        .map((letter) => letter.toUpperCase()),
    );
  }, [unlockedIndex]);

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

        {lockedNotice && (
          <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
            That letter is still locked. Complete the previous lesson to unlock it.
          </div>
        )}
      </section>

      <section className="px-5 pt-6">
        <div className="grid grid-cols-1 gap-3">
          {alphabetLessons.map((lesson) => {
            const isUnlocked = unlockedLetters.has(lesson.letter);
            const isCompleted =
              progress?.completedLetters.includes(lesson.letter) ?? false;

            const cardContent = (
              <div
                className={`flex items-center gap-4 p-4 rounded-2xl border shadow-sm transition-all ${
                  isUnlocked
                    ? "bg-white border-gray-100 hover:border-green-200"
                    : "bg-gray-50 border-gray-100 text-gray-400"
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                    isUnlocked
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-400"
                  }`}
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
                ) : isUnlocked ? (
                  <span className="text-sm font-semibold text-green-600">
                    Start
                  </span>
                ) : (
                  <Lock size={18} className="text-gray-300" />
                )}
              </div>
            );

            if (!isUnlocked) {
              return <div key={lesson.letter}>{cardContent}</div>;
            }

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
