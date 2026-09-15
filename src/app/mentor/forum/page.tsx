"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { forumQuestions } from "@/lib/constants";
import {
  ChevronLeft,
  Search,
  Play,
  Eye,
  Clock,
  MessageCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function MentorForumPage() {
  const [activeTab, setActiveTab] = useState("all");

  const tabs = [
    { id: "all", label: "All Questions" },
    { id: "mentees", label: "My Mentees" },
    { id: "unanswered", label: "Un..." },
  ];

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/mentor">
            <button aria-label="Back" className="w-9 h-9 rounded-full bg-surface flex items-center justify-center hover:bg-surface-hover transition-colors">
              <ChevronLeft size={20} className="text-foreground" />
            </button>
          </Link>
          <h1 className="text-lg font-semibold text-foreground">
            Community Forum
          </h1>
          <div className="ml-auto">
            <button disabled aria-label="Sample preview control" title="Sample preview only" className="w-9 h-9 rounded-full bg-surface flex items-center justify-center">
              <Search size={18} className="text-muted" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border -mx-5 px-5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Recent Inquiries */}
      <section className="px-5 pb-4">
        <p className="text-xs text-muted uppercase tracking-wide mb-3">
          RECENT INQUIRIES
        </p>

        <div className="space-y-3">
          {forumQuestions.slice(0, 2).map((question) => (
            <Card
              key={question.id}
              variant={question.isMentor ? "highlighted" : "outlined"}
              padding="md"
              hoverable
            >
              <div className="flex items-start gap-3">
                <div className="flex items-center gap-1.5">
                  <Avatar size="sm" fallback={question.author} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-foreground">
                        {question.author}
                      </span>
                      <span className="text-xs text-muted">
                        • {question.time}
                      </span>
                    </div>
                  </div>
                </div>
                {question.isMentor && (
                  <Badge variant="secondary" size="sm" className="ml-auto">
                    MENTOR QUESTION
                  </Badge>
                )}
              </div>

              <h3 className="font-medium text-foreground mt-2">
                {question.title}
              </h3>
              <p className="text-sm text-muted mt-1 line-clamp-2">
                {question.content}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Selected Question - Detailed View */}
      <section className="px-5 pb-8">
        <p className="text-xs text-muted uppercase tracking-wide mb-3">
          SELECTED QUESTION
        </p>

        <Card variant="outlined" padding="none" className="overflow-hidden">
          {/* Video Preview */}
          <div className="relative aspect-video bg-linear-to-br from-gray-700 to-gray-900">
            <Badge
              variant="secondary"
              size="sm"
              className="absolute top-3 right-3"
            >
              MENTOR QUESTION
            </Badge>
            <div className="absolute inset-0 flex items-center justify-center">
              <button disabled aria-label="Sample preview control" title="Sample preview only" className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
                <Play
                  size={24}
                  className="text-white ml-1"
                  fill="currentColor"
                />
              </button>
            </div>
          </div>

          {/* Question Details */}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Avatar size="sm" fallback="L" />
              <div>
                <span className="text-sm font-medium text-foreground">
                  Learner123
                </span>
                <Badge variant="muted" size="sm" className="ml-2">
                  Medium
                </Badge>
              </div>
            </div>
            <p className="text-xs text-muted mb-2">
              Medical Interpreting Student
            </p>

            <h3 className="text-lg font-semibold text-foreground">
              Confused about facial expression for &ldquo;Emergency&rdquo;
            </h3>
            <p className="text-sm text-muted mt-2">
              I am struggling with the proper facial expression when signing
              &ldquo;Emergency&rdquo; in a hospital context. Is it intense or
              neutral? I&apos;ve seen both used and I want to make sure I&apos;m
              conveying the urgency correctly without overdoing it.
            </p>

            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-1 text-xs text-muted">
                <Eye size={14} />
                <span>24 Views</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted">
                <Clock size={14} />
                <span>Posted 2h ago</span>
              </div>
            </div>

            {/* Reply Section */}
            <div className="mt-4 space-y-3">
              <Button disabled title="Sample preview only" variant="primary" size="lg" fullWidth>
                <MessageCircle size={18} className="mr-2" />
                Reply via Video
              </Button>
              <Button disabled title="Sample preview only"
                variant="ghost"
                size="md"
                fullWidth
                className="text-muted"
              >
                Or reply with text
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
