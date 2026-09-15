"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Award, Printer, CheckCircle, Star } from "lucide-react";
import { getLessonProgress } from "@/lib/lesson-progress";
import {
  getWordLessonProgress,
  areAllWordSubLessonsComplete,
} from "@/lib/word-lesson-progress";

export default function GrandCertificatePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [inputName, setInputName] = useState("");
  const [generated, setGenerated] = useState(false);
  const [completionDate] = useState(
    new Date().toLocaleDateString("en-PH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const checkedRef = useRef(false);

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;
    const ap = getLessonProgress();
    const wp = getWordLessonProgress();
    if (!ap.finalAssessmentPassed || !areAllWordSubLessonsComplete(wp)) {
      router.replace("/learner/learn");
    }
  }, [router]);

  const handleGenerate = () => {
    if (!inputName.trim()) {
      inputRef.current?.focus();
      return;
    }
    setName(inputName.trim());
    setGenerated(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const achievements = [
    "FSL Alphabet — 27 letters (A–Z, Ng)",
    "Greetings — 10 signs",
    "Survival Signs — 10 signs",
    "Numbers — 10 signs",
    "Calendar & Days — 22 signs",
    "Family & Relationships — 20 signs",
    "Colors — 13 signs",
    "Food & Drinks — 20 signs",
  ];

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #certificate, #certificate * { visibility: visible !important; }
          #certificate {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-b from-green-50 via-white to-amber-50/30 pb-6">
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100 print:hidden">
          <div className="px-5 py-4 flex items-center justify-between">
            <Link href="/learner/profile" className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
                <ChevronLeft size={20} className="text-gray-600" />
              </Link>
            <h1 className="text-lg font-bold text-gray-900">Grand Certificate</h1>
            <div className="w-10" />
          </div>
        </header>

        {!generated ? (
          <div className="px-5 pt-10 print:hidden">
            <div className="text-center mb-8">
              <div className="relative w-24 h-24 mx-auto mb-4">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-amber-500 flex items-center justify-center shadow-xl">
                  <Star size={44} className="text-white" fill="currentColor" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <Award size={28} className="text-amber-500" fill="currentColor" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                SignSay Foundation Complete!
              </h2>
              <p className="text-gray-600 mb-1">
                You&apos;ve practised both the FSL Alphabet and all 105 FSL Words.
              </p>
              <p className="text-sm text-gray-500">
                Enter your name to generate your grand certificate.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 max-w-sm mx-auto">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Your Name
              </label>
              <input
                ref={inputRef}
                type="text"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                placeholder="Enter your full name"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent mb-4"
              />
              <button
                onClick={handleGenerate}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-amber-500 text-white font-bold rounded-2xl shadow-lg hover:from-green-600 hover:to-amber-600 transition-all flex items-center justify-center gap-2"
              >
                <Star size={20} />
                Generate Grand Certificate
              </button>
            </div>
          </div>
        ) : (
          <div className="px-4 pt-6">
            <div className="flex gap-3 mb-6 print:hidden max-w-sm mx-auto">
              <button
                onClick={handlePrint}
                className="flex-1 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
              >
                <Printer size={18} />
                Print / Save PDF
              </button>
              <button
                onClick={() => { setGenerated(false); setInputName(name); }}
                className="py-3 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Edit Name
              </button>
            </div>

            <div
              id="certificate"
              className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-lg mx-auto border-4 border-amber-400"
            >
              <p className="text-xs text-gray-600 text-center">Personal SignSay practice record. Not an accredited qualification.</p>
              <div className="h-4 bg-gradient-to-r from-green-500 via-amber-500 via-60% to-green-500" />

              <div className="px-8 py-10 text-center">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-amber-500 flex items-center justify-center shadow-lg border-4 border-white ring-2 ring-amber-300">
                    <Star size={42} className="text-white" fill="currentColor" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center border-2 border-white shadow">
                    <Award size={16} className="text-white" />
                  </div>
                </div>

                <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">
                  Grand Certificate of Completion
                </p>
                <p className="text-xs text-green-600 font-semibold uppercase tracking-wider mb-4">
                  SignSay Foundation
                </p>

                <p className="text-gray-500 text-sm mb-4">This practice record confirms that</p>

                <h1 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-amber-200 pb-4">
                  {name}
                </h1>

                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  has successfully completed the full
                </p>

                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  SignSay Foundation Program
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  demonstrating proficiency in 132 Filipino Sign Language signs across
                  the complete FSL curriculum — alphabet and vocabulary.
                </p>

                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {achievements.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-full px-2.5 py-1"
                    >
                      <CheckCircle size={12} />
                      {a}
                    </span>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-5 mt-2">
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <p className="text-xs text-gray-400">Issued by</p>
                      <p className="text-sm font-bold text-gray-700">SignSay</p>
                      <p className="text-xs text-gray-400">Filipino Sign Language App</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">Date of Completion</p>
                      <p className="text-sm font-bold text-gray-700">{completionDate}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 bg-gradient-to-r from-green-50 via-amber-50 to-green-50 rounded-xl p-3 border border-amber-100">
                  <p className="text-xs text-gray-600 italic">
                    &ldquo;Napakahusay! You have taken a meaningful step toward bridging the
                    communication gap with the Filipino Deaf community. Salamat!&rdquo;
                  </p>
                </div>
              </div>

              <div className="h-4 bg-gradient-to-r from-green-500 via-amber-500 via-60% to-green-500" />
            </div>

            <div className="mt-6 text-center print:hidden">
              <p className="text-sm text-gray-500 mb-4">
                You have reached the highest level in SignSay. Congratulations!
              </p>
              <Link href="/learner" className="py-3 px-6 bg-gradient-to-r from-green-500 to-amber-500 text-white font-semibold rounded-xl hover:from-green-600 hover:to-amber-600 transition-all">
                  Back to Home
                </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
