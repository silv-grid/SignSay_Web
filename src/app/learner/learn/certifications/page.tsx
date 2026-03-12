"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { certificationPaths } from "@/lib/constants";
import { ChevronLeft, CheckCircle, Lock, Award } from "lucide-react";
import Link from "next/link";

export default function CertificationsPage() {
  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/learner/learn">
            <button className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-hover)] transition-colors">
              <ChevronLeft size={20} className="text-[var(--foreground)]" />
            </button>
          </Link>
          <h1 className="text-lg font-semibold text-[var(--foreground)]">
            Certification Paths
          </h1>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-[var(--foreground)]">
            Your Progress
          </h2>
          <p className="text-sm text-[var(--muted)] mt-1">
            Track your FSL mastery and earn certificates.
          </p>
        </div>
      </header>

      {/* Certification Cards */}
      <section className="px-5 pb-8 space-y-4">
        {certificationPaths.map((cert) => (
          <Card
            key={cert.id}
            variant="outlined"
            padding="lg"
            className={cert.status === "locked" ? "opacity-70" : ""}
          >
            {/* Status Badge */}
            <div className="flex items-center justify-between mb-3">
              {cert.status === "earned" && (
                <Badge variant="success" size="sm">
                  <CheckCircle size={12} className="mr-1" />
                  Earned
                </Badge>
              )}
              {cert.status === "in-progress" && (
                <Badge variant="primary" size="sm">
                  In Progress
                </Badge>
              )}
              {cert.status === "locked" && (
                <Badge variant="muted" size="sm">
                  <Lock size={10} className="mr-1" />
                  Locked
                </Badge>
              )}

              {cert.status === "locked" && (
                <div className="w-8 h-8 rounded-lg bg-[var(--surface)] flex items-center justify-center">
                  <Lock size={14} className="text-[var(--muted)]" />
                </div>
              )}
            </div>

            {/* Certificate Info */}
            <div className="flex items-start gap-4">
              {cert.status === "earned" && (
                <div className="w-12 h-12 rounded-full bg-[var(--secondary)]/20 flex items-center justify-center flex-shrink-0">
                  <Award size={24} className="text-[var(--secondary-dark)]" />
                </div>
              )}

              <div className="flex-1">
                <h3 className="text-lg font-bold text-[var(--foreground)]">
                  {cert.title}
                </h3>
                <p className="text-sm text-[var(--muted)] mt-0.5">
                  {cert.completedModules}/{cert.totalModules} Modules
                  {cert.status === "in-progress" && " Completed"}
                  {cert.status === "earned" && " • 100% Completed"}
                </p>

                {/* Progress Bar */}
                {cert.status !== "locked" && (
                  <div className="mt-3">
                    <ProgressBar
                      progress={cert.progress}
                      color={cert.status === "earned" ? "success" : "primary"}
                    />
                    {cert.status === "in-progress" && (
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-xs text-[var(--muted)]">
                          Progress
                        </span>
                        <span className="text-xs font-medium text-[var(--foreground)]">
                          {cert.progress}%
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Button */}
                <div className="mt-4">
                  {cert.status === "earned" && (
                    <Button variant="outline" size="sm">
                      View Certificate
                    </Button>
                  )}
                  {cert.status === "in-progress" && (
                    <Link href="/learner/learn">
                      <Button variant="primary" size="md" className="w-full">
                        Continue Learning →
                      </Button>
                    </Link>
                  )}
                  {cert.status === "locked" && (
                    <div>
                      <p className="text-sm text-[var(--muted)] mb-2">
                        {cert.requirement}
                      </p>
                      <Button variant="ghost" size="sm" disabled>
                        View Details
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
