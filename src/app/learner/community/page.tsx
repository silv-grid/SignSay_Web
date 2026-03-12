"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { liveSessions, mentors, communityQuestions } from "@/lib/constants";
import { Bell, Users, Star, MessageCircle, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function CommunityPage() {
  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs text-[var(--primary)] font-medium uppercase tracking-wide">
              COMMUNITY
            </p>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Mentorship Hub
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center relative">
              <Bell size={18} className="text-[var(--muted)]" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[var(--error)] rounded-full border-2 border-white" />
            </button>
            <button className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center">
              <Users size={18} className="text-[var(--muted)]" />
            </button>
          </div>
        </div>
      </header>

      {/* Live Practice Section */}
      <section className="px-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[var(--foreground)]">
            Live Practice
          </h2>
          <Link
            href="#"
            className="text-sm text-[var(--primary)] hover:underline"
          >
            See all
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
          {liveSessions.map((session) => (
            <Card
              key={session.id}
              variant="elevated"
              padding="none"
              className="min-w-[200px] overflow-hidden"
              hoverable
            >
              {/* Session Image */}
              <div className="relative h-28 bg-gradient-to-br from-[var(--primary)] to-[var(--primary-dark)]">
                {session.isLive && (
                  <Badge
                    variant="primary"
                    size="sm"
                    className="absolute top-2 left-2 bg-red-500"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white mr-1 animate-pulse" />
                    LIVE
                  </Badge>
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">👋</span>
                </div>
              </div>

              {/* Session Info */}
              <div className="p-3">
                <h3 className="font-medium text-[var(--foreground)] text-sm">
                  {session.title}
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  with {session.instructor}
                </p>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1 text-xs text-[var(--muted)]">
                    <Users size={12} />
                    <span>{session.participants} joined</span>
                    {session.endsIn && (
                      <span>• Ending in {session.endsIn}</span>
                    )}
                  </div>
                </div>

                {session.level && (
                  <Badge variant="success" size="sm" className="mt-2">
                    {session.level}
                  </Badge>
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  className="mt-3"
                >
                  Join Now
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Book 1-on-1 Section */}
      <section className="px-5 mb-6">
        <h2 className="font-semibold text-[var(--foreground)] mb-3">
          Book 1-on-1
        </h2>

        <div className="space-y-3">
          {mentors.map((mentor) => (
            <Card key={mentor.id} variant="outlined" padding="md" hoverable>
              <div className="flex items-center gap-3">
                <Avatar size="lg" fallback={mentor.name} />

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[var(--foreground)]">
                      {mentor.name}
                    </h3>
                    <div className="flex items-center gap-0.5 text-[var(--secondary)]">
                      <Star size={12} fill="currentColor" />
                      <span className="text-xs font-medium">
                        {mentor.rating}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    {mentor.specialization}
                  </p>

                  <div className="flex gap-1.5 mt-2">
                    {mentor.tags.map((tag) => (
                      <Badge key={tag} variant="muted" size="sm">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button variant="secondary" size="sm">
                  Book
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Ask the Community Section */}
      <section className="px-5 pb-8">
        <h2 className="font-semibold text-[var(--foreground)] mb-3">
          Ask the Community
        </h2>

        {communityQuestions.map((question) => (
          <Card
            key={question.id}
            variant="elevated"
            padding="md"
            className="bg-[var(--surface)]"
          >
            <div className="flex items-start gap-3">
              <Avatar size="sm" fallback={question.author} />

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-[var(--foreground)]">
                    {question.author}
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    {question.time}
                  </span>
                  {question.authorRole && (
                    <Badge variant="secondary" size="sm">
                      {question.authorRole}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-[var(--foreground)] font-medium">
                  {question.title}
                </p>
                <p className="text-xs text-[var(--muted)] mt-1 line-clamp-2">
                  {question.content}
                </p>

                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1 text-xs text-[var(--muted)]">
                    <MessageCircle size={12} />
                    <span>{question.replies} Replies</span>
                  </div>
                  <Link
                    href="/learner/community/question"
                    className="text-xs text-[var(--primary)] hover:underline flex items-center gap-0.5"
                  >
                    View Discussion
                    <ChevronRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
