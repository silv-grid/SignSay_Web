"use client";
import { useSyncExternalStore } from "react";
import { BottomNavigation } from "./bottom-navigation";
import { OnboardingModal } from "@/components/onboarding/onboarding-modal";
import { useUserProfile } from "@/lib/hooks/useUserProfile";
import { StorageNotice } from "./storage-notice";
const subscribe = () => () => {};
export function LearnerLayout({children}:{children:React.ReactNode}) {
  const profile = useUserProfile();
  const hydrated = useSyncExternalStore(subscribe,()=>true,()=>false);
  return <div className="learner-shell">
    {hydrated && !profile && <OnboardingModal onComplete={()=>window.scrollTo({top:0,behavior:"instant"})} />}
    <StorageNotice />
    <div className="learner-content">{children}</div>
    <BottomNavigation />
  </div>;
}
