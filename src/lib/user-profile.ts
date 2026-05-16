const USER_PROFILE_KEY = "signsay_user_profile";
const PROFILE_EVENT = "signsay_profile_updated";
const COOKIE_MAX_AGE_DAYS = 30;

export interface UserProfile {
  name: string;
  fullName: string;
  role: string;
  memberSince: string; // ISO date string
}

const DEFAULT_PROFILE: UserProfile = {
  name: "Guest",
  fullName: "Guest",
  role: "Learner",
  memberSince: new Date().toISOString(),
};

function normalizeProfile(profile: Partial<UserProfile>): UserProfile {
  const name = (profile.name ?? "").trim() || "Guest";
  const fullName = (profile.fullName ?? "").trim() || name;
  const role = (profile.role ?? "").trim() || "Learner";
  const memberSince = profile.memberSince || new Date().toISOString();
  return {
    name,
    fullName,
    role,
    memberSince,
  };
}

function parseProfile(raw: string | null): UserProfile | null {
  if (!raw) return null;
  try {
    return normalizeProfile(JSON.parse(raw) as Partial<UserProfile>);
  } catch {
    return null;
  }
}

function readCookieValue(key: string): string | null {
  if (typeof document === "undefined") return null;
  const entries = document.cookie.split("; ");
  const found = entries.find((entry) => entry.startsWith(`${key}=`));
  if (!found) return null;
  return found.slice(key.length + 1);
}

function readProfileFromCookie(): UserProfile | null {
  const raw = readCookieValue(USER_PROFILE_KEY);
  if (!raw) return null;
  try {
    return parseProfile(decodeURIComponent(raw));
  } catch {
    return null;
  }
}

function writeProfileCookie(raw: string): void {
  if (typeof document === "undefined") return;
  const maxAge = COOKIE_MAX_AGE_DAYS * 24 * 60 * 60;
  document.cookie = `${USER_PROFILE_KEY}=${encodeURIComponent(raw)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
}

function dispatchProfileUpdate(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export function getUserProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const localProfile = parseProfile(localStorage.getItem(USER_PROFILE_KEY));
  if (localProfile) return localProfile;

  const sessionProfile = parseProfile(sessionStorage.getItem(USER_PROFILE_KEY));
  if (sessionProfile) {
    saveUserProfile(sessionProfile, { silent: true });
    return sessionProfile;
  }

  const cookieProfile = readProfileFromCookie();
  if (cookieProfile) {
    saveUserProfile(cookieProfile, { silent: true });
    return cookieProfile;
  }

  return null;
}

export function saveUserProfile(
  profile: UserProfile,
  options?: { silent?: boolean },
): void {
  if (typeof window === "undefined") return;
  const normalized = normalizeProfile(profile);
  const raw = JSON.stringify(normalized);
  localStorage.setItem(USER_PROFILE_KEY, raw);
  sessionStorage.setItem(USER_PROFILE_KEY, raw);
  writeProfileCookie(raw);
  if (!options?.silent) {
    dispatchProfileUpdate();
  }
}

export function hasCompletedOnboarding(): boolean {
  return getUserProfile() !== null;
}

export function skipOnboarding(): UserProfile {
  const profile: UserProfile = {
    ...DEFAULT_PROFILE,
    memberSince: new Date().toISOString(),
  };
  saveUserProfile(profile);
  return profile;
}

export function subscribeToUserProfileUpdates(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const handleUpdate = () => callback();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === USER_PROFILE_KEY) {
      callback();
    }
  };
  window.addEventListener(PROFILE_EVENT, handleUpdate);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(PROFILE_EVENT, handleUpdate);
    window.removeEventListener("storage", handleStorage);
  };
}

export function formatMemberSince(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return "Recently";
  }
}
