"use client";

import { BottomNavigation } from "./bottom-navigation";

interface LearnerLayoutProps {
  children: React.ReactNode;
}

export function LearnerLayout({ children }: LearnerLayoutProps) {
  return (
    <div className="min-h-screen bg-white">
      <main className="pb-safe">{children}</main>
      <BottomNavigation />
    </div>
  );
}
