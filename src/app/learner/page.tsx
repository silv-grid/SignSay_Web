"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import { currentUser, continuelearningCourses } from "@/lib/constants";
import {
  Play,
  Sparkles,
  MessageCircle,
  Lock,
  ChevronRight,
  Flame,
  Trophy,
  Zap,
  BookOpen,
  Target,
  Users,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function LearnerHomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Gradient Background */}
      <div className="gradient-hero gradient-mesh relative overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[var(--secondary)]/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-20 left-0 w-24 h-24 bg-gradient-to-br from-[var(--primary)]/10 to-transparent rounded-full blur-2xl" />

        {/* Header */}
        <header className="px-5 pt-6 pb-4 relative z-10 animate-fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar
                  size="md"
                  fallback={currentUser.name}
                  className="ring-2 ring-[var(--primary)]/20 ring-offset-2"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[var(--secondary)] rounded-full border-2 border-white flex items-center justify-center">
                  <Flame size={10} className="text-white" />
                </div>
              </div>
              <div>
                <p className="text-xs text-[var(--primary)] font-medium uppercase tracking-wider">
                  Mabuhay,
                </p>
                <h1 className="text-xl font-bold text-[var(--foreground)]">
                  {currentUser.name}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Streak Badge */}
              <div className="flex items-center gap-1 bg-[var(--secondary)]/10 px-3 py-1.5 rounded-full">
                <Flame size={14} className="text-[var(--secondary)]" />
                <span className="text-xs font-bold text-[var(--secondary-dark)]">
                  {currentUser.streak}
                </span>
              </div>
              {/* Status Toggle */}
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-soft">
                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                <span className="text-xs text-[var(--muted)] font-medium">
                  Offline
                </span>
              </div>
            </div>
          </div>

          {/* Current Level Badge */}
          <div
            className="mt-4 animate-slide-up stagger-1"
            style={{ animationFillMode: "both" }}
          >
            <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-soft">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] flex items-center justify-center">
                <BookOpen size={12} className="text-white" />
              </div>
              <div>
                <span className="text-[10px] text-[var(--muted)] uppercase tracking-wider block">
                  Current Level
                </span>
                <span className="text-sm font-semibold text-[var(--foreground)]">
                  {currentUser.currentLevel}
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
          <div className="absolute w-44 h-44 rounded-full border-4 border-dashed border-[var(--primary)]/10 animate-pulse-slow" />

          <div className="relative">
            <ProgressRing
              progress={currentUser.overallProgress}
              size={160}
              strokeWidth={12}
              color="primary"
              glow={true}
            />
            {/* Decorative sparkles */}
            <div className="absolute -top-2 -right-2 animate-float">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--secondary)] to-[var(--secondary-light)] flex items-center justify-center shadow-glow-yellow">
                <Sparkles size={14} className="text-white" />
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
          className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] text-white p-5 shadow-glow-green overflow-hidden relative"
        >
          {/* Decorative pattern */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Zap size={16} className="text-[var(--secondary)]" />
                </div>
                <span className="font-bold text-lg">AI Coach Ready</span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                Time to practice your greetings? Our AI coach can check your
                signs in real-time.
              </p>
            </div>
            <button className="w-14 h-14 rounded-full bg-[var(--secondary)] flex items-center justify-center ml-4 hover:scale-105 active:scale-95 transition-transform shadow-glow-yellow group">
              <Play
                size={24}
                className="text-[var(--foreground)] ml-1 group-hover:scale-110 transition-transform"
                fill="currentColor"
              />
            </button>
          </div>
        </Card>
      </section>

      {/* Quick Actions Grid - Modern Cards */}
      <section className="px-5 mb-6">
        <div className="grid grid-cols-2 gap-4">
          {/* Daily Mission Card */}
          <Link
            href="/learner/missions"
            className="animate-slide-up stagger-4"
            style={{ animationFillMode: "both" }}
          >
            <div className="relative bg-gradient-to-br from-[var(--secondary)]/10 to-[var(--secondary)]/5 rounded-2xl p-4 border border-[var(--secondary)]/20 interactive overflow-hidden group">
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 animate-shimmer" />
              </div>

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--secondary)] to-[var(--secondary-light)] flex items-center justify-center mb-3 shadow-glow-yellow">
                  <Target size={22} className="text-white" />
                </div>
                <span className="font-bold text-[var(--foreground)] text-sm mb-1">
                  Daily Mission
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--secondary)]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--secondary)]"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--border)]"></span>
                  </div>
                  <span className="text-xs font-medium text-[var(--muted)]">
                    2/3
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Ask Community Card */}
          <Link
            href="/learner/community"
            className="animate-slide-up stagger-5"
            style={{ animationFillMode: "both" }}
          >
            <div className="relative bg-gradient-to-br from-[var(--primary)]/10 to-[var(--primary)]/5 rounded-2xl p-4 border border-[var(--primary)]/20 interactive overflow-hidden group">
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute inset-0 animate-shimmer" />
              </div>

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-light)] flex items-center justify-center mb-3 shadow-glow-green">
                  <Users size={22} className="text-white" />
                </div>
                <span className="font-bold text-[var(--foreground)] text-sm mb-1">
                  Ask Community
                </span>
                <div className="flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--primary)] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--primary)]"></span>
                  </span>
                  <span className="text-xs font-medium text-[var(--primary)]">
                    3 new replies
                  </span>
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
        <div className="flex items-center justify-between bg-[var(--surface)] rounded-2xl p-4">
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Trophy size={16} className="text-[var(--secondary)]" />
              <span className="text-xl font-bold text-[var(--foreground)]">
                {currentUser.lessonsCompleted}
              </span>
            </div>
            <span className="text-xs text-[var(--muted)]">Lessons Done</span>
          </div>
          <div className="w-px h-10 bg-[var(--border)]" />
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Flame size={16} className="text-[var(--secondary)]" />
              <span className="text-xl font-bold text-[var(--foreground)]">
                {currentUser.streak}
              </span>
            </div>
            <span className="text-xs text-[var(--muted)]">Day Streak</span>
          </div>
          <div className="w-px h-10 bg-[var(--border)]" />
          <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Zap size={16} className="text-[var(--primary)]" />
              <span className="text-xl font-bold text-[var(--foreground)]">
                {currentUser.daysActive}
              </span>
            </div>
            <span className="text-xs text-[var(--muted)]">Days Active</span>
          </div>
        </div>
      </section>

      {/* Continue Learning Section */}
      <section className="px-5 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[var(--foreground)]">
            Continue Learning
          </h2>
          <Link
            href="/learner/learn"
            className="flex items-center gap-1 text-sm text-[var(--primary)] font-medium hover:underline"
          >
            All Modules
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="space-y-3">
          {continuelearningCourses.map((course, index) => (
            <Link href={`/learner/learn/${course.id}`} key={course.id}>
              <div
                className="animate-slide-up"
                style={{
                  animationDelay: `${0.7 + index * 0.1}s`,
                  animationFillMode: "both",
                }}
              >
                <Card
                  variant="elevated"
                  padding="sm"
                  hoverable
                  className="flex items-center gap-4 bg-white border border-[var(--border)]/50"
                >
                  {/* Course Thumbnail */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 relative">
                    <div className="w-full h-full bg-gradient-to-br from-[var(--primary)]/20 via-[var(--secondary)]/10 to-[var(--primary)]/20 flex items-center justify-center">
                      {index === 0 && <span className="text-2xl">👨‍👩‍👧</span>}
                      {index === 1 && <span className="text-2xl">💼</span>}
                      {index === 2 && <span className="text-2xl">🏫</span>}
                    </div>
                    {!course.isLocked && (
                      <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[var(--primary)] flex items-center justify-center">
                        <Play
                          size={10}
                          className="text-white ml-0.5"
                          fill="currentColor"
                        />
                      </div>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-[var(--primary)] font-bold uppercase tracking-wider mb-0.5">
                      {course.category}
                    </p>
                    <h3 className="font-semibold text-[var(--foreground)] text-sm truncate mb-1">
                      {course.title}
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      {course.timeLeft || course.action}
                    </p>
                  </div>

                  {/* Lock Icon or Arrow */}
                  <div className="flex-shrink-0">
                    {course.isLocked ? (
                      <div className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center">
                        <Lock size={16} className="text-[var(--muted)]" />
                      </div>
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                        <ChevronRight
                          size={18}
                          className="text-[var(--primary)]"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
