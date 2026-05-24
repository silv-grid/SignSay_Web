"use client";

import Link from "next/link";
import { ChevronLeft, ExternalLink, BookOpen, Hand } from "lucide-react";

export default function CreditsPage() {
  return (
    <div className="min-h-screen bg-linear-to-b from-green-50/50 to-white animate-fade-in">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-2 animate-slide-up">
          <Link href="/learner/profile">
            <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Credits & Sources</h1>
        </div>
        <p className="text-sm text-gray-500 mt-1 ml-13">
          SignSay uses openly available datasets for sign language tutorials and AI recognition. We acknowledge and thank the researchers and contributors below.
        </p>
      </header>

      <div className="px-5 pb-10 space-y-5 animate-slide-up stagger-1">

        {/* Alphabet Dataset */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-amber-50 border-b border-amber-100 px-5 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
              <Hand size={20} className="text-amber-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">The Alphabet (A–Z, Ng)</h2>
              <p className="text-xs text-amber-700 font-medium">Handshape recognition dataset</p>
            </div>
          </div>

          <div className="px-5 py-4 space-y-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-0.5">Dataset</p>
              <p className="text-sm font-semibold text-gray-900">In-the-Wild FSL Alphabet Dataset</p>
            </div>

            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-0.5">Source</p>
              <p className="text-sm text-gray-600">Roboflow Universe — thesis-lbbal</p>
            </div>

            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Used for</p>
              <p className="text-sm text-gray-600">
                Sign demonstrations and AI model training for the FSL alphabet tutorial. Video clips and recognition labels for letters A–Z and Ng.
              </p>
            </div>

            <a
              href="https://universe.roboflow.com/thesis-lbbal/in-the-wild-fsl-alphabet-dataset"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-green-600 font-semibold hover:text-green-700 transition-colors"
            >
              <ExternalLink size={14} />
              View dataset on Roboflow
            </a>
          </div>
        </div>

        {/* FSL 105 Words Dataset */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-blue-50 border-b border-blue-100 px-5 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
              <BookOpen size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">FSL Words & Phrases</h2>
              <p className="text-xs text-blue-700 font-medium">105-class FSL word dataset</p>
            </div>
          </div>

          <div className="px-5 py-4 space-y-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-0.5">Dataset</p>
              <p className="text-sm font-semibold text-gray-900">FSL 105</p>
            </div>

            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Used for</p>
              <p className="text-sm text-gray-600">
                Sign demonstrations and AI model training for FSL vocabulary — greetings, survival signs, numbers, calendar terms, family, colors, and food & drinks.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Sources</p>

              <a
                href="https://data.mendeley.com/datasets/48y2y99mb9/2"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-green-600 font-semibold hover:text-green-700 transition-colors"
              >
                <ExternalLink size={14} />
                Mendeley Data (dataset v2)
              </a>

              <a
                href="https://huggingface.co/datasets/SEACrowd/fsl_105"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-green-600 font-semibold hover:text-green-700 transition-colors"
              >
                <ExternalLink size={14} />
                HuggingFace — SEACrowd/fsl_105
              </a>

              <a
                href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4476867"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-green-600 font-semibold hover:text-green-700 transition-colors"
              >
                <ExternalLink size={14} />
                Research paper (SSRN)
              </a>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-xs text-gray-400 text-center px-4">
          All datasets are used for educational purposes. Full credit goes to their respective authors and contributors.
        </p>
      </div>
    </div>
  );
}
