"use client";

import { CheckCircle, Lock, Play, BookOpen } from "lucide-react";
import type { SubLesson } from "@/lib/constants/lessons";
import type { LessonProgress, SubLessonStatus } from "@/lib/lesson-progress";

interface LessonRoadmapProps {
  subLessons: SubLesson[];
  progress: LessonProgress | null;
  onSelectSubLesson: (id: string) => void;
}

function getStatus(
  subLessonId: string,
  progress: LessonProgress | null
): SubLessonStatus {
  if (!progress) return "locked";
  return progress.subLessons[subLessonId]?.status ?? "locked";
}

function NodeIcon({ status }: { status: SubLessonStatus }) {
  if (status === "completed")
    return <CheckCircle size={22} className="text-white" />;
  if (status === "in-progress")
    return <Play size={22} className="text-white" fill="currentColor" />;
  if (status === "available")
    return <Play size={22} className="text-green-700" fill="currentColor" />;
  return <Lock size={18} className="text-gray-400" />;
}

function nodeStyle(status: SubLessonStatus): string {
  switch (status) {
    case "completed":
      return "bg-green-500 border-green-600 shadow-green-200 shadow-md";
    case "in-progress":
      return "bg-amber-500 border-amber-600 shadow-amber-200 shadow-md animate-pulse";
    case "available":
      return "bg-white border-green-400 shadow-green-100 shadow-md";
    case "locked":
    default:
      return "bg-gray-100 border-gray-200";
  }
}

function connectorStyle(status: SubLessonStatus): string {
  return status === "completed" ? "bg-green-400" : "bg-gray-200";
}

export function LessonRoadmap({
  subLessons,
  progress,
  onSelectSubLesson,
}: LessonRoadmapProps) {
  return (
    <div className="flex flex-col items-center py-4">
      {subLessons.map((sl, idx) => {
        const status = getStatus(sl.id, progress);
        const isClickable = status !== "locked";
        const isLast = idx === subLessons.length - 1;
        // Alternate nodes left/right for a winding-path feel
        const isLeft = idx % 2 === 0;

        return (
          <div key={sl.id} className="flex flex-col items-center w-full">
            {/* Node row */}
            <div
              className={`flex items-center w-full ${isLeft ? "justify-start pl-8" : "justify-end pr-8"}`}
            >
              {/* Node */}
              <button
                onClick={() => isClickable && onSelectSubLesson(sl.id)}
                disabled={!isClickable}
                className={`relative flex flex-col items-center group`}
              >
                {/* Circle */}
                <div
                  className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-transform ${
                    isClickable ? "hover:scale-105 cursor-pointer" : "cursor-not-allowed"
                  } ${nodeStyle(status)}`}
                >
                  <NodeIcon status={status} />
                </div>

                {/* Label below node */}
                <div className="mt-2 text-center">
                  <p
                    className={`text-xs font-bold ${
                      status === "locked" ? "text-gray-400" : "text-gray-800"
                    }`}
                  >
                    {sl.number}
                  </p>
                  <p
                    className={`text-xs max-w-[80px] leading-tight mt-0.5 ${
                      status === "locked" ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {sl.letters.join(", ")}
                  </p>
                </div>

                {/* Status badge */}
                {status === "completed" && (
                  <span className="absolute -top-1 -right-1 text-xs bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    ✓
                  </span>
                )}
                {status === "in-progress" && (
                  <span className="absolute -top-1 -right-1 text-xs bg-amber-500 text-white rounded-full px-1.5 py-0.5 font-bold whitespace-nowrap">
                    Current
                  </span>
                )}
              </button>

              {/* Info card beside node */}
              {isClickable && (
                <div
                  className={`mx-4 flex-1 max-w-[160px] ${isLeft ? "ml-4" : "mr-4 order-first text-right"}`}
                >
                  <p
                    className={`text-sm font-semibold ${
                      status === "completed"
                        ? "text-green-700"
                        : status === "in-progress"
                          ? "text-amber-700"
                          : "text-gray-700"
                    }`}
                  >
                    {sl.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {sl.letters.length} letters
                  </p>
                  {status === "completed" && (
                    <span className="inline-block text-xs text-green-600 font-semibold mt-1">
                      Completed ✓
                    </span>
                  )}
                  {status === "in-progress" && (
                    <span className="inline-block text-xs text-amber-600 font-semibold mt-1">
                      In Progress →
                    </span>
                  )}
                  {status === "available" && (
                    <span className="inline-block text-xs text-green-600 font-semibold mt-1">
                      Ready to start
                    </span>
                  )}
                </div>
              )}

              {/* Locked info */}
              {!isClickable && (
                <div
                  className={`mx-4 flex-1 max-w-[160px] ${isLeft ? "ml-4" : "mr-4 order-first"}`}
                >
                  <p className="text-sm font-semibold text-gray-400">
                    {sl.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Lock size={10} />
                    Locked
                  </p>
                </div>
              )}
            </div>

            {/* Connector line between nodes */}
            {!isLast && (
              <div className="flex flex-col items-center my-1 h-10">
                <div
                  className={`w-1 h-full rounded-full transition-colors ${connectorStyle(status)}`}
                />
              </div>
            )}
          </div>
        );
      })}

      {/* Final assessment node (shown after all sub-lessons, as a destination) */}
      <div className="flex flex-col items-center mt-2">
        <div className="w-1 h-6 bg-gray-200 rounded-full" />
        <div className="w-14 h-14 rounded-full border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center">
          <BookOpen size={20} className="text-gray-400" />
        </div>
        <p className="text-xs font-semibold text-gray-400 mt-2">
          Final Assessment
        </p>
      </div>
    </div>
  );
}
