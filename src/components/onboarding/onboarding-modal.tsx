"use client";

import { useEffect, useRef, useState } from "react";
import { saveUserProfile, skipOnboarding, type UserProfile } from "@/lib/user-profile";

const ROLES = ["Student", "Healthcare Worker", "Teacher", "Other"];

interface OnboardingModalProps {
  onComplete: (profile: UserProfile) => void;
}

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialogRef.current?.showModal(); }, []);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Student");

  function handleSubmit() {
    const trimmed = name.trim();
    const profile: UserProfile = {
      name: trimmed || "Guest",
      fullName: trimmed || "Guest",
      role,
      memberSince: new Date().toISOString(),
    };
    saveUserProfile(profile);
    onComplete(profile);
  }

  function handleSkip() {
    const profile = skipOnboarding();
    onComplete(profile);
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="welcome-title" onCancel={(event) => { event.preventDefault(); handleSkip(); }} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl p-0 backdrop:bg-black/40">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 animate-fade-in">
        {/* Logo mark */}
        <div className="w-12 h-12 rounded-2xl bg-green-500 flex items-center justify-center mb-4 mx-auto">
          <span className="text-white text-xl font-bold">S</span>
        </div>

        <h2 id="welcome-title" className="text-xl font-bold text-gray-900 text-center mb-1">
          Welcome to SignSay
        </h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          Let&apos;s personalise your experience — takes 10 seconds.
        </p>

        {/* Name input */}
        <div className="mb-4">
          <label htmlFor="first-name" className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
            Your first name
          </label>
          <input
            id="first-name"
            autoComplete="given-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="e.g. Maria"
            maxLength={40}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            autoFocus
          />
        </div>

        {/* Role chips */}
        <div className="mb-6">
          <p className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
            I am a…
          </p>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r}
                aria-pressed={role === r}
                onClick={() => setRole(r)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                  role === r
                    ? "bg-green-500 text-white border-green-500"
                    : "bg-white text-gray-600 border-gray-200 hover:border-green-300"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={handleSubmit}
          className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition-colors text-sm"
        >
          Get Started
        </button>

        <button
          onClick={handleSkip}
          className="w-full mt-3 py-2 text-gray-400 text-sm hover:text-gray-600 transition-colors"
        >
          Skip — continue as Guest
        </button>
      </div>
    </dialog>
  );
}
