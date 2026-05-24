"use client";

import {
  CheckCircle,
  XCircle,
  Target,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Award,
  Eye,
} from "lucide-react";
import type { ActiveAttemptResult } from "@/lib/lesson-progress";

type ResultContext = "lesson" | "review" | "assessment";

interface LetterResultsProps {
  result: ActiveAttemptResult;
  context: ResultContext;
  isLastInSequence: boolean;
  onProceed: () => void;
  onRetry?: () => void;
  letterAttempts?: number;
  canProceed?: boolean;
  onOverride?: () => void;
}

function formatConfidence(c: number) {
  return `${Math.round(c * 100)}%`;
}

function confidenceColor(c: number) {
  if (c >= 0.8) return "text-green-500";
  if (c >= 0.6) return "text-amber-500";
  return "text-red-500";
}

function confidenceGradient(c: number) {
  if (c >= 0.8) return "from-green-400 to-green-600";
  if (c >= 0.6) return "from-amber-400 to-amber-600";
  return "from-red-400 to-red-600";
}

function proceedLabel(
  context: ResultContext,
  isLast: boolean,
  isMatch: boolean
) {
  if (context === "review") return "Next Review";
  if (context === "assessment") return isLast ? "See Results" : "Next Letter";
  // lesson context
  if (isLast) return "Take Assessment";
  return isMatch ? "Next Letter" : "Continue";
}

export function LetterResults({
  result,
  context,
  isLastInSequence,
  onProceed,
  onRetry,
  letterAttempts = 0,
  canProceed,
  onOverride,
}: LetterResultsProps) {
  const { letter, confidence, isMatch, detectedClass, isVisualOnly } = result;
  const noDetection =
    !isVisualOnly && (confidence === 0 || detectedClass === "No detection");

  if (isVisualOnly) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl p-6 shadow-2xl w-full max-w-sm">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg bg-gradient-to-br from-blue-400 to-blue-600">
                <Eye size={32} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Observed!</h2>
                <p className="text-gray-500 text-sm">
                  You&apos;ve studied sign {letter}
                </p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-2xl p-4 mb-5">
              <p className="text-sm text-blue-700">
                This sign is marked as studied. Practice it whenever you can to
                build muscle memory.
              </p>
            </div>

            <button
              onClick={onProceed}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
            >
              <ArrowRight size={20} />
              {proceedLabel(context, isLastInSequence, true)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 flex flex-col">
      {/* Letter display */}
      <div className="flex items-center justify-center pt-8 pb-4">
        <div
          className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl bg-gradient-to-br ${confidenceGradient(confidence)}`}
        >
          <span
            className="font-bold text-white text-center leading-tight px-1"
            style={{
              fontSize:
                letter.length <= 1
                  ? "2rem"
                  : letter.length <= 3
                    ? "1.25rem"
                    : letter.length <= 6
                      ? "0.85rem"
                      : "0.6rem",
            }}
          >
            {letter}
          </span>
        </div>
      </div>

      <div className="flex-1 px-4 pb-6">
        <div className="bg-white rounded-3xl p-5 shadow-2xl">
          {/* Result header */}
          <div className="flex items-center gap-4 mb-5">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg bg-gradient-to-br ${
                noDetection
                  ? "from-red-400 to-red-600"
                  : isMatch
                    ? "from-green-400 to-green-600"
                    : "from-amber-400 to-amber-600"
              }`}
            >
              {noDetection ? (
                <XCircle size={32} className="text-white" />
              ) : isMatch ? (
                <CheckCircle size={32} className="text-white" />
              ) : (
                <Target size={32} className="text-white" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {noDetection
                  ? "Not Detected"
                  : isMatch
                    ? "Great Job!"
                    : "Keep Practicing!"}
              </h2>
              <p className="text-gray-500 text-sm">
                {noDetection
                  ? "No sign detected — check camera & lighting"
                  : isMatch
                    ? `You signed ${letter} correctly!`
                    : `Detected "${detectedClass}" instead of "${letter}"`}
              </p>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-amber-500" />
                <span className="text-xs font-semibold text-gray-500 uppercase">
                  Confidence
                </span>
              </div>
              <p className={`text-2xl font-bold ${confidenceColor(confidence)}`}>
                {formatConfidence(confidence)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target size={16} className="text-green-500" />
                <span className="text-xs font-semibold text-gray-500 uppercase">
                  Match
                </span>
              </div>
              <p
                className={`text-2xl font-bold ${
                  noDetection
                    ? "text-red-500"
                    : isMatch
                      ? "text-green-500"
                      : "text-amber-500"
                }`}
              >
                {noDetection ? "None" : isMatch ? "Yes" : "Close"}
              </p>
            </div>
          </div>

          {/* Improvement tip (only in lesson context and if not perfect) */}
          {context === "lesson" && !isMatch && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
              <div className="flex items-start gap-3">
                <Award size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-gray-800 mb-1">
                    Tip for Improvement
                  </p>
                  <p className="text-xs text-gray-600">
                    {noDetection
                      ? "Ensure your hand is clearly visible in the camera frame with good lighting."
                      : "Focus on your hand shape and finger positions. Watch the demo again before retrying."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="space-y-3">
            {context === "lesson" && canProceed === false ? (
              <>
                <button
                  onClick={onRetry}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold rounded-2xl shadow-lg hover:from-purple-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw size={20} />
                  {letterAttempts < 3
                    ? `Try Again (${3 - letterAttempts} left)`
                    : "Try Again"}
                </button>
                {letterAttempts >= 3 && onOverride && (
                  <button
                    onClick={onOverride}
                    className="w-full py-2 text-xs text-gray-400 underline text-center hover:text-gray-500 transition-colors"
                  >
                    I&apos;m correct — AI might be having issues
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={onProceed}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-200 hover:shadow-xl hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowRight size={20} />
                  {proceedLabel(context, isLastInSequence, isMatch)}
                </button>

                {context === "lesson" && onRetry && (
                  <button
                    onClick={onRetry}
                    className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={18} />
                    Try Again
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
