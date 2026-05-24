"use client";

import { Play, ArrowRight, Eye } from "lucide-react";
import type { LetterDefinition } from "@/lib/constants/lessons";

interface LetterDemoProps {
  definition: LetterDefinition;
  letterIndex: number;
  totalLetters: number;
  subLessonNumber: string;
  onStartPractice: () => void;
  lessonType?: "alphabet" | "words";
}

export function LetterDemo({
  definition,
  letterIndex,
  totalLetters,
  subLessonNumber,
  onStartPractice,
  lessonType,
}: LetterDemoProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-900">
      {/* Progress bar */}
      <div className="w-full h-1 bg-gray-700">
        <div
          className="h-full bg-amber-400 transition-all duration-500"
          style={{ width: `${(letterIndex / totalLetters) * 100}%` }}
        />
      </div>

      {/* Step indicator */}
      <div className="px-4 pt-3 pb-1">
        <p className="text-gray-400 text-xs text-center">
          Sub-lesson {subLessonNumber} · Letter {letterIndex + 1} of{" "}
          {totalLetters}
        </p>
      </div>

      {/* Demo video/image area */}
      <section className="px-4 pb-4 flex-shrink-0">
        <div className="relative rounded-2xl overflow-hidden bg-gray-800 shadow-2xl">
          {definition.videoSrc ? (
            <>
              {/* Speed badge — only for video */}
              <div className="absolute top-3 right-3 z-10">
                <div className="bg-black/60 backdrop-blur-sm rounded-full px-2.5 py-1">
                  <span className="text-white text-xs font-medium">1x</span>
                </div>
              </div>
              <video
                key={definition.videoSrc}
                src={definition.videoSrc}
                className="w-full aspect-video object-cover"
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            </>
          ) : definition.imageSrc ? (
            <div className="aspect-video bg-gray-950 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={definition.imageSrc}
                alt={`FSL hand sign for letter ${definition.letter}`}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="aspect-video bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center relative">
              <div className="text-center">
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 mx-auto mb-3 flex items-center justify-center shadow-xl overflow-hidden p-2">
                  <span
                    className="font-bold text-white text-center leading-tight wrap-break-word w-full"
                    style={{
                      fontSize:
                        definition.letter.length <= 1 ? "3rem" :
                        definition.letter.length <= 3 ? "1.75rem" :
                        definition.letter.length <= 6 ? "1.1rem" :
                        "0.6rem",
                    }}
                  >
                    {definition.letter}
                  </span>
                </div>
                <p className="text-amber-800 text-sm font-semibold">Sign Demo</p>
                <p className="text-amber-700 text-xs mt-1">Video coming soon</p>
              </div>

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 flex items-center justify-center shadow-xl opacity-80">
                  <Play size={28} className="text-white ml-1" fill="currentColor" />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Content card */}
      <section className="bg-white rounded-t-3xl flex-1 shadow-2xl">
        <div className="px-5 py-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center overflow-hidden p-1 shrink-0">
              <span
                className="font-bold text-amber-700 text-center leading-tight wrap-break-word w-full"
                style={{
                  fontSize:
                    definition.letter.length <= 1 ? "1.5rem" :
                    definition.letter.length <= 3 ? "1.1rem" :
                    definition.letter.length <= 6 ? "0.7rem" :
                    "0.55rem",
                }}
              >
                {definition.letter.includes(" ")
                  ? definition.letter.split(" ").map((w) => w[0]).join("")
                  : definition.letter}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {definition.title}
              </h2>
              <p className="text-xs text-gray-500">Watch, then practice</p>
            </div>
          </div>

          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            {definition.description}
          </p>

          {definition.visualOnly ? (
            /* Visual-only mode (e.g. Ng) */
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <Eye size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-blue-800">
                    Visual Learning Mode
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    This sign is learned by observation. Study the hand shape
                    carefully, then confirm when ready.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
              <p className="text-xs font-semibold text-amber-700 uppercase mb-1">
                Tip
              </p>
              <p className="text-sm text-amber-800">
                Watch the demo a few times before practicing. Pay attention to
                thumb placement and finger position.
              </p>
            </div>
          )}

          {lessonType && (
            <p className="text-xs text-gray-400 text-center mb-4">
              Sign demonstration sourced from the{" "}
              {lessonType === "alphabet"
                ? "In-the-Wild FSL Alphabet Dataset (Roboflow)"
                : "FSL 105 Dataset (Mendeley Data / SEACrowd)"}
            </p>
          )}

          <button
            onClick={onStartPractice}
            className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-200 hover:shadow-xl hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2 text-base"
          >
            {definition.visualOnly ? (
              <>
                <Eye size={20} />
                I&apos;ve Studied This
              </>
            ) : (
              <>
                <ArrowRight size={20} />
                Start Practice
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
