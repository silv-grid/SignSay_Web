"use client";

import {
  ChevronRight,
  Bell,
  LogOut,
  Award,
  CheckCircle,
  BookOpen,
  Calendar,
  Info,
  Lock,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLocalProgress } from "@/lib/hooks/useProgress";
import { resetAllLocalData } from "@/lib/local-storage";
import { getDaysActive } from "@/lib/daily-activity";
import { alphabetLesson } from "@/lib/constants/lessons";
import { wordLesson } from "@/lib/constants/word-lessons";
import { useUserProfile } from "@/lib/hooks";
import { formatMemberSince } from "@/lib/user-profile";
import {
  areAllWordSubLessonsComplete,
} from "@/lib/word-lesson-progress";

export default function ProfilePage() {
  const profile = useUserProfile();
  const progress = useLocalProgress();
  const [resetError, setResetError] = useState("");
  const lessonsCompleted = progress ? [...Object.values(progress.alphabet.subLessons), ...Object.values(progress.words.subLessons)].filter(item => item.status === "completed").length : 0;
  const hasAlphabetCert = progress?.alphabet.finalAssessmentPassed ?? false;
  const hasWordsCert = progress ? areAllWordSubLessonsComplete(progress.words) : false;
  const alphabetScore = Math.round((progress?.alphabet.finalAssessmentScore ?? 0) * 100);
  const daysActive = progress ? getDaysActive(progress.alphabet) : 0;
  const totalLessons = alphabetLesson.subLessons.length + wordLesson.subLessons.length;
  function resetProgress() {
    if (!window.confirm("Delete this browser's SignSay profile and all lesson progress? This cannot be undone.")) return;
    // A full reload discards in-memory profile and recording state after explicit reset.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (resetAllLocalData()) window.location.assign("/learner");
    else setResetError("The browser could not clear all SignSay data. Check storage permissions and try again.");
  }

  const displayName = profile?.name ?? "Guest";
  const fullName = profile?.fullName ?? "Guest";
  const role = profile?.role ?? "Learner";
  const memberSince = profile
    ? formatMemberSince(profile.memberSince)
    : "Recently";

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/50 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center  mb-6 animate-slide-up">
          {/* <Link href="/learner" className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ChevronRight size={20} className="text-gray-600 rotate-180" />
            </Link> */}
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          {/* <Link href="/learner/profile/edit">
            <span className="text-sm text-green-600 font-semibold hover:text-green-700">
              Edit
            </span>
          </Link> */}
        </div>
      </header>

      {/* Profile Info */}
      <section className="px-5 mb-8 animate-slide-up stagger-1">
        <div className="flex flex-col items-center text-center">
          {/* Avatar with Edit Button */}
          <div className="relative mb-4">
            <div className="w-28 h-28 rounded-full bg-linear-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-green-200">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900">{fullName}</h2>
          <span className="mt-2 px-4 py-1.5 bg-linear-to-r from-amber-100 to-yellow-100 text-amber-700 text-sm font-semibold rounded-full border border-yellow-200">
            {role.toUpperCase()}
          </span>
          <p className="text-sm text-gray-500 mt-3">
            Member since {memberSince}
          </p>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-8 mt-8">
          {/* Lessons Done */}
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-3">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="#e5e7eb"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="url(#greenGradient)"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - Math.min(lessonsCompleted / totalLessons, 1))}`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient
                    id="greenGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#166534" />
                    <stop offset="100%" stopColor="#22c55e" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <BookOpen size={16} className="text-green-600 mb-0.5" />
                <span className="text-lg font-bold text-gray-900">
                  {lessonsCompleted}
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
              Lessons Done
            </p>
          </div>

          {/* Practice Dates */}
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-3">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="#e5e7eb"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="url(#yellowGradient)"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - Math.min(daysActive / 30, 1))}`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient
                    id="yellowGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#d97706" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Calendar size={16} className="text-amber-600 mb-0.5" />
                <span className="text-lg font-bold text-gray-900">
                  {daysActive}
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
              Practice Dates
            </p>
          </div>
        </div>
      </section>

      <p className="px-5 mb-4 text-sm text-gray-600">Certificates record practice in this browser; they are not accredited qualifications. Practice dates are based on retained alphabet activity, not a lifetime streak.</p>
      {/* Certificates Section */}
      <section className="px-5 mb-6 animate-slide-up stagger-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Practice certificates</h3>
          <span className="text-sm text-gray-500">
            {[hasAlphabetCert, hasWordsCert].filter(Boolean).length} Earned
          </span>
        </div>

        {/* Empty state */}
        {!hasAlphabetCert && !hasWordsCert && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-3 text-center">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <Award size={28} className="text-gray-400" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-semibold text-gray-700 mb-1">No certificates yet</p>
            <p className="text-xs text-gray-400">
              Complete a lesson module and pass its final assessment to earn your first certificate.
            </p>
          </div>
        )}

        {/* FSL Alphabet cert */}
        {hasAlphabetCert && (
          <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm mb-3">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-linear-to-br from-amber-100 to-yellow-200 flex items-center justify-center shadow-sm shrink-0">
                <Award size={32} className="text-amber-600" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle size={14} className="text-green-600" />
                  <span className="text-xs text-green-600 font-semibold uppercase">Passed {alphabetScore}%</span>
                </div>
                <span className="text-xs text-gray-400 uppercase tracking-wider">PRACTICE COMPLETE</span>
                <h4 className="font-bold text-gray-900 mt-0.5">FSL Alphabet</h4>
                <p className="text-xs text-gray-500 mt-1">Lesson 1 — All 27 letters including Ng</p>
              </div>
            </div>
            <Link href="/learner/learn/the-alphabet/certificate" className="w-full mt-4 py-2.5 bg-amber-50 border-2 border-amber-200 text-amber-700 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-amber-100 hover:border-amber-300 transition-all">
                <ExternalLink size={16} />
                View & Download Certificate
              </Link>
          </div>
        )}

        {/* FSL Words cert */}
        {hasWordsCert && (
          <div className="bg-white rounded-2xl p-4 border border-blue-100 shadow-sm mb-3">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-linear-to-br from-blue-100 to-blue-200 flex items-center justify-center shadow-sm shrink-0">
                <Award size={32} className="text-blue-600" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle size={14} className="text-green-600" />
                  <span className="text-xs text-green-600 font-semibold uppercase">Completed</span>
                </div>
                <span className="text-xs text-gray-400 uppercase tracking-wider">PRACTICE COMPLETE</span>
                <h4 className="font-bold text-gray-900 mt-0.5">FSL 105 Words</h4>
                <p className="text-xs text-gray-500 mt-1">Lesson 2 — 105 signs across 7 categories</p>
              </div>
            </div>
            <Link href="/learner/learn/fsl-words/certificate" className="w-full mt-4 py-2.5 bg-blue-50 border-2 border-blue-200 text-blue-700 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-blue-100 hover:border-blue-300 transition-all">
                <ExternalLink size={16} />
                View & Download Certificate
              </Link>
          </div>
        )}

        {/* Grand Certificate — always shown, locked or unlocked */}
        <div className={`bg-white rounded-2xl p-4 border shadow-sm mb-3 ${hasAlphabetCert && hasWordsCert ? "border-green-200" : "border-gray-100"}`}>
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${hasAlphabetCert && hasWordsCert ? "bg-linear-to-br from-green-100 to-emerald-200" : "bg-gray-100"}`}>
              {hasAlphabetCert && hasWordsCert
                ? <Award size={32} className="text-green-600" strokeWidth={1.5} />
                : <Lock size={28} className="text-gray-400" strokeWidth={1.5} />
              }
            </div>
            <div className="flex-1 min-w-0">
              {hasAlphabetCert && hasWordsCert ? (
                <div className="flex items-center gap-1.5 mb-1">
                  <CheckCircle size={14} className="text-green-600" />
                  <span className="text-xs text-green-600 font-semibold uppercase">Unlocked</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 mb-1">
                  <Lock size={12} className="text-gray-400" />
                  <span className="text-xs text-gray-400 font-semibold uppercase">Locked</span>
                </div>
              )}
              <span className="text-xs text-gray-400 uppercase tracking-wider">GRAND CERTIFICATE</span>
              <h4 className="font-bold text-gray-900 mt-0.5">SignSay Foundation Complete</h4>
              {hasAlphabetCert && hasWordsCert
                ? <p className="text-xs text-gray-500 mt-1">All lessons complete — 132 signs studied</p>
                : <p className="text-xs text-gray-400 mt-1">Earn both the Alphabet and FSL Words certificates to unlock</p>
              }
            </div>
          </div>
          {hasAlphabetCert && hasWordsCert ? (
            <Link href="/learner/grand-certificate" className="w-full mt-4 py-2.5 bg-green-50 border-2 border-green-200 text-green-700 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-green-100 hover:border-green-300 transition-all">
                <ExternalLink size={16} />
                View Grand Certificate
              </Link>
          ) : (
            <div className="w-full mt-4 py-2.5 bg-gray-50 border-2 border-gray-100 text-gray-400 font-semibold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed">
              <Lock size={16} />
              Complete Both Modules First
            </div>
          )}
        </div>
      </section>

      {/* Preferences Section */}
      <section className="px-5 pb-8 animate-slide-up stagger-3">
        <h3 className="font-bold text-gray-900 mb-4">Preferences</h3>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Credits & Sources */}
          <Link href="/learner/credits">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Info size={20} className="text-green-600" />
                </div>
                <div>
                  <span className="font-medium text-gray-900">Credits & Sources</span>
                  <p className="text-xs text-gray-500">Dataset attributions & licenses</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </Link>

          {/* Notifications */}
          <Link href="/learner/profile/notifications">
            <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Bell size={20} className="text-amber-600" />
                </div>
                <div>
                  <span className="font-medium text-gray-900">
                    Notifications
                  </span>
                  <p className="text-xs text-gray-500">
                    View local lesson milestones
                  </p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </div>
          </Link>
        </div>

        {/* Logout Button */}
        <button onClick={resetProgress} className="w-full mt-6 py-3.5 bg-red-50 text-red-600 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 transition-colors border border-red-100">
          <LogOut size={18} />
          Reset local profile and progress
        </button>

        {resetError && <p role="alert" className="mt-3 text-sm text-red-700">{resetError}</p>}
        {/* Version */}
        <p className="text-center text-xs text-gray-400 mt-4">
          Profile and progress are stored in this browser.
        </p>
      </section>
    </div>
  );
}
