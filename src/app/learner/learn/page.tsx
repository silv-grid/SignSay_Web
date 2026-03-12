"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { currentUser, currentModule, learningModules } from "@/lib/constants";
import { Flame, ChevronRight, Check, Lock, Hand } from "lucide-react";
import Link from "next/link";

export default function LearnPage() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Learn FSL
            </h1>
            <p className="text-sm text-[var(--muted)]">{today}</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Streak Badge */}
            <div className="flex items-center gap-1 bg-[var(--secondary)]/10 px-3 py-1.5 rounded-full">
              <Flame size={16} className="text-[var(--secondary)]" />
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {currentUser.streak}
              </span>
            </div>
            {/* Settings */}
            <button className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-[var(--muted)]"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Certificate Progress Card */}
      <section className="px-5 mb-4">
        <Card variant="outlined" padding="md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[var(--primary)] font-medium uppercase tracking-wide mb-1">
                CERTIFICATE IN PROGRESS
              </p>
              <h3 className="font-semibold text-[var(--foreground)]">
                {currentModule.certificateTitle}
              </h3>
              <p className="text-xs text-[var(--muted)] mt-1">Level 1</p>
            </div>
            <div className="text-right">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {currentModule.certificateProgress}% Completed
              </span>
            </div>
          </div>
        </Card>
      </section>

      {/* Current Module Card */}
      <section className="px-5 mb-6">
        <Card variant="highlighted" padding="md">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Badge variant="primary" size="sm" className="mb-2">
                <ChevronRight size={12} className="mr-0.5" />
                Continue
              </Badge>
              <h3 className="text-lg font-bold text-[var(--foreground)]">
                {currentModule.title}
              </h3>
              <p className="text-sm text-[var(--muted)] mt-1">
                {currentModule.lesson} • {currentModule.duration}
              </p>
            </div>
            <Link href={`/learner/learn/greetings/lesson-2`}>
              <button className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center hover:scale-105 transition-transform">
                <ChevronRight size={24} className="text-[var(--foreground)]" />
              </button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Learning Path Timeline */}
      <section className="px-5 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Your Path
          </h2>
          <span className="text-sm text-[var(--muted)]">Unit 1</span>
        </div>

        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-[17px] top-8 bottom-8 w-0.5 bg-[var(--border)]" />

          {/* Timeline Items */}
          <div className="space-y-4">
            {learningModules.map((module, index) => (
              <div key={module.id} className="relative flex items-start gap-4">
                {/* Status Icon */}
                <div className="relative z-10 flex-shrink-0">
                  {module.status === "completed" ? (
                    <div className="w-9 h-9 rounded-full bg-[var(--primary)] flex items-center justify-center">
                      <Check size={18} className="text-white" />
                    </div>
                  ) : module.status === "in-progress" ? (
                    <div className="w-9 h-9 rounded-full bg-[var(--secondary)] flex items-center justify-center">
                      <Hand size={18} className="text-[var(--foreground)]" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[var(--surface)] border-2 border-[var(--border)] flex items-center justify-center">
                      <Lock size={14} className="text-[var(--muted)]" />
                    </div>
                  )}
                </div>

                {/* Module Content */}
                <div className="flex-1 pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3
                        className={`font-medium ${
                          module.status === "locked"
                            ? "text-[var(--muted)]"
                            : "text-[var(--foreground)]"
                        }`}
                      >
                        {module.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        {module.status === "completed" && "Completed"}
                        {module.status === "in-progress" &&
                          `Lesson ${module.currentLesson}/${module.totalLessons}`}
                        {module.status === "locked" && "Locked"}
                        {module.type === "optional" && " • Optional"}
                      </p>
                    </div>
                  </div>

                  {/* Action Button for in-progress */}
                  {module.status === "in-progress" && (
                    <Link href={`/learner/learn/${module.id}`}>
                      <Button variant="secondary" size="sm" className="mt-2">
                        Resume
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
