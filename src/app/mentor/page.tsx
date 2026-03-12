"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ProgressBar } from "@/components/ui/progress";
import { mentors, forumQuestions } from "@/lib/constants";
import {
  Users,
  MessageSquare,
  Star,
  Clock,
  TrendingUp,
  ChevronRight,
  Video,
  Calendar,
} from "lucide-react";
import Link from "next/link";

export default function MentorDashboardPage() {
  const mentorStats = {
    totalMentees: 12,
    activeQuestions: 5,
    sessionsThisWeek: 8,
    rating: 4.9,
  };

  const upcomingSessions = [
    {
      id: 1,
      learner: "Maria Santos",
      topic: "Medical Signs",
      time: "Today, 2:00 PM",
    },
    {
      id: 2,
      learner: "Juan Dela Cruz",
      topic: "Emergency Phrases",
      time: "Tomorrow, 10:00 AM",
    },
  ];

  return (
    <div className="min-h-screen bg-white animate-fade-in pb-20">
      {/* Header */}
      <header className="px-5 pt-6 pb-4 bg-[var(--primary)] text-white rounded-b-3xl">
        <div className="flex items-center gap-3 mb-4">
          <Avatar
            size="lg"
            fallback="SJ"
            className="border-2 border-white/30"
          />
          <div>
            <p className="text-white/80 text-sm">Welcome back,</p>
            <h1 className="text-xl font-semibold">Sarah Jenkins</h1>
          </div>
        </div>

        <p className="text-white/80 text-sm mb-4">Healthcare FSL Specialist</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center">
            <div className="text-2xl font-bold">{mentorStats.totalMentees}</div>
            <p className="text-xs text-white/70">Mentees</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">
              {mentorStats.activeQuestions}
            </div>
            <p className="text-xs text-white/70">Questions</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">
              {mentorStats.sessionsThisWeek}
            </div>
            <p className="text-xs text-white/70">Sessions</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <Star size={16} fill="currentColor" />
              <span className="text-2xl font-bold">{mentorStats.rating}</span>
            </div>
            <p className="text-xs text-white/70">Rating</p>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <section className="px-5 py-4 -mt-2">
        <div className="grid grid-cols-2 gap-3">
          <Link href="/mentor/forum">
            <Card variant="outlined" padding="md" hoverable>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--primary-light)] flex items-center justify-center">
                  <MessageSquare size={20} className="text-[var(--primary)]" />
                </div>
                <div>
                  <p className="text-sm font-medium">Answer Questions</p>
                  <p className="text-xs text-[var(--muted)]">5 pending</p>
                </div>
              </div>
            </Card>
          </Link>
          <Link href="/mentor/mentees">
            <Card variant="outlined" padding="md" hoverable>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--secondary-light)] flex items-center justify-center">
                  <Users size={20} className="text-[var(--secondary-dark)]" />
                </div>
                <div>
                  <p className="text-sm font-medium">My Mentees</p>
                  <p className="text-xs text-[var(--muted)]">12 learners</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </section>

      {/* Upcoming Sessions */}
      <section className="px-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[var(--foreground)]">
            Upcoming Sessions
          </h2>
          <Link
            href="/mentor/sessions"
            className="text-sm text-[var(--primary)] font-medium flex items-center gap-1"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>

        <div className="space-y-3">
          {upcomingSessions.map((session) => (
            <Card key={session.id} variant="outlined" padding="md" hoverable>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--primary-light)] flex items-center justify-center">
                    <Video size={18} className="text-[var(--primary)]" />
                  </div>
                  <div>
                    <p className="font-medium text-[var(--foreground)]">
                      {session.learner}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {session.topic}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[var(--muted)]">{session.time}</p>
                  <Button variant="primary" size="sm" className="mt-1">
                    Join
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent Questions */}
      <section className="px-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[var(--foreground)]">
            Recent Questions
          </h2>
          <Link
            href="/mentor/forum"
            className="text-sm text-[var(--primary)] font-medium flex items-center gap-1"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>

        <div className="space-y-3">
          {forumQuestions.slice(0, 2).map((question) => (
            <Card key={question.id} variant="outlined" padding="md" hoverable>
              <div className="flex items-start gap-3">
                <Avatar size="sm" fallback={question.author} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      {question.author}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      • {question.time}
                    </span>
                    {question.isMentor && (
                      <Badge variant="secondary" size="sm">
                        Mentor
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                    {question.title}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Mentee Progress Overview */}
      <section className="px-5 pb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[var(--foreground)]">
            Mentee Progress
          </h2>
        </div>

        <Card variant="filled" padding="lg">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={20} className="text-[var(--primary)]" />
            <span className="font-medium">This Week</span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Maria Santos</span>
                <span className="text-[var(--muted)]">85%</span>
              </div>
              <ProgressBar value={85} max={100} size="sm" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Juan Dela Cruz</span>
                <span className="text-[var(--muted)]">65%</span>
              </div>
              <ProgressBar value={65} max={100} size="sm" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Ana Reyes</span>
                <span className="text-[var(--muted)]">42%</span>
              </div>
              <ProgressBar value={42} max={100} size="sm" variant="warning" />
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
