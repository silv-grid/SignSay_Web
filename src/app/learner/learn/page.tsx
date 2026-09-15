"use client";
import { RecognitionStatus } from "@/components/lessons/recognition-status";
import { useLocalProgress } from "@/lib/hooks/useProgress";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  areAllSubLessonsComplete,
} from "@/lib/lesson-progress";
import { alphabetLesson } from "@/lib/constants/lessons";
import {
  areAllWordSubLessonsComplete,
} from "@/lib/word-lesson-progress";
import { wordLesson } from "@/lib/constants/word-lessons";

export default function LearnPage() {
  const localProgress = useLocalProgress();
  const progress = localProgress?.alphabet ?? null;
  const wordProgress = localProgress?.words ?? null;
  const [today] = useState(() =>
    new Date().toLocaleDateString("en-PH", {
      weekday: "long",
      month: "short",
      day: "numeric",
    }),
  );



  const completedSubLessons = progress
    ? Object.values(progress.subLessons).filter((s) => s.status === "completed")
        .length
    : 0;
  const totalSubLessons = alphabetLesson.subLessons.length;
  const certPercent = progress?.finalAssessmentPassed
    ? 100
    : Math.round((completedSubLessons / totalSubLessons) * 80); // max 80% without final assessment

  const allSubLessonsDone = progress
    ? areAllSubLessonsComplete(progress)
    : false;
  const continueHref = "/learner/learn/the-alphabet";

  const currentModuleStatus =
    completedSubLessons === 0
      ? "start"
      : allSubLessonsDone && progress?.finalAssessmentPassed
        ? "completed"
        : "resume";

  const completedWordSubLessons = wordProgress
    ? Object.values(wordProgress.subLessons).filter((s) => s.status === "completed").length
    : 0;
  const totalWordSubLessons = wordLesson.subLessons.length;
  const allWordsDone = wordProgress ? areAllWordSubLessonsComplete(wordProgress) : false;

  const path = [
    {
      title: "The Alphabet",
      href: "/learner/learn/the-alphabet",
      status:
        currentModuleStatus === "completed"
          ? "completed"
          : completedSubLessons > 0
            ? "resume"
            : "resume",
      subLessons: completedSubLessons,
      totalSubLessons,
    },
    {
      title: "FSL Words",
      href: "/learner/learn/fsl-words",
      status: allWordsDone ? "completed" : completedWordSubLessons > 0 ? "resume" : "resume",
      subLessons: completedWordSubLessons,
      totalSubLessons: totalWordSubLessons,
    },
    { title: "Basic Verbs", href: null, status: "locked", optional: true },
    { title: "At the Market", href: null, status: "locked", optional: true },
    { title: "Emotions", href: null, status: "locked" },
  ];

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/60 via-white to-amber-50/30 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
        <div className="px-5 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Learn FSL
            </h1>
            <p className="text-sm text-gray-500 mt-1">{today}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/learner/profile" className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <span className="text-gray-500">👤</span>
            </Link>
          </div>
        </div>
      </header>
      <RecognitionStatus />
      <Link href="/learner/guide" className="mx-5 mb-6 block rounded-xl border border-green-800 bg-green-800 p-5 text-white hover:bg-green-900"><strong className="block text-lg">Browse every sign</strong><span className="mt-1 block text-sm">Search all supplied alphabet and word demonstrations. No camera needed.</span></Link>

      {/* Certificate Progress Card */}
      <section className="px-5 pt-6">
        <Link href="/learner/learn/certifications">
          <div className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-md border border-green-100 mb-4 cursor-pointer">
            <div className="w-16 h-16 flex items-center justify-center shrink-0">
              <Image src="/logo.png" alt="logo" width={64} height={64} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-green-600 uppercase mb-1">
                Certificate in Progress
              </p>
              <h2 className="text-lg font-bold text-gray-900">
                Basic FSL Certificate
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                  Level 1
                </span>
                <span className="text-xs text-gray-500">
                  {certPercent}% Complete
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${certPercent}%` }}
                />
              </div>
            </div>
            <span className="ml-2 text-green-600 font-bold text-xl">&gt;</span>
          </div>
        </Link>
      </section>

      {/* Current Module Card */}
      <section className="px-5">
        <Link href={continueHref}>
          <div className="bg-yellow-50 rounded-2xl p-4 flex items-center gap-4 shadow border border-yellow-100 mb-4 cursor-pointer">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-green-600 uppercase mb-1">
                {currentModuleStatus === "completed"
                  ? "Completed"
                  : currentModuleStatus === "start"
                    ? "Start"
                    : "Continue"}
              </p>
              <h2 className="text-lg font-bold text-gray-900 truncate">
                Module 1: The Alphabet
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500">
                  {completedSubLessons} of {totalSubLessons} sub-lessons
                  {progress?.finalAssessmentPassed ? " · Certified ✓" : ""}
                </span>
              </div>
            </div>
            <span className="ml-4 w-10 h-10 rounded-full bg-white shadow flex items-center justify-center text-green-600 text-xl font-bold shrink-0">
              &gt;
            </span>
          </div>
        </Link>
      </section>

      {/* Your Path */}
      <section className="px-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-gray-900 text-lg">Your Path</h3>
          <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
            Unit 1
          </span>
        </div>
        <div className="space-y-2">
          {path.map((item, idx) => (
            <div
              key={item.title}
              className={`flex items-center gap-3 p-3 rounded-2xl ${
                item.status === "locked"
                  ? "bg-gray-50 text-gray-400"
                  : "bg-white"
              } border ${
                item.status === "resume"
                  ? "border-yellow-300"
                  : item.status === "completed"
                    ? "border-green-200"
                    : "border-gray-100"
              } shadow-sm relative`}
            >
              <div className="flex flex-col items-center">
                {item.status === "completed" && (
                  <span className="text-green-500 text-xl">✔️</span>
                )}
                {item.status === "resume" && (
                  <span className="text-yellow-400 text-xl">✋</span>
                )}
                {item.status === "locked" && (
                  <span className="text-gray-300 text-xl">🔒</span>
                )}
                {idx < path.length - 1 && (
                  <div
                    className={`w-1 h-8 ${item.status === "locked" ? "bg-gray-200" : "bg-green-200"} mx-auto`}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4
                  className={`font-semibold ${item.status === "locked" ? "text-gray-400" : "text-gray-900"}`}
                >
                  {item.title}
                  {"optional" in item && item.optional && (
                    <span className="text-xs text-gray-400 ml-1">
                      · Optional
                    </span>
                  )}
                </h4>
                {item.status === "resume" && "subLessons" in item && (
                  <span className="text-yellow-600 text-xs font-semibold">
                    {item.subLessons}/{item.totalSubLessons} sub-lessons
                  </span>
                )}
                {item.status === "completed" && (
                  <span className="text-green-600 text-xs font-semibold">
                    Completed
                  </span>
                )}
                {item.status === "locked" && (
                  <span className="text-gray-400 text-xs">
                    Locked
                    {"optional" in item && item.optional ? " · Optional" : ""}
                  </span>
                )}
              </div>
              {item.status === "resume" && item.href && (
                <Link href={item.href}>
                  <button className="ml-auto px-4 py-2 bg-gray-900 text-white rounded-full font-semibold shadow hover:bg-gray-800 text-sm">
                    {("subLessons" in item && item.subLessons === 0) ? "Start" : "Resume"}
                  </button>
                </Link>
              )}
              {item.status === "completed" && item.href && (
                <Link href={item.href}>
                  <button className="ml-auto px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold text-sm hover:bg-green-200">
                    Review
                  </button>
                </Link>
              )}
              {item.status === "locked" && (
                <span className="ml-auto px-4 py-2 bg-gray-100 text-gray-400 rounded-full font-semibold text-sm">
                  Locked
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
