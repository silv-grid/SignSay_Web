"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ProgressBar } from "@/components/ui/progress";
import {
  ChevronLeft,
  Search,
  AlertTriangle,
  Clock,
  Mail,
  MoreVertical,
  Filter,
  TrendingDown,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const learners = [
  {
    id: "1",
    name: "Josh Marohon",
    email: "josh.m@example.com",
    classroom: "Grade 5 FSL",
    progress: 15,
    lastActive: "14 days ago",
    status: "at-risk" as const,
    currentModule: "Module 2: Basic Greetings",
  },
  {
    id: "2",
    name: "Nicole Villanueva",
    email: "nicole.v@example.com",
    classroom: "ER Staff - Batch A",
    progress: 30,
    lastActive: "10 days ago",
    status: "at-risk" as const,
    currentModule: "Module 3: Medical Terms",
  },
  {
    id: "3",
    name: "Sophia Fabros",
    email: "sophia.f@example.com",
    classroom: "Grade 5 FSL",
    progress: 0,
    lastActive: "21 days ago",
    status: "at-risk" as const,
    currentModule: "Not Started",
  },
  {
    id: "4",
    name: "Carlos Reyes",
    email: "carlos.r@example.com",
    classroom: "Community Outreach",
    progress: 45,
    lastActive: "5 days ago",
    status: "needs-attention" as const,
    currentModule: "Module 4: Emergency Phrases",
  },
  {
    id: "5",
    name: "Maria Garcia",
    email: "maria.g@example.com",
    classroom: "ER Staff - Batch A",
    progress: 52,
    lastActive: "4 days ago",
    status: "needs-attention" as const,
    currentModule: "Module 5: Patient Communication",
  },
];

export default function OrganizationLearnersPage() {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "at-risk" | "needs-attention"
  >("all");

  const filteredLearners = learners.filter((learner) => {
    if (activeFilter === "all") return true;
    return learner.status === activeFilter;
  });

  const atRiskCount = learners.filter((l) => l.status === "at-risk").length;
  const needsAttentionCount = learners.filter(
    (l) => l.status === "needs-attention",
  ).length;

  return (
    <div className="min-h-screen bg-white animate-fade-in pb-20">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/organization">
            <button aria-label="Back" className="w-9 h-9 rounded-full bg-surface flex items-center justify-center hover:bg-surface-hover transition-colors">
              <ChevronLeft size={20} className="text-foreground" />
            </button>
          </Link>
          <h1 className="text-lg font-semibold text-foreground">
            Learners
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <button disabled aria-label="Sample preview control" title="Sample preview only" className="w-9 h-9 rounded-full bg-surface flex items-center justify-center">
              <Search size={18} className="text-muted" />
            </button>
            <button disabled aria-label="Sample preview control" title="Sample preview only" className="w-9 h-9 rounded-full bg-surface flex items-center justify-center">
              <Filter size={18} className="text-muted" />
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card
            variant={activeFilter === "at-risk" ? "highlighted" : "filled"}
            padding="sm"
            hoverable
            onClick={() =>
              setActiveFilter(activeFilter === "at-risk" ? "all" : "at-risk")
            }
            className="cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle size={14} className="text-red-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-red-600">{atRiskCount}</p>
                <p className="text-xs text-muted">At Risk</p>
              </div>
            </div>
          </Card>
          <Card
            variant={
              activeFilter === "needs-attention" ? "highlighted" : "filled"
            }
            padding="sm"
            hoverable
            onClick={() =>
              setActiveFilter(
                activeFilter === "needs-attention" ? "all" : "needs-attention",
              )
            }
            className="cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                <TrendingDown size={14} className="text-amber-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-amber-600">
                  {needsAttentionCount}
                </p>
                <p className="text-xs text-muted">Needs Attention</p>
              </div>
            </div>
          </Card>
        </div>
      </header>

      {/* Learners List */}
      <section className="px-5 pb-8">
        <p className="text-xs text-muted uppercase tracking-wide mb-3">
          {activeFilter === "all"
            ? "ALL LEARNERS"
            : activeFilter === "at-risk"
              ? "AT-RISK LEARNERS"
              : "NEEDS ATTENTION"}
        </p>

        <div className="space-y-3">
          {filteredLearners.map((learner) => (
            <Card key={learner.id} variant="outlined" padding="md" hoverable>
              <div className="flex items-start gap-3">
                <Avatar size="md" fallback={learner.name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-foreground">
                      {learner.name}
                    </h3>
                    <button disabled aria-label="Sample preview control" title="Sample preview only" className="p-1">
                      <MoreVertical size={16} className="text-muted" />
                    </button>
                  </div>
                  <p className="text-xs text-muted">
                    {learner.classroom}
                  </p>

                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">
                        {learner.currentModule}
                      </span>
                      <span
                        className={
                          learner.progress < 30
                            ? "text-red-500"
                            : "text-muted"
                        }
                      >
                        {learner.progress}%
                      </span>
                    </div>
                    <ProgressBar
                      value={learner.progress}
                      max={100}
                      size="sm"
                      variant={learner.progress < 30 ? "warning" : "primary"}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-1 text-xs">
                      <Clock size={12} className="text-muted" />
                      <span
                        className={
                          learner.status === "at-risk"
                            ? "text-red-500"
                            : "text-amber-500"
                        }
                      >
                        Last active: {learner.lastActive}
                      </span>
                    </div>
                    <Badge
                      variant={
                        learner.status === "at-risk"
                          ? "destructive"
                          : "secondary"
                      }
                      size="sm"
                    >
                      {learner.status === "at-risk"
                        ? "At Risk"
                        : "Slow Progress"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                <Button disabled title="Sample preview only" variant="outline" size="sm" fullWidth>
                  <Mail size={14} className="mr-1" />
                  Send Reminder
                </Button>
                <Button disabled title="Sample preview only" variant="ghost" size="sm">
                  View
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
