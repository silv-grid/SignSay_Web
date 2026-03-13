"use client";

import { CheckCircle, ArrowRight, X } from "lucide-react";

interface NextSublessonModalProps {
  isOpen: boolean;
  currentLetter: string;
  nextLetter: string | null;
  onNext: () => void;
  onClose: () => void;
}

export default function NextSublessonModal({
  isOpen,
  currentLetter,
  nextLetter,
  onNext,
  onClose,
}: NextSublessonModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-3xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-5">
          <div className="flex items-center gap-2">
            <CheckCircle className="text-green-500" size={22} />
            <h2 className="text-lg font-bold text-gray-900">
              Great job!
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <X size={16} className="text-gray-600" />
          </button>
        </div>

        <div className="px-5 pb-5 pt-4">
          <p className="text-sm text-gray-600">
            You completed letter {currentLetter}. Ready to move on?
          </p>

          <div className="mt-5 space-y-3">
            {nextLetter ? (
              <button
                onClick={onNext}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-2xl shadow-lg shadow-green-200 hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
              >
                Next Letter ({nextLetter})
                <ArrowRight size={18} />
              </button>
            ) : (
              <div className="w-full py-3 bg-gray-100 text-gray-600 font-semibold rounded-2xl text-center">
                You finished all letters 🎉
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-2xl hover:bg-gray-200 transition-colors"
            >
              Stay Here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
