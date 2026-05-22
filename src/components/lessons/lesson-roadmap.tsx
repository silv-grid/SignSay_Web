"use client";

import { Check, Lock, Play, Trophy, Star } from "lucide-react";
import type { SubLesson } from "@/lib/constants/lessons";
import type { LessonProgress, SubLessonStatus } from "@/lib/lesson-progress";

interface LessonRoadmapProps {
  subLessons: SubLesson[];
  progress: LessonProgress | null;
  onSelectSubLesson: (id: string) => void;
}

function getStatus(id: string, progress: LessonProgress | null): SubLessonStatus {
  if (!progress) return "locked";
  return progress.subLessons[id]?.status ?? "locked";
}

function getLettersCompleted(id: string, progress: LessonProgress | null): string[] {
  if (!progress) return [];
  return progress.subLessons[id]?.lettersCompleted ?? [];
}

export function LessonRoadmap({ subLessons, progress, onSelectSubLesson }: LessonRoadmapProps) {
  const allDone = progress
    ? subLessons.every((sl) => getStatus(sl.id, progress) === "completed")
    : false;

  return (
    <div className="flex flex-col">
      {subLessons.map((sl, idx) => {
        const status = getStatus(sl.id, progress);
        const lettersCompleted = getLettersCompleted(sl.id, progress);
        const isClickable = status !== "locked";
        const isLast = idx === subLessons.length - 1;
        const isCompleted = status === "completed";
        const isActive = status === "in-progress";
        const isAvailable = status === "available";

        return (
          <div
            key={sl.id}
            className="flex gap-3 animate-slide-up"
            style={{
              animationDelay: `${idx * 70}ms`,
              animationFillMode: "both",
            }}
          >
            {/* ── Spine ── */}
            <div className="flex flex-col items-center" style={{ width: 48 }}>
              {/* Node button */}
              <div className="relative">
                {/* Ping ring on active */}
                {isActive && (
                  <span className="absolute inset-0 rounded-full border-2 border-amber-400 animate-ping opacity-60" />
                )}
                <button
                  onClick={() => isClickable && onSelectSubLesson(sl.id)}
                  disabled={!isClickable}
                  className={`relative w-12 h-12 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200
                    ${isCompleted
                      ? "bg-green-500 border-green-500 shadow-lg shadow-green-200"
                      : isActive
                      ? "bg-white border-amber-400 shadow-md shadow-amber-100"
                      : isAvailable
                      ? "bg-white border-green-400 shadow-md shadow-green-100"
                      : "bg-gray-100 border-gray-200"}
                    ${isClickable ? "hover:scale-110 active:scale-95 cursor-pointer" : "cursor-default"}
                  `}
                >
                  {isCompleted && <Check size={20} strokeWidth={3} className="text-white" />}
                  {isActive && <Play size={17} className="text-amber-500 ml-0.5" fill="currentColor" />}
                  {isAvailable && <Play size={17} className="text-green-500 ml-0.5" fill="currentColor" />}
                  {status === "locked" && <Lock size={14} className="text-gray-400" />}
                </button>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className="flex-1 flex flex-col items-center" style={{ minHeight: 20, paddingTop: 4, paddingBottom: 4 }}>
                  <div
                    className={`w-0.5 flex-1 rounded-full transition-colors duration-500 ${
                      isCompleted ? "bg-green-300" : "bg-gray-200"
                    }`}
                  />
                </div>
              )}
            </div>

            {/* ── Card ── */}
            <button
              onClick={() => isClickable && onSelectSubLesson(sl.id)}
              disabled={!isClickable}
              className={`flex-1 mb-3 text-left rounded-2xl border-2 overflow-hidden transition-all duration-200
                ${isCompleted
                  ? "bg-green-50 border-green-200"
                  : isActive
                  ? "bg-amber-50 border-amber-200 shadow-sm shadow-amber-100"
                  : isAvailable
                  ? "bg-white border-gray-200 shadow-sm"
                  : "bg-white border-gray-100 opacity-50"}
                ${isClickable ? "hover:shadow-md hover:-translate-y-0.5 active:scale-[.99]" : "cursor-default"}
              `}
            >
              {/* Top accent strip for active */}
              {isActive && (
                <div className="h-0.5 w-full bg-linear-to-r from-amber-400 to-yellow-300" />
              )}
              {isCompleted && (
                <div className="h-0.5 w-full bg-linear-to-r from-green-400 to-emerald-300" />
              )}

              <div className="p-4">
                {/* Header row */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold tracking-wide ${
                      isCompleted ? "text-green-600" : isActive ? "text-amber-600" : "text-gray-400"
                    }`}>
                      {sl.number}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isCompleted
                        ? "bg-green-500 text-white"
                        : isActive
                        ? "bg-amber-400 text-white"
                        : isAvailable
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-400"
                    }`}>
                      {isCompleted ? "Completed" : isActive ? "In Progress" : isAvailable ? "Up Next" : "Locked"}
                    </span>
                  </div>
                  {isCompleted && <Check size={15} strokeWidth={3} className="text-green-400" />}
                  {status === "locked" && <Lock size={13} className="text-gray-300" />}
                </div>

                {/* Title */}
                <p className={`text-sm font-bold leading-snug mb-3 ${
                  status === "locked" ? "text-gray-400" : "text-gray-900"
                }`}>
                  {sl.title}
                </p>

                {/* Letter / word chips */}
                {(() => {
                  const isWords = sl.letters.some((l) => l.length > 1);
                  const chipColor = (done: boolean) =>
                    status === "locked"
                      ? "bg-gray-100 text-gray-300"
                      : done
                      ? "bg-green-500 text-white shadow-sm shadow-green-200"
                      : isActive
                      ? "bg-amber-100 text-amber-700 border border-amber-200"
                      : isAvailable
                      ? "bg-gray-100 text-gray-500"
                      : "bg-gray-100 text-gray-300";

                  if (isWords) {
                    return (
                      <div className="flex gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:h-[3px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-track]:bg-transparent">
                        {sl.letters.map((letter) => (
                          <span
                            key={letter}
                            className={`text-[10px] font-bold px-2 py-1 flex-shrink-0 rounded-md whitespace-nowrap transition-all duration-300 ${chipColor(lettersCompleted.includes(letter))}`}
                          >
                            {letter}
                          </span>
                        ))}
                      </div>
                    );
                  }

                  return (
                    <div className="flex flex-wrap gap-1.5">
                      {sl.letters.map((letter) => (
                        <span
                          key={letter}
                          className={`text-[11px] font-bold w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300 ${chipColor(lettersCompleted.includes(letter))}`}
                        >
                          {letter}
                        </span>
                      ))}
                    </div>
                  );
                })()}

                {/* Progress bar — in-progress only */}
                {isActive && sl.letters.length > 0 && (
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex-1 h-1.5 bg-amber-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-linear-to-r from-amber-400 to-yellow-400 rounded-full transition-all duration-700"
                        style={{ width: `${(lettersCompleted.length / sl.letters.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-amber-600 font-bold shrink-0">
                      {lettersCompleted.length}/{sl.letters.length}
                    </span>
                  </div>
                )}

                {/* Completed score bar */}
                {isCompleted && (
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex-1 h-1.5 bg-green-100 rounded-full overflow-hidden">
                      <div className="h-full bg-linear-to-r from-green-400 to-emerald-400 rounded-full w-full" />
                    </div>
                    <span className="text-[10px] text-green-600 font-bold shrink-0">
                      {sl.letters.length}/{sl.letters.length}
                    </span>
                  </div>
                )}
              </div>
            </button>
          </div>
        );
      })}

      {/* ── Final assessment node ── */}
      <div
        className="flex gap-3 animate-slide-up"
        style={{
          animationDelay: `${subLessons.length * 70}ms`,
          animationFillMode: "both",
        }}
      >
        <div className="flex flex-col items-center" style={{ width: 48 }}>
          <div
            className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
              allDone
                ? "bg-amber-400 border-amber-400 shadow-lg shadow-amber-200"
                : "bg-gray-100 border-dashed border-gray-300"
            }`}
          >
            <Trophy size={20} className={allDone ? "text-white" : "text-gray-300"} />
          </div>
        </div>

        <div
          className={`flex-1 mb-3 rounded-2xl border-2 p-4 transition-all duration-300 ${
            allDone
              ? "bg-amber-50 border-amber-200 shadow-sm shadow-amber-100 cursor-pointer hover:shadow-md hover:-translate-y-0.5"
              : "bg-white border-dashed border-gray-200 opacity-50"
          }`}
        >
          {allDone && <div className="h-0.5 w-full bg-linear-to-r from-amber-400 to-yellow-300 -mt-4 mb-4 mx-0 rounded-t-2xl" />}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  allDone ? "bg-amber-400 text-white" : "bg-gray-100 text-gray-400"
                }`}>
                  {allDone ? "Ready" : "Locked"}
                </span>
              </div>
              <p className={`text-sm font-bold ${allDone ? "text-gray-900" : "text-gray-400"}`}>
                Final Assessment
              </p>
              <p className={`text-[11px] mt-0.5 ${allDone ? "text-amber-600" : "text-gray-400"}`}>
                {allDone ? "Complete all sub-lessons · Earn your certificate" : "Complete all sub-lessons to unlock"}
              </p>
            </div>
            {allDone && <Star size={18} className="text-amber-400 shrink-0 mt-0.5" fill="currentColor" />}
          </div>
        </div>
      </div>
    </div>
  );
}
