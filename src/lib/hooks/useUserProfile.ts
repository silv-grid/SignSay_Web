"use client";
import { useMemo, useSyncExternalStore } from "react";
import { getUserProfile, subscribeToUserProfileUpdates, type UserProfile } from "@/lib/user-profile";
const snapshot = () => JSON.stringify(getUserProfile());
export function useUserProfile(): UserProfile | null {
  const raw = useSyncExternalStore(subscribeToUserProfileUpdates,snapshot,()=>"null");
  return useMemo(()=>JSON.parse(raw) as UserProfile | null,[raw]);
}
