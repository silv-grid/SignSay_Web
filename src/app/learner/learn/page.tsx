"use client";

import Image from "next/image";
import Link from "next/link";

export default function LearnPage() {
  // Static values for the UI as per user request
  const certProgress = 10;
  const currentModule = {
    title: "Module 1: The Alphabet",
    ongoing: true,
    lesson: 1,
    totalLessons: 5,
    duration: "10 mins",
  };
  const path = [
    {
      title: "The Alphabet",
      status: "resume",
      lesson: 1,
      totalLessons: 5,
    },
    {
      title: "Numbers 1-10",
      status: "locked",
      lesson: 0,
      totalLessons: 5,
    },
    {
      title: "Basic Verbs",
      status: "locked",
      lesson: 0,
      totalLessons: 5,
      optional: true,
    },
    {
      title: "At the Market",
      status: "locked",
      lesson: 0,
      totalLessons: 5,
      optional: true,
    },
    {
      title: "Emotions",
      status: "locked",
      lesson: 0,
      totalLessons: 5,
    },
  ];
  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/60 via-white to-amber-50/30 animate-fade-in pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100/50">
        <div className="px-5 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Learn FSL
            </h1>
            <p className="text-sm text-gray-500 mt-1">Friday, Mar 13</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-yellow-100 px-3 py-1 rounded-full">
              <span className="text-amber-500 font-bold">🔥</span>
              <span className="font-semibold text-yellow-700">12</span>
            </div>
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <span className="text-gray-500">👤</span>
            </button>
          </div>
        </div>
      </header>

      {/* Certificate Progress Card */}
      <section className="px-5 pt-6">
        <Link href="/learner/learn/certifications">
          <div className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-md border border-green-100 mb-4 cursor-pointer">
            <div className="w-16 h-16 flex items-center justify-center">
              <Image src="/logo.png" alt="logo" width={64} height={64} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-green-600 uppercase mb-1">
                Certificate in Progress
              </p>
              <h2 className="text-lg font-bold text-gray-900">
                Basic FSL Certificate
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                  Level 1
                </span>
                <span className="text-xs text-gray-500">
                  {certProgress}% Complete
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${certProgress}%` }}
                />
              </div>
            </div>
            <span className="ml-4 text-green-600 font-bold text-xl">&gt;</span>
          </div>
        </Link>
      </section>

      {/* Current Module Card */}
      <section className="px-5">
        <Link href="/learner/learn/the-alphabet">
          <div className="bg-yellow-50 rounded-2xl p-4 flex items-center gap-4 shadow border border-yellow-100 mb-4 cursor-pointer">
            <div className="flex-1">
              <p className="text-xs font-bold text-green-600 uppercase mb-1">
                Continue
              </p>
              <h2 className="text-lg font-bold text-gray-900">
                {currentModule.title}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500">
                  Lesson {currentModule.lesson} of {currentModule.totalLessons} • {currentModule.duration}
                </span>
              </div>
            </div>
            <span className="ml-4 w-10 h-10 rounded-full bg-white shadow flex items-center justify-center text-green-600 text-xl font-bold">&gt;</span>
          </div>
        </Link>
      </section>

      {/* Your Path */}
      <section className="px-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-gray-900 text-lg">Your Path</h3>
          <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
            Unit 1
          </span>
        </div>
        <div className="space-y-2">
          {path.map((item, idx) => (
            <div
              key={item.title}
              className={`flex items-center gap-3 p-3 rounded-2xl ${item.status === "locked" ? "bg-gray-50 text-gray-400" : "bg-white"} border ${item.status === "resume" ? "border-yellow-300" : "border-gray-100"} shadow-sm relative`}
            >
              <div className="flex flex-col items-center">
                {item.status === "completed" && (
                  <span className="text-green-500 text-xl">✔️</span>
                )}
                {item.status === "resume" && (
                  <span className="text-yellow-400 text-xl">✋</span>
                )}
                {item.status === "locked" && (
                  <span className="text-gray-300 text-xl">🔒</span>
                )}
                {idx < path.length - 1 && (
                  <div
                    className={`w-1 h-8 ${item.status === "locked" ? "bg-gray-200" : "bg-green-200"} mx-auto`}
                  />
                )}
              </div>
              <div className="flex-1">
                <h4
                  className={`font-semibold ${item.status === "locked" ? "text-gray-400" : "text-gray-900"}`}
                >
                  {item.title}{" "}
                  {item.optional && (
                    <span className="text-xs text-gray-400 ml-1">
                      • Optional
                    </span>
                  )}
                </h4>
                {item.status === "resume" && (
                  <span className="text-yellow-600 text-xs font-semibold">
                    Lesson {item.lesson}/{item.totalLessons}
                  </span>
                )}
                {item.status === "completed" && (
                  <span className="text-green-600 text-xs font-semibold">
                    Completed
                  </span>
                )}
                {item.status === "locked" && (
                  <span className="text-gray-400 text-xs">
                    Locked{item.optional && " • Optional"}
                  </span>
                )}
              </div>
              {item.status === "resume" && (
                <Link href="/learner/learn/the-alphabet">
                  <button className="ml-auto px-4 py-2 bg-gray-900 text-white rounded-full font-semibold shadow hover:bg-gray-800">
                    Resume
                  </button>
                </Link>
              )}
              {item.status === "locked" && (
                <span className="ml-auto px-4 py-2 bg-gray-100 text-gray-400 rounded-full font-semibold">
                  Locked
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
