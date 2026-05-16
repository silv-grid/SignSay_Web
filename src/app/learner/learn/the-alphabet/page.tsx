"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Award } from "lucide-react";
import { alphabetLesson } from "@/lib/constants/lessons";
import {
  getLessonProgress,
  areAllSubLessonsComplete,
  getOverallProgressPercent,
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

  const progressPercent = progress ? getOverallProgressPercent(progress) : 0;
  const completedSubLessons = progress
    ? Object.values(progress.subLessons).filter((s) => s.status === "completed").length
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Sticky header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="px-4 py-3 flex items-center gap-3">
          <Link href="/learner/learn">
            <button className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
              <ChevronLeft size={18} className="text-gray-600" />
            </button>
          </Link>
          <div className="flex-1">
            <h1 className="text-base font-bold text-gray-900 leading-tight">
              {alphabetLesson.title}
            </h1>
            <p className="text-xs text-gray-400">
              {completedSubLessons} of {alphabetLesson.subLessons.length} sub-lessons complete
            </p>
          </div>
          {progress?.finalAssessmentPassed && (
            <span className="text-[10px] bg-amber-100 text-amber-700 font-bold px-2 py-1 rounded-full flex items-center gap-1">
              <Award size={10} />
              Certified
            </span>
          )}
        </div>
        {/* Animated progress bar */}
        <div className="h-1 bg-gray-100">
          <div
            className="h-full bg-green-500 transition-all duration-700 ease-out"
            style={{ width: mounted ? `${progressPercent}%` : "0%" }}
          />
        </div>
      </header>

      {/* Roadmap */}
      <section className="px-4 pt-5 pb-6">
        <LessonRoadmap
          subLessons={alphabetLesson.subLessons}
          progress={progress}
          onSelectSubLesson={(id) => router.push(`/learner/learn/the-alphabet/${id}`)}
        />
      </section>
    </div>
  );
}
