"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Award, Printer, CheckCircle } from "lucide-react";
import {
  getWordLessonProgress,
  areAllWordSubLessonsComplete,
  markWordCertificateGenerated,
} from "@/lib/word-lesson-progress";

export default function WordsCertificatePage() {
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
    const progress = getWordLessonProgress();
    if (!areAllWordSubLessonsComplete(progress)) {
      router.replace("/learner/learn/fsl-words");
    }
  }, [router]);

  const handleGenerate = () => {
    if (!inputName.trim()) {
      inputRef.current?.focus();
      return;
    }
    setName(inputName.trim());
    setGenerated(true);
    markWordCertificateGenerated();
  };

  const handlePrint = () => {
    window.print();
  };

  const categories = [
    "Greetings",
    "Survival Signs",
    "Numbers",
    "Calendar & Days",
    "Family & Relationships",
    "Colors",
    "Food & Drinks",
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

      <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50/30 pb-6">
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100 print:hidden">
          <div className="px-5 py-4 flex items-center justify-between">
            <Link href="/learner/learn/fsl-words" className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
                <ChevronLeft size={20} className="text-gray-600" />
              </Link>
            <h1 className="text-lg font-bold text-gray-900">Certificate</h1>
            <div className="w-10" />
          </div>
        </header>

        {!generated ? (
          <div className="px-5 pt-10 print:hidden">
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto mb-4 shadow-xl">
                <Award size={40} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Congratulations!
              </h2>
              <p className="text-gray-600">
                You&apos;ve completed all FSL 105 Word lessons. Enter your name
                to generate your certificate.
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
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent mb-4"
              />
              <button
                onClick={handleGenerate}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
              >
                <Award size={20} />
                Generate Certificate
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
              className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-lg mx-auto border-4 border-blue-400"
            >
              <p className="text-xs text-gray-600 text-center">Personal SignSay practice record. Not an accredited qualification.</p>
              <div className="h-3 bg-gradient-to-r from-blue-500 via-green-500 to-blue-500" />

              <div className="px-8 py-10 text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto mb-6 shadow-lg border-4 border-white ring-2 ring-blue-300">
                  <Award size={36} className="text-white" />
                </div>

                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">
                  Certificate of Completion
                </p>

                <p className="text-gray-500 text-sm mb-4">This practice record confirms that</p>

                <h1 className="text-3xl font-bold text-gray-900 mb-4 border-b-2 border-blue-200 pb-4">
                  {name}
                </h1>

                <p className="text-gray-600 text-sm leading-relaxed mb-6">
                  has successfully completed
                </p>

                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  Lesson 2: FSL 105 Words
                </h2>

                <p className="text-gray-500 text-sm mb-6">
                  demonstrating proficiency in recognizing and signing 105 Filipino
                  Sign Language words across seven everyday categories.
                </p>

                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded-full px-2.5 py-1"
                    >
                      <CheckCircle size={12} />
                      {cat}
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

                <div className="mt-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-3">
                  <p className="text-xs text-gray-600 italic">
                    &ldquo;Salamat sa iyong pagsisikap! Every sign you learn brings you
                    closer to connecting with the Deaf community.&rdquo;
                  </p>
                </div>
              </div>

              <div className="h-3 bg-gradient-to-r from-blue-500 via-green-500 to-blue-500" />
            </div>

            <div className="mt-6 text-center print:hidden">
              <p className="text-sm text-gray-500 mb-4">
                Share your achievement and inspire others to learn FSL!
              </p>
              <Link href="/learner/learn" className="py-3 px-6 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-colors">
                  Continue Learning
                </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
