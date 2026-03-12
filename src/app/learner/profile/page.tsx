"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { currentUser, certificates } from "@/lib/constants";
import {
  ChevronRight,
  Download,
  Wifi,
  Accessibility,
  Bell,
  LogOut,
  Award,
} from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <Link href="/learner">
            <button className="w-9 h-9 rounded-full bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--surface-hover)] transition-colors">
              <ChevronRight
                size={20}
                className="text-[var(--foreground)] rotate-180"
              />
            </button>
          </Link>
          <h1 className="text-lg font-semibold text-[var(--foreground)]">
            Profile
          </h1>
          <Link href="/learner/profile/edit">
            <span className="text-sm text-[var(--primary)]">Edit</span>
          </Link>
        </div>
      </header>

      {/* Profile Info */}
      <section className="px-5 mb-6">
        <div className="flex flex-col items-center text-center">
          <Avatar size="xl" fallback={currentUser.name} className="mb-4" />
          <h2 className="text-xl font-bold text-[var(--foreground)]">
            {currentUser.fullName}
          </h2>
          <Badge variant="secondary" size="md" className="mt-2">
            {currentUser.role}
          </Badge>
          <p className="text-sm text-[var(--muted)] mt-2">
            Member since {currentUser.memberSince}
          </p>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-12 mt-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-[var(--surface)] flex items-center justify-center mx-auto mb-2">
              <span className="text-lg font-bold text-[var(--foreground)]">
                {currentUser.lessonsCompleted}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)] uppercase">
              Lessons Done
            </p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-[var(--surface)] flex items-center justify-center mx-auto mb-2">
              <span className="text-lg font-bold text-[var(--foreground)]">
                {currentUser.daysActive}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)] uppercase">Days Active</p>
          </div>
        </div>
      </section>

      {/* Certificates Section */}
      <section className="px-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-[var(--foreground)]">
            Certificates
          </h3>
          <span className="text-sm text-[var(--muted)]">
            {certificates.length} Available
          </span>
        </div>

        {certificates.map((cert) => (
          <Card key={cert.id} variant="outlined" padding="md" className="mb-3">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[var(--secondary)]/20 flex items-center justify-center">
                <Award size={28} className="text-[var(--secondary-dark)]" />
              </div>

              <div className="flex-1">
                <Badge variant="success" size="sm" className="mb-1">
                  Passed
                </Badge>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--muted)]">
                      CERTIFIED
                    </span>
                  </div>
                </div>
                <h4 className="font-semibold text-[var(--foreground)]">
                  {cert.title}
                </h4>
                <p className="text-xs text-[var(--muted)]">
                  Completed on {cert.completedDate}
                </p>
              </div>
            </div>

            <Button variant="outline" size="sm" fullWidth className="mt-4">
              <Download size={14} className="mr-2" />
              Download PDF
            </Button>
          </Card>
        ))}
      </section>

      {/* Preferences Section */}
      <section className="px-5 pb-8">
        <h3 className="font-semibold text-[var(--foreground)] mb-3">
          Preferences
        </h3>

        <Card variant="outlined" padding="none">
          {/* Offline Mode */}
          <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
            <div className="flex items-center gap-3">
              <Wifi size={20} className="text-[var(--muted)]" />
              <span className="text-[var(--foreground)]">Offline Mode</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-[var(--surface)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[var(--border)] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--primary)]"></div>
            </label>
          </div>

          {/* Accessibility */}
          <Link href="/learner/profile/accessibility">
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)] hover:bg-[var(--surface)] transition-colors">
              <div className="flex items-center gap-3">
                <Accessibility size={20} className="text-[var(--muted)]" />
                <span className="text-[var(--foreground)]">Accessibility</span>
              </div>
              <ChevronRight size={20} className="text-[var(--muted)]" />
            </div>
          </Link>

          {/* Notifications */}
          <Link href="/learner/profile/notifications">
            <div className="flex items-center justify-between p-4 hover:bg-[var(--surface)] transition-colors">
              <div className="flex items-center gap-3">
                <Bell size={20} className="text-[var(--muted)]" />
                <span className="text-[var(--foreground)]">Notifications</span>
              </div>
              <ChevronRight size={20} className="text-[var(--muted)]" />
            </div>
          </Link>
        </Card>

        {/* Logout Button */}
        <button className="w-full mt-6 py-3 text-[var(--error)] font-medium flex items-center justify-center gap-2 hover:bg-[var(--error)]/10 rounded-xl transition-colors">
          <LogOut size={18} />
          Log Out
        </button>

        {/* Version */}
        <p className="text-center text-xs text-[var(--muted)] mt-4">
          Version 2.4.1 (Build 201)
        </p>
      </section>
    </div>
  );
}
