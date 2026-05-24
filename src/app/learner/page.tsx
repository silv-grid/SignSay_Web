"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import { useUserProfile } from "@/lib/hooks";
import {
  Play,
  Lock,
  Trophy,
  Zap,
  BookOpen,
  Target,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import {
  getLessonProgress,
  getOverallProgressPercent,
  getLatestActiveSubLesson,
  type LessonProgress,
} from "@/lib/lesson-progress";
import { alphabetLesson } from "@/lib/constants/lessons";
import {
  getDailyMissionStatus,
  getDaysActive,
  getWeakestLetter,
  getAICoachMessage,
} from "@/lib/daily-activity";

export default function LearnerHomePage() {
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const profile = useUserProfile();

  useEffect(() => {
    setProgress(getLessonProgress());
  }, []);

  const displayName = profile?.name ?? "Guest";
  const overallProgress = progress ? getOverallProgressPercent(progress) : 0;

  const completedCount = progress
    ? Object.values(progress.subLessons).filter((s) => s.status === "completed")
        .length
    : 0;

  const latestSubLessonId = progress ? getLatestActiveSubLesson(progress) : null;
  const latestSubLesson = latestSubLessonId
    ? alphabetLesson.subLessons.find((sl) => sl.id === latestSubLessonId) ?? null
    : null;

  const resumeHref = latestSubLessonId
    ? `/learner/learn/the-alphabet/${latestSubLessonId}`
    : "/learner/learn/the-alphabet";

  const missionStatus = progress
    ? getDailyMissionStatus(progress)
    : { studiedToday: false, reviewedToday: false, assessedToday: false, completedCount: 0 };

  const daysActive = progress
    ? getDaysActive(progress, profile?.memberSince ?? undefined)
    : 0;

  const weakestLetter = progress ? getWeakestLetter(progress) : null;
  const aiMessage = getAICoachMessage(latestSubLesson);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Gradient Background */}
      <div className="gradient-hero gradient-mesh relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-br from-secondary/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-20 left-0 w-24 h-24 bg-linear-to-br from-primary/10 to-transparent rounded-full blur-2xl" />

        {/* Header */}
        <header className="px-5 pt-6 pb-4 relative z-10 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar
                size="md"
                fallback={displayName}
                className="ring-2 ring-primary/20 ring-offset-2"
              />
              <div>
                <p className="text-xs text-primary font-medium uppercase tracking-wider">
                  Mabuhay,
                </p>
                <h1 className="text-xl font-bold text-foreground">
                  {displayName}
                </h1>
              </div>
            </div>
            <Image src="/logo.png" alt="SignSay" width={40} height={40} className="rounded-xl" />
          </div>

          {/* Current Level Badge */}
          <div
            className="mt-4 animate-slide-up stagger-1"
            style={{ animationFillMode: "both" }}
          >
            <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-soft">
              <div className="w-6 h-6 rounded-full bg-linear-to-br from-primary to-primary-light flex items-center justify-center">
                <BookOpen size={12} className="text-white" />
              </div>
              <div>
                <span className="text-[10px] text-muted uppercase tracking-wider block">
                  Current Level
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {profile?.role ?? "Learner"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Progress Ring Section with Glow Effect */}
        <section
          className="flex justify-center py-8 relative animate-scale-in stagger-2"
          style={{ animationFillMode: "both" }}
        >
          {/* Background decorative ring */}
          <div className="absolute w-46 h-46 rounded-full border-4 border-dashed border-primary/10 animate-pulse-slow top-5" />

          <div className="relative">
            <ProgressRing
              progress={overallProgress}
              size={160}
              strokeWidth={12}
              color="primary"
              glow={true}
            />
            <div className="absolute -top-2 -right-2 animate-float">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-glow-yellow">
                <Image src="/logo.png" alt="SignSay" width={40} height={40} />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* AI Coach Card - Premium Design */}
      <section
        className="px-5 -mt-4 mb-6 relative z-10 animate-slide-up stagger-3"
        style={{ animationFillMode: "both" }}
      >
        <Card
          variant="elevated"
          className="bg-linear-to-r from-primary to-primary-light text-white p-5 shadow-glow-green overflow-hidden relative"
        >
          {/* Decorative pattern */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Zap size={16} className="text-secondary" />
                </div>
                <span className="font-bold text-lg">AI Coach Ready</span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                {aiMessage}
              </p>
            </div>
            <Link
              href="/learner/learn"
              className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center ml-4 hover:scale-105 active:scale-95 transition-transform shadow-glow-yellow group"
            >
              <Play
                size={24}
                className="text-foreground ml-1 group-hover:scale-110 transition-transform"
                fill="currentColor"
              />
            </Link>
          </div>
        </Card>
      </section>

      {/* Quick Actions Grid - Modern Cards */}
      <section className="px-5 mb-6">
        <div className="grid grid-cols-2 gap-4">
          {/* Daily Mission Card */}
          <Link
            href="/learner/learn"
            className="animate-slide-up stagger-4"
            style={{ animationFillMode: "both" }}
          >
            <div className="relative bg-linear-to-br from-secondary/10 to-secondary/5 rounded-2xl p-4 border border-secondary/20 interactive overflow-hidden group">
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 animate-shimmer" />
              </div>

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-secondary to-secondary-light flex items-center justify-center mb-3 shadow-glow-yellow">
                  <Target size={22} className="text-white" />
                </div>
                <span className="font-bold text-foreground text-sm mb-1">
                  Daily Mission
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${missionStatus.studiedToday ? "bg-secondary" : "bg-border"}`}></span>
                    <span className={`w-2.5 h-2.5 rounded-full ${missionStatus.reviewedToday ? "bg-secondary" : "bg-border"}`}></span>
                    <span className={`w-2.5 h-2.5 rounded-full ${missionStatus.assessedToday ? "bg-secondary" : "bg-border"}`}></span>
                  </div>
                  <span className="text-xs font-medium text-muted">{missionStatus.completedCount}/3</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Practice Challenge Card */}
          <Link
            href="/learner/learn"
            className="animate-slide-up stagger-5"
            style={{ animationFillMode: "both" }}
          >
            <div className="relative bg-linear-to-br from-primary/10 to-primary/5 rounded-2xl p-4 border border-primary/20 interactive overflow-hidden group">
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 animate-shimmer" />
              </div>

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-primary to-primary-light flex items-center justify-center mb-3 shadow-glow-green">
                  <Target size={22} className="text-white" />
                </div>
                <span className="font-bold text-foreground text-sm mb-1">
                  Practice Challenge
                </span>
                <div className="flex items-center gap-1">
                  {weakestLetter ? (
                    <>
                      <span className="text-xs font-bold text-primary">
                        {weakestLetter.letter}
                      </span>
                      <span className="text-xs text-muted">needs work</span>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-primary">
                      Start Learning!
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Stats Row */}
      <section
        className="px-5 mb-6 animate-slide-up"
        style={{ animationDelay: "0.6s", animationFillMode: "both" }}
      >
        <div className="flex items-center justify-between bg-surface rounded-2xl p-4">
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Trophy size={16} className="text-secondary" />
              <span className="text-xl font-bold text-foreground">
                {completedCount}
              </span>
            </div>
            <span className="text-xs text-muted">Lessons Done</span>
          </div>
          <div className="w-px h-10 bg-border" />
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Zap size={16} className="text-primary" />
              <span className="text-xl font-bold text-foreground">
                {daysActive}
              </span>
            </div>
            <span className="text-xs text-muted">Days Active</span>
          </div>
        </div>
      </section>

      {/* Continue Learning Section */}
      <section className="px-5 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">
            Continue Learning
          </h2>
          <Link
            href="/learner/learn"
            className="flex items-center gap-1 text-sm text-primary font-medium hover:underline"
          >
            All Modules
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="space-y-3">
          {/* Only The Alphabet is open/resumable, others are locked */}
          <div
            className="animate-slide-up"
            style={{ animationDelay: `${0.7}s`, animationFillMode: "both" }}
          >
            <Card
              variant="elevated"
              padding="sm"
              hoverable
              className="flex items-center gap-4 bg-white border border-border/50"
            >
              {/* Course Thumbnail */}
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative">
                <div className="w-full h-full bg-linear-to-br from-primary/20 via-(--secondary)/10 to-primary/20 flex items-center justify-center">
                  <span className="text-2xl">✔️</span>
                </div>
              </div>
              {/* Course Info */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-primary font-bold uppercase tracking-wider mb-0.5">
                  Sub-lesson {latestSubLesson?.number ?? "1.1"} · The Alphabet
                </p>
                <h3 className="font-semibold text-foreground text-sm truncate mb-1">
                  {latestSubLesson?.title ?? "Closed Fist Signs"}
                </h3>
                <p className="text-xs text-muted">
                  {progress && (latestSubLesson?.letters ?? []).length > 0
                    ? `Letters: ${(latestSubLesson?.letters ?? []).join(" · ")}`
                    : "Start from Lesson 1"}
                </p>
              </div>
              <div className="shrink-0">
                <Link href={resumeHref} className="inline-block">
                  <button className="px-4 py-2 rounded-full bg-primary text-white font-semibold text-xs shadow hover:bg-primary-dark transition">
                    Resume
                  </button>
                </Link>
              </div>
            </Card>
          </div>
          {/* Locked modules */}
          <div
            className="animate-slide-up opacity-60 cursor-not-allowed"
            style={{ animationDelay: `${0.8}s`, animationFillMode: "both" }}
          >
            <Card
              variant="elevated"
              padding="sm"
              className="flex items-center gap-4 bg-white border border-border/50"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative">
                <div className="w-full h-full bg-linear-to-br from-primary/20 via-(--secondary)/10 to-primary/20 flex items-center justify-center">
                  <span className="text-2xl">💼</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-primary font-bold uppercase tracking-wider mb-0.5">
                  Workplace
                </p>
                <h3 className="font-semibold text-foreground text-sm truncate mb-1">
                  Common Office Phrases
                </h3>
                <p className="text-xs text-muted">Locked</p>
              </div>
              <div className="shrink-0">
                <div className="w-9 h-9 rounded-full bg-surface flex items-center justify-center">
                  <Lock size={16} className="text-muted" />
                </div>
              </div>
            </Card>
          </div>
          <div
            className="animate-slide-up opacity-60 cursor-not-allowed"
            style={{ animationDelay: `${0.9}s`, animationFillMode: "both" }}
          >
            <Card
              variant="elevated"
              padding="sm"
              className="flex items-center gap-4 bg-white border border-border/50"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative">
                <div className="w-full h-full bg-linear-to-br from-primary/20 via-(--secondary)/10 to-primary/20 flex items-center justify-center">
                  <span className="text-2xl">🏫</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-primary font-bold uppercase tracking-wider mb-0.5">
                  School
                </p>
                <h3 className="font-semibold text-foreground text-sm truncate mb-1">
                  Intro to School Phrases
                </h3>
                <p className="text-xs text-muted">Locked</p>
              </div>
              <div className="shrink-0">
                <div className="w-9 h-9 rounded-full bg-surface flex items-center justify-center">
                  <Lock size={16} className="text-muted" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
