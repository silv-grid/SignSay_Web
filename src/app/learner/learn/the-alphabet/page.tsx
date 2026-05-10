"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Clock,
  BookOpen,
  Star,
  Award,
  Target,
} from "lucide-react";
import { alphabetLesson } from "@/lib/constants/lessons";
import {
  getLessonProgress,
  areAllSubLessonsComplete,
  getOverallProgressPercent,
  getFirstAvailableSubLesson,
  type LessonProgress,
} from "@/lib/lesson-progress";
import { LessonRoadmap } from "@/components/lessons/lesson-roadmap";

export default function AlphabetOverviewPage() {
  const router = useRouter();
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const p = getLessonProgress();
    setProgress(p);
    setMounted(true);
  }, []);

  const allDone = progress ? areAllSubLessonsComplete(progress) : false;
  const progressPercent = progress ? getOverallProgressPercent(progress) : 0;
  const firstAvailable = progress ? getFirstAvailableSubLesson(progress) : null;

  const completedSubLessons = progress
    ? Object.values(progress.subLessons).filter((s) => s.status === "completed").length
    : 0;

  const handleSelectSubLesson = (id: string) => {
    router.push(`/learner/learn/the-alphabet/${id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/60 via-white to-amber-50/30 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100/50">
        <div className="px-5 py-4 flex items-center justify-between">
          <Link href="/learner/learn">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-bold text-gray-900">
              {alphabetLesson.title}
            </h1>
            <p className="text-xs text-gray-500">
              {completedSubLessons} of {alphabetLesson.subLessons.length} sub-lessons complete
            </p>
          </div>
          <div className="w-10" />
        </div>
      </header>

      {/* Hero card */}
      <section className="px-5 pt-6">
        <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-2xl p-5 shadow-lg text-white mb-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-green-200 text-xs font-semibold uppercase tracking-wide mb-1">
                Lesson 1
              </p>
              <h2 className="text-xl font-bold">The FSL Alphabet</h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <BookOpen size={24} className="text-white" />
            </div>
          </div>
          <p className="text-green-100 text-sm leading-relaxed mb-4">
            {alphabetLesson.description}
          </p>

          {/* Progress bar */}
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-green-200">Overall Progress</span>
              <span className="text-white font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-500"
                style={{ width: `${mounted ? progressPercent : 0}%` }}
              />
            </div>
          </div>

          {/* Stats row */}
          <div className="flex gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-green-200">
              <Target size={12} />
              <span>27 signs</span>
            </div>
            <div className="flex items-center gap-1.5 text-green-200">
              <Clock size={12} />
              <span>~45 min</span>
            </div>
            <div className="flex items-center gap-1.5 text-green-200">
              <Star size={12} />
              <span>6 sub-lessons</span>
            </div>
          </div>
        </div>
      </section>

      {/* Learning goals */}
      <section className="px-5 mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="text-sm font-bold text-gray-900 mb-3">
            What you&apos;ll learn
          </h3>
          <div className="space-y-2">
            {[
              "Sign all 27 FSL alphabet letters including the Filipino Ng",
              "Distinguish visually similar hand shapes",
              "Build muscle memory for each letter",
              "Pass assessments to earn your certificate",
            ].map((goal) => (
              <div key={goal} className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-green-600 text-xs font-bold">✓</span>
                </div>
                <p className="text-sm text-gray-600">{goal}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA button */}
      {mounted && (
        <section className="px-5 mb-4">
          {allDone && progress?.finalAssessmentPassed ? (
            <Link href="/learner/learn/the-alphabet/certificate">
              <button className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold rounded-2xl shadow-lg hover:from-amber-600 hover:to-amber-700 transition-all flex items-center justify-center gap-2">
                <Award size={20} />
                View Certificate
              </button>
            </Link>
          ) : allDone ? (
            <Link href="/learner/learn/the-alphabet/final-assessment">
              <button className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold rounded-2xl shadow-lg hover:from-amber-600 hover:to-amber-700 transition-all flex items-center justify-center gap-2">
                <Star size={20} />
                Take Final Assessment
              </button>
            </Link>
          ) : firstAvailable ? (
            <Link href={`/learner/learn/the-alphabet/${firstAvailable}`}>
              <button className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2">
                <BookOpen size={20} />
                {completedSubLessons === 0 ? "Start Learning" : "Continue"}
              </button>
            </Link>
          ) : null}
        </section>
      )}

      {/* Roadmap */}
      <section className="px-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900">Lesson Roadmap</h3>
          {progress?.finalAssessmentPassed && (
            <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-1 rounded-full flex items-center gap-1">
              <Award size={12} />
              Certified
            </span>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <LessonRoadmap
            subLessons={alphabetLesson.subLessons}
            progress={progress}
            onSelectSubLesson={handleSelectSubLesson}
          />
        </div>

        {/* Final assessment destination note */}
        {allDone && !progress?.finalAssessmentPassed && (
          <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs text-amber-700 font-semibold">
              🎯 All sub-lessons complete! Take the Final Assessment to earn your certificate.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
