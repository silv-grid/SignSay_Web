"use client";

import { currentUser, currentModule, learningModules } from "@/lib/constants";
import {
  Flame,
  ChevronRight,
  Check,
  Lock,
  Hand,
  Award,
  BookOpen,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";

export default function LearnPage() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const progressPercent = currentModule.certificateProgress;
  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset =
    circumference - (progressPercent / 100) * circumference;

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/50 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="animate-slide-up">
            <h1 className="text-2xl font-bold text-gray-900">Learn FSL</h1>
            <p className="text-sm text-gray-500">{today}</p>
          </div>
          <div className="flex items-center gap-3 animate-slide-in-right">
            {/* Streak Badge */}
            <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-100 to-yellow-100 px-3.5 py-2 rounded-full shadow-sm border border-yellow-200/50 hover:shadow-md transition-shadow">
              <Flame
                size={18}
                className="text-amber-500 animate-pulse-slow"
                fill="currentColor"
              />
              <span className="text-sm font-bold text-amber-700">
                {currentUser.streak}
              </span>
            </div>
            {/* Settings */}
            <Link href="/learner/profile">
              <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 hover:shadow-md transition-all">
                <Users size={18} className="text-gray-500" />
              </button>
            </Link>
          </div>
        </div>
      </header>

      {/* Certificate Progress Card - Links to Certifications */}
      <Link href="/learner/learn/certifications">
        <section className="px-5 mb-5 animate-slide-up stagger-1">
          <div className="bg-white rounded-2xl border-2 border-green-200 p-4 shadow-sm hover:shadow-lg hover:border-green-300 transition-all cursor-pointer group">
            <div className="flex items-center gap-4">
              {/* Progress Ring */}
              <div className="relative flex-shrink-0">
                <svg width="88" height="88" className="transform -rotate-90">
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    stroke="#e5e7eb"
                    strokeWidth="6"
                    fill="none"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    stroke="url(#progressGradient)"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient
                      id="progressGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#166534" />
                      <stop offset="100%" stopColor="#22c55e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Award
                    size={28}
                    className="text-green-600 group-hover:scale-110 transition-transform"
                  />
                </div>
              </div>

              {/* Certificate Info */}
              <div className="flex-1">
                <p className="text-xs text-green-600 font-semibold uppercase tracking-wider mb-1">
                  CERTIFICATE IN PROGRESS
                </p>
                <h3 className="font-bold text-gray-900 text-lg">
                  {currentModule.certificateTitle}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    Level 1
                  </span>
                  <span className="text-sm font-semibold text-green-600">
                    {progressPercent}% Complete
                  </span>
                </div>
              </div>

              {/* Arrow indicator */}
              <ChevronRight
                size={24}
                className="text-gray-300 group-hover:text-green-500 group-hover:translate-x-1 transition-all"
              />
            </div>
          </div>
        </section>
      </Link>

      {/* Current Module Card - Links to Lesson */}
      <section className="px-5 mb-6 animate-slide-up stagger-2">
        <div className="bg-gradient-to-br from-amber-50 to-yellow-100 rounded-2xl p-4 border border-yellow-200 shadow-md shadow-yellow-100/50 hover:shadow-lg hover:shadow-yellow-100/60 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              {/* Continue Badge */}
              <div className="inline-flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-semibold mb-3 shadow-sm">
                <ChevronRight size={12} />
                <span>Continue</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                {currentModule.title}
              </h3>
              <p className="text-sm text-gray-600 mt-1.5">
                {currentModule.lesson} • {currentModule.duration}
              </p>
            </div>
            <Link href="/learner/learn/lesson">
              <button className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center hover:scale-110 hover:shadow-xl active:scale-95 transition-all duration-300 group">
                <ChevronRight
                  size={28}
                  className="text-green-600 group-hover:translate-x-0.5 transition-transform"
                />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Learning Path Timeline */}
      <section className="px-5 pb-8 animate-slide-up stagger-3">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">Your Path</h2>
          <span className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-medium">
            Unit 1
          </span>
        </div>

        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-[19px] top-10 bottom-4 w-0.5 bg-gradient-to-b from-green-300 via-green-200 to-gray-200" />

          {/* Timeline Items */}
          <div className="space-y-3">
            {learningModules.map((module, index) => (
              <Link
                key={module.id}
                href={
                  module.status === "locked"
                    ? "#"
                    : module.status === "in-progress"
                      ? "/learner/learn/lesson"
                      : `/learner/learn/${module.id}`
                }
                className={
                  module.status === "locked" ? "cursor-not-allowed" : ""
                }
              >
                <div
                  className={`relative flex items-start gap-4 p-3 rounded-xl transition-all duration-300 ${
                    module.status === "in-progress"
                      ? "bg-yellow-50/70 border border-yellow-200 hover:bg-yellow-100/70"
                      : module.status === "completed"
                        ? "hover:bg-green-50/50"
                        : "opacity-60"
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Status Icon */}
                  <div className="relative z-10 flex-shrink-0">
                    {module.status === "completed" ? (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md shadow-green-200">
                        <Check
                          size={20}
                          className="text-white"
                          strokeWidth={3}
                        />
                      </div>
                    ) : module.status === "in-progress" ? (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-md shadow-yellow-200 animate-pulse-slow">
                        <Hand size={20} className="text-white" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center">
                        <Lock size={16} className="text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Module Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3
                          className={`font-semibold ${
                            module.status === "locked"
                              ? "text-gray-400"
                              : "text-gray-900"
                          }`}
                        >
                          {module.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {module.status === "completed" && (
                            <span className="text-green-600 font-medium">
                              Completed
                            </span>
                          )}
                          {module.status === "in-progress" && (
                            <span className="text-amber-600 font-medium">
                              Lesson {module.currentLesson}/
                              {module.totalLessons}
                            </span>
                          )}
                          {module.status === "locked" && "Locked"}
                          {module.type === "optional" && (
                            <span className="ml-1 text-gray-400">
                              • Optional
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Resume Button for in-progress */}
                      {module.status === "in-progress" && (
                        <button className="px-4 py-1.5 bg-gray-900 text-white text-sm font-semibold rounded-full shadow-sm hover:bg-gray-800 transition-colors">
                          Resume
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
