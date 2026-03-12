"use client";

import { certificationPaths } from "@/lib/constants";
import {
  ChevronLeft,
  CheckCircle,
  Lock,
  Award,
  ArrowRight,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import Link from "next/link";

export default function CertificationsPage() {
  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/30 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-6 animate-slide-up">
          <Link href="/learner/learn">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 hover:shadow-md transition-all">
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
          </Link>
          <h1 className="text-lg font-bold text-gray-900">
            Certification Paths
          </h1>
        </div>

        <div className="animate-slide-up stagger-1">
          <h2 className="text-2xl font-bold text-gray-900">Your Progress</h2>
          <p className="text-sm text-gray-500 mt-1">
            Track your FSL mastery and earn certificates.
          </p>
        </div>
      </header>

      {/* Certification Cards */}
      <section className="px-5 pb-8 space-y-4">
        {certificationPaths.map((cert, index) => (
          <div
            key={cert.id}
            className={`rounded-2xl p-5 transition-all duration-300 animate-slide-up ${
              cert.status === "earned"
                ? "bg-white border-2 border-green-200 shadow-sm hover:shadow-md"
                : cert.status === "in-progress"
                  ? "bg-linear-to-br from-amber-50 to-yellow-100 border border-yellow-200 shadow-md"
                  : "bg-gray-50 border border-gray-200 opacity-75"
            }`}
            style={{ animationDelay: `${(index + 2) * 0.1}s` }}
          >
            {/* Status Badge and Icon Row */}
            <div className="flex items-center justify-between mb-4">
              {cert.status === "earned" && (
                <div className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                  <CheckCircle size={14} />
                  Earned
                </div>
              )}
              {cert.status === "in-progress" && (
                <div className="flex items-center gap-1.5 bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-xs font-semibold">
                  <BookOpen size={14} />
                  In Progress
                </div>
              )}
              {cert.status === "locked" && (
                <div className="flex items-center gap-1.5 bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-xs font-semibold">
                  <Lock size={12} />
                  Locked
                </div>
              )}

              {/* Certificate Icon */}
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  cert.status === "earned"
                    ? "bg-linear-to-br from-amber-100 to-yellow-200"
                    : cert.status === "in-progress"
                      ? "bg-white shadow-sm"
                      : "bg-gray-200"
                }`}
              >
                {cert.status === "locked" ? (
                  <Lock size={22} className="text-gray-400" />
                ) : (
                  <GraduationCap
                    size={24}
                    className={
                      cert.status === "earned"
                        ? "text-amber-600"
                        : "text-amber-500"
                    }
                  />
                )}
              </div>
            </div>

            {/* Certificate Info */}
            <div className="flex items-start gap-4">
              {cert.status === "earned" && (
                <div className="w-14 h-14 rounded-full bg-linear-to-br from-amber-100 to-yellow-200 flex items-center justify-center shrink-0 shadow-sm">
                  <Award size={28} className="text-amber-600" />
                </div>
              )}

              <div className="flex-1">
                <h3
                  className={`text-xl font-bold ${
                    cert.status === "locked" ? "text-gray-500" : "text-gray-900"
                  }`}
                >
                  {cert.title}
                </h3>
                <p
                  className={`text-sm mt-1 ${
                    cert.status === "locked" ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  {cert.completedModules}/{cert.totalModules} Modules
                  {cert.status === "in-progress" && " Completed"}
                  {cert.status === "earned" && " � 100% Completed"}
                </p>

                {/* Progress Bar for non-locked */}
                {cert.status !== "locked" && (
                  <div className="mt-4">
                    {/* Progress Bar Background */}
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          cert.status === "earned"
                            ? "bg-linear-to-r from-green-500 to-green-400"
                            : "bg-linear-to-r from-green-500 to-green-400"
                        }`}
                        style={{ width: `${cert.progress}%` }}
                      />
                    </div>
                    {cert.status === "in-progress" && (
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-gray-500">Progress</span>
                        <span className="text-xs font-semibold text-gray-700">
                          {cert.progress}%
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-4">
                  {cert.status === "earned" && (
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all">
                      <Award size={16} />
                      View Certificate
                    </button>
                  )}
                  {cert.status === "in-progress" && (
                    <Link href="/learner/learn/lesson">
                      <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-linear-to-r from-green-600 to-green-500 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg hover:from-green-700 hover:to-green-600 transition-all group">
                        Continue Learning
                        <ArrowRight
                          size={16}
                          className="group-hover:translate-x-1 transition-transform"
                        />
                      </button>
                    </Link>
                  )}
                  {cert.status === "locked" && (
                    <div>
                      <p className="text-sm text-gray-500 mb-3">
                        {cert.requirement}
                      </p>
                      <button className="text-sm text-gray-400 font-medium underline hover:text-gray-600 transition-colors">
                        View Details
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
