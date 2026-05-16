"use client";

import { useState, useEffect } from "react";
import { BottomNavigation } from "./bottom-navigation";
import { OnboardingModal } from "@/components/onboarding/onboarding-modal";
import { hasCompletedOnboarding } from "@/lib/user-profile";

interface LearnerLayoutProps {
  children: React.ReactNode;
}

export function LearnerLayout({ children }: LearnerLayoutProps) {
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (!hasCompletedOnboarding()) {
      setShowOnboarding(true);
    }
  }, []);

  return (
    <div className="learner-shell">
      {showOnboarding && (
        <OnboardingModal onComplete={() => setShowOnboarding(false)} />
      )}
      <div className="learner-content">{children}</div>
      <BottomNavigation />
    </div>
  );
}
