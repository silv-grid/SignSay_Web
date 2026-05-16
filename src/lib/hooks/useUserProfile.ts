"use client";

import { useEffect, useState } from "react";
import {
  getUserProfile,
  subscribeToUserProfileUpdates,
  type UserProfile,
} from "@/lib/user-profile";

export function useUserProfile(): UserProfile | null {
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    getUserProfile(),
  );

  useEffect(() => {
    setProfile(getUserProfile());
    const unsubscribe = subscribeToUserProfileUpdates(() => {
      setProfile(getUserProfile());
    });
    return unsubscribe;
  }, []);

  return profile;
}
