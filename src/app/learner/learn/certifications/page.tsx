"use client";

import { useEffect, useState } from "react";
import {
  getLessonProgress,
  getOverallProgressPercent,
} from "@/lib/lesson-progress";
import {
  getWordLessonProgress,
  getWordOverallProgressPercent,
} from "@/lib/word-lesson-progress";
import { alphabetLesson } from "@/lib/constants/lessons";
import { wordLesson } from "@/lib/constants/word-lessons";
import {
  ChevronLeft,
  CheckCircle,
  Lock,
  Award,
  ArrowRight,
  GraduationCap,
  BookOpen,
  Clock,
  Briefcase,
  HeartPulse,
  Users,
} from "lucide-react";
import Link from "next/link";

interface BasicFSLProgress {
  alphabetCompleted: number;
  alphabetTotal: number;
  alphabetPercent: number;
  wordCompleted: number;
  wordTotal: number;
  wordPercent: number;
  totalCompleted: number;
  totalModules: number;
  overallPercent: number;
  alphabetCertEarned: boolean;
  wordCertEarned: boolean;
  bothEarned: boolean;
  status: "earned" | "in-progress" | "not-started";
}

function computeProgress(): BasicFSLProgress {
  const alpProgress = getLessonProgress();
  const wordProgress = getWordLessonProgress();

  const alphabetTotal = alphabetLesson.subLessons.length;
  const wordTotal = wordLesson.subLessons.length;

  const alphabetCompleted = alphabetLesson.subLessons.filter(
    (sl) => alpProgress.subLessons[sl.id]?.status === "completed",
  ).length;
  const wordCompleted = wordLesson.subLessons.filter(
    (sl) => wordProgress.subLessons[sl.id]?.status === "completed",
  ).length;

  const alphabetPercent = getOverallProgressPercent(alpProgress);
  const wordPercent = getWordOverallProgressPercent(wordProgress);
  const overallPercent = Math.round((alphabetPercent + wordPercent) / 2);

  const alphabetCertEarned = alpProgress.finalAssessmentPassed;
  const wordCertEarned = wordProgress.finalAssessmentPassed;
  const bothEarned = alphabetCertEarned && wordCertEarned;

  const totalCompleted = alphabetCompleted + wordCompleted;
  const totalModules = alphabetTotal + wordTotal;
  const hasAnyProgress = totalCompleted > 0 || overallPercent > 0;

  const status = bothEarned
    ? "earned"
    : hasAnyProgress
      ? "in-progress"
      : "not-started";

  return {
    alphabetCompleted,
    alphabetTotal,
    alphabetPercent,
    wordCompleted,
    wordTotal,
    wordPercent,
    totalCompleted,
    totalModules,
    overallPercent,
    alphabetCertEarned,
    wordCertEarned,
    bothEarned,
    status,
  };
}

const futureCerts = [
  {
    id: "workplace-fsl",
    title: "Workplace & Daily Life FSL",
    icon: Briefcase,
    description:
      "Signs for office communication, market transactions, public transport, and everyday social interactions.",
    modules: "~15 Modules",
    color: "blue",
  },
  {
    id: "professional-fsl",
    title: "Professional & Healthcare FSL",
    icon: HeartPulse,
    description:
      "Medical consultations, legal contexts, school environments, and formal professional settings.",
    modules: "~18 Modules",
    color: "purple",
  },
  {
    id: "community-fsl",
    title: "Community & Cultural FSL",
    icon: Users,
    description:
      "Deep-dive into Deaf culture, community events, storytelling, and advanced conversational FSL.",
    modules: "~20 Modules",
    color: "rose",
  },
];

export default function CertificationsPage() {
  const [progress, setProgress] = useState<BasicFSLProgress | null>(null);

  useEffect(() => {
    setProgress(computeProgress());
  }, []);

  const getContinueLink = () => {
    if (!progress) return "/learner/learn/the-alphabet";
    if (!progress.alphabetCertEarned) return "/learner/learn/the-alphabet";
    return "/learner/learn/fsl-words";
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/30 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-6 animate-slide-up">
          <Link href="/learner/learn">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 hover:shadow-md transition-all">
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
          </Link>
          <h1 className="text-lg font-bold text-gray-900">
            Certification Paths
          </h1>
        </div>

        <div className="animate-slide-up stagger-1">
          <h2 className="text-2xl font-bold text-gray-900">Your Progress</h2>
          <p className="text-sm text-gray-500 mt-1">
            Track your FSL mastery and earn certificates.
          </p>
        </div>
      </header>

      <section className="px-5 pb-8 space-y-4">
        {/* ── Basic FSL Certificate ── */}
        <div
          className={`rounded-2xl p-5 transition-all duration-300 animate-slide-up ${
            progress?.status === "earned"
              ? "bg-linear-to-br from-green-50 to-emerald-100 border border-green-200 shadow-md"
              : progress?.status === "in-progress"
                ? "bg-linear-to-br from-amber-50 to-yellow-100 border border-yellow-200 shadow-md"
                : "bg-linear-to-br from-amber-50 to-yellow-100 border border-yellow-200 shadow-md"
          }`}
          style={{ animationDelay: "0.2s" }}
        >
          {/* Status badge + icon */}
          <div className="flex items-center justify-between mb-4">
            {progress?.status === "earned" ? (
              <div className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                <CheckCircle size={14} />
                Earned
              </div>
            ) : progress?.status === "in-progress" ? (
              <div className="flex items-center gap-1.5 bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold">
                <BookOpen size={14} />
                In Progress
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold">
                <BookOpen size={14} />
                Not Started
              </div>
            )}
            <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center">
              <GraduationCap
                size={24}
                className={
                  progress?.status === "earned"
                    ? "text-green-600"
                    : "text-amber-500"
                }
              />
            </div>
          </div>

          <div className="flex items-start gap-4">
            {progress?.status === "earned" && (
              <div className="w-14 h-14 rounded-full bg-linear-to-br from-green-100 to-emerald-200 flex items-center justify-center shrink-0 shadow-sm">
                <Award size={28} className="text-green-600" />
              </div>
            )}

            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">
                Basic FSL Certificate
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">
                {progress
                  ? `${progress.totalCompleted}/${progress.totalModules} Sub-lessons Completed`
                  : "Loading..."}
              </p>

              {/* Per-lesson progress breakdown */}
              {progress && (
                <div className="mt-4 space-y-3">
                  {/* Alphabet track */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-gray-700">
                          The Alphabet
                        </span>
                        {progress.alphabetCertEarned && (
                          <CheckCircle size={12} className="text-green-500" />
                        )}
                      </div>
                      <span className="text-xs text-gray-500">
                        {progress.alphabetCompleted}/{progress.alphabetTotal}{" "}
                        sub-lessons
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-green-500 to-green-400 transition-all duration-1000"
                        style={{ width: `${progress.alphabetPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Words track */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-gray-700">
                          FSL Words
                        </span>
                        {progress.wordCertEarned && (
                          <CheckCircle size={12} className="text-green-500" />
                        )}
                      </div>
                      <span className="text-xs text-gray-500">
                        {progress.wordCompleted}/{progress.wordTotal} sub-lessons
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-green-500 to-green-400 transition-all duration-1000"
                        style={{ width: `${progress.wordPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Overall */}
                  <div className="flex justify-between items-center pt-1 border-t border-yellow-200">
                    <span className="text-xs text-gray-500">
                      Overall Progress
                    </span>
                    <span className="text-xs font-bold text-gray-700">
                      {progress.overallPercent}%
                    </span>
                  </div>
                </div>
              )}

              {/* Action */}
              <div className="mt-4">
                {progress?.status === "earned" ? (
                  <Link href="/learner/grand-certificate">
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-green-200 text-green-700 text-sm font-semibold rounded-xl hover:bg-green-50 hover:border-green-300 transition-all">
                      <Award size={16} />
                      View Certificate
                    </button>
                  </Link>
                ) : (
                  <Link href={getContinueLink()}>
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-linear-to-r from-green-600 to-green-500 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg hover:from-green-700 hover:to-green-600 transition-all group">
                      Continue Learning
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Future cert paths ── */}
        {futureCerts.map((cert, index) => {
          const Icon = cert.icon;
          return (
            <div
              key={cert.id}
              className="rounded-2xl p-5 bg-gray-50 border border-gray-200 opacity-80 animate-slide-up"
              style={{ animationDelay: `${(index + 3) * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-xs font-semibold">
                    <Lock size={11} />
                    Locked
                  </div>
                  <div className="flex items-center gap-1.5 bg-sky-100 text-sky-600 px-3 py-1 rounded-full text-xs font-semibold">
                    <Clock size={11} />
                    Coming Soon
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center">
                  <Icon size={22} className="text-gray-400" />
                </div>
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-500">{cert.title}</h3>
                <p className="text-xs text-gray-400 mt-1">{cert.modules}</p>

                <p className="text-sm text-gray-400 mt-3 leading-relaxed">
                  {cert.description}
                </p>

                <p className="text-xs text-gray-400 mt-3 font-medium">
                  Complete Basic FSL Certificate to unlock.
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
