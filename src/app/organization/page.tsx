"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { organizationClassrooms, organizationStats } from "@/lib/constants";
import {
  Plus,
  Users,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ChevronRight,
  Building2,
  GraduationCap,
  Clock,
} from "lucide-react";
import Link from "next/link";

export default function OrganizationDashboardPage() {
  return (
    <div className="min-h-screen bg-white animate-fade-in pb-20">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <Building2 size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[var(--foreground)]">
                Metro Hospital
              </h1>
              <p className="text-xs text-[var(--muted)]">Organization Admin</p>
            </div>
          </div>
          <Button variant="primary" size="sm">
            <Plus size={16} className="mr-1" />
            Add Class
          </Button>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="px-5 pb-4">
        <div className="grid grid-cols-2 gap-3">
          <Card variant="filled" padding="md">
            <div className="flex items-center gap-2 mb-2">
              <Users size={18} className="text-[var(--primary)]" />
              <span className="text-sm text-[var(--muted)]">
                Total Learners
              </span>
            </div>
            <p className="text-2xl font-bold text-[var(--foreground)]">81</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={14} className="text-emerald-500" />
              <span className="text-xs text-emerald-500">+12 this month</span>
            </div>
          </Card>
          <Card variant="filled" padding="md">
            <div className="flex items-center gap-2 mb-2">
              <GraduationCap
                size={18}
                className="text-[var(--secondary-dark)]"
              />
              <span className="text-sm text-[var(--muted)]">Completion</span>
            </div>
            <p className="text-2xl font-bold text-[var(--foreground)]">78%</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={14} className="text-emerald-500" />
              <span className="text-xs text-emerald-500">+5% this week</span>
            </div>
          </Card>
        </div>
      </section>

      {/* My Classrooms */}
      <section className="px-5 pb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[var(--foreground)]">
            My Classrooms
          </h2>
          <Link
            href="/organization/classrooms"
            className="text-sm text-[var(--primary)] font-medium flex items-center gap-1"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>

        <div className="space-y-3">
          {organizationClassrooms.map((classroom) => (
            <Link
              key={classroom.id}
              href={`/organization/classrooms/${classroom.id}`}
            >
              <Card variant="outlined" padding="md" hoverable>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-[var(--foreground)]">
                      {classroom.name}
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      {classroom.learners} learners enrolled
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-[var(--primary)]">
                      {classroom.avgProgress}%
                    </span>
                    <p className="text-xs text-[var(--muted)]">avg progress</p>
                  </div>
                </div>
                <ProgressBar
                  value={classroom.avgProgress}
                  max={100}
                  size="sm"
                />

                {/* Student Preview */}
                {classroom.students && (
                  <div className="mt-3 pt-3 border-t border-[var(--border)]">
                    <div className="flex -space-x-2">
                      {classroom.students.slice(0, 3).map((student) => (
                        <Avatar
                          key={student.id}
                          size="sm"
                          fallback={student.name}
                          className="border-2 border-white"
                        />
                      ))}
                      {classroom.learners > 3 && (
                        <div className="w-7 h-7 rounded-full bg-[var(--surface)] border-2 border-white flex items-center justify-center text-xs text-[var(--muted)]">
                          +{classroom.learners - 3}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* At-Risk Alert */}
      <section className="px-5 pb-4">
        <Card
          variant="outlined"
          padding="md"
          className="border-amber-200 bg-amber-50"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={20} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-amber-900">At-Risk Learners</h3>
              <p className="text-sm text-amber-700 mt-1">
                3 learners haven&apos;t logged in for 7+ days
              </p>
              <Link href="/organization/learners?filter=at-risk">
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 border-amber-300 text-amber-700"
                >
                  View Details
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>

      {/* Progress & Compliance */}
      <section className="px-5 pb-8">
        <h2 className="font-semibold text-[var(--foreground)] mb-3">
          Progress & Compliance
        </h2>

        <Card variant="outlined" padding="lg">
          <div className="flex items-center justify-center mb-4">
            <ProgressRing progress={78} size={100} strokeWidth={8} />
          </div>

          <div className="text-center mb-4">
            <p className="text-sm text-[var(--muted)]">
              Overall Completion Rate
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-sm">On Track</span>
              </div>
              <span className="text-sm font-medium">65 learners</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm">Needs Attention</span>
              </div>
              <span className="text-sm font-medium">13 learners</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-sm">At Risk</span>
              </div>
              <span className="text-sm font-medium">3 learners</span>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
