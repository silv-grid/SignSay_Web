"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  Bell,
  Award,
  CheckCircle,
  BookOpen,
  Star,
  Trophy,
  Loader2,
} from "lucide-react";
import { getLessonProgress } from "@/lib/lesson-progress";
import {
  getWordLessonProgress,
  areAllWordSubLessonsComplete,
} from "@/lib/word-lesson-progress";
import { alphabetLesson } from "@/lib/constants/lessons";
import { wordLesson } from "@/lib/constants/word-lessons";

interface Notification {
  id: string;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  date: string;
  timestamp: number;
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ap = getLessonProgress();
    const wp = getWordLessonProgress();
    const items: Notification[] = [];

    // Alphabet sub-lesson completions
    for (const sl of alphabetLesson.subLessons) {
      const progress = ap.subLessons[sl.id];
      if (progress?.status === "completed" && progress.completedAt) {
        items.push({
          id: `alpha-sl-${sl.id}`,
          icon: <BookOpen size={20} className="text-amber-600" />,
          iconBg: "bg-amber-100",
          title: `Sub-lesson ${sl.number} Complete`,
          subtitle: `Alphabet — ${sl.family} (${sl.letters.length} signs)`,
          date: formatRelativeDate(progress.completedAt),
          timestamp: new Date(progress.completedAt).getTime(),
        });
      }
    }

    // Alphabet final assessment passed
    if (ap.finalAssessmentPassed && ap.updatedAt) {
      items.push({
        id: "alpha-final",
        icon: <Star size={20} className="text-green-600" />,
        iconBg: "bg-green-100",
        title: "Passed FSL Alphabet Final Assessment",
        subtitle: `Score: ${Math.round(ap.finalAssessmentScore * 100)}% — Certificate unlocked!`,
        date: formatRelativeDate(ap.updatedAt),
        timestamp: new Date(ap.updatedAt).getTime(),
      });
    }

    // Alphabet cert generated
    if (ap.certificateGenerated && ap.updatedAt) {
      items.push({
        id: "alpha-cert",
        icon: <Award size={20} className="text-amber-600" />,
        iconBg: "bg-amber-100",
        title: "FSL Alphabet Certificate Ready",
        subtitle: "Your certificate has been generated. Download it from your profile.",
        date: formatRelativeDate(ap.updatedAt),
        timestamp: new Date(ap.updatedAt).getTime() + 1,
      });
    }

    // Word sub-lesson completions
    for (const sl of wordLesson.subLessons) {
      const progress = wp.subLessons[sl.id];
      if (progress?.status === "completed" && progress.completedAt) {
        items.push({
          id: `word-sl-${sl.id}`,
          icon: <BookOpen size={20} className="text-blue-600" />,
          iconBg: "bg-blue-100",
          title: `Sub-lesson ${sl.number} Complete`,
          subtitle: `FSL Words — ${sl.family} (${sl.letters.length} signs)`,
          date: formatRelativeDate(progress.completedAt),
          timestamp: new Date(progress.completedAt).getTime(),
        });
      }
    }

    // All word sub-lessons complete
    if (areAllWordSubLessonsComplete(wp) && wp.updatedAt) {
      items.push({
        id: "words-all-done",
        icon: <Trophy size={20} className="text-blue-600" />,
        iconBg: "bg-blue-100",
        title: "All FSL 105 Words Complete!",
        subtitle: "You've mastered all 7 categories — Certificate unlocked!",
        date: formatRelativeDate(wp.updatedAt),
        timestamp: new Date(wp.updatedAt).getTime(),
      });
    }

    // Words cert generated
    if (wp.certificateGenerated && wp.updatedAt) {
      items.push({
        id: "words-cert",
        icon: <Award size={20} className="text-blue-600" />,
        iconBg: "bg-blue-100",
        title: "FSL Words Certificate Ready",
        subtitle: "Your certificate has been generated. Download it from your profile.",
        date: formatRelativeDate(wp.updatedAt),
        timestamp: new Date(wp.updatedAt).getTime() + 1,
      });
    }

    // Grand cert unlocked
    if (ap.finalAssessmentPassed && areAllWordSubLessonsComplete(wp)) {
      items.push({
        id: "grand-unlock",
        icon: <Star size={20} className="text-yellow-600" />,
        iconBg: "bg-yellow-100",
        title: "Grand Certificate Unlocked!",
        subtitle: "You've completed all SignSay modules. Claim your grand certificate!",
        date: formatRelativeDate(ap.updatedAt),
        timestamp: Math.max(
          new Date(ap.updatedAt).getTime(),
          new Date(wp.updatedAt).getTime(),
        ) + 2,
      });
    }

    // Sort newest first
    items.sort((a, b) => b.timestamp - a.timestamp);
    setNotifications(items);
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white animate-fade-in">
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-1 animate-slide-up">
          <Link href="/learner/profile">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        </div>
        <p className="text-sm text-gray-500 ml-13">Your learning progress and achievements</p>
      </header>

      <div className="px-5 pb-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 size={32} className="text-green-500 animate-spin mb-3" />
            <p className="text-sm text-gray-400">Loading your activity...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Bell size={28} className="text-gray-400" />
            </div>
            <p className="text-base font-semibold text-gray-700 mb-2">No activity yet</p>
            <p className="text-sm text-gray-400 max-w-xs">
              Start a lesson to see your progress milestones and achievements here.
            </p>
            <Link href="/learner/learn">
              <button className="mt-6 py-3 px-6 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors">
                Start Learning
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3 animate-slide-up">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-start gap-4"
              >
                <div className={`w-10 h-10 rounded-xl ${n.iconBg} flex items-center justify-center shrink-0`}>
                  {n.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.subtitle}</p>
                </div>
                <span className="text-xs text-gray-400 shrink-0 mt-0.5">{n.date}</span>
              </div>
            ))}

            {/* Cert shortcuts if earned */}
            {notifications.some((n) => n.id === "alpha-final") && (
              <div className="pt-2">
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Quick Access</p>
                <Link href="/learner/learn/the-alphabet/certificate">
                  <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-center gap-3 hover:bg-amber-100 transition-colors">
                    <Award size={20} className="text-amber-600 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-amber-800">View Alphabet Certificate</p>
                      <p className="text-xs text-amber-600">Print or save as PDF</p>
                    </div>
                    <CheckCircle size={16} className="text-green-500 ml-auto shrink-0" />
                  </div>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
