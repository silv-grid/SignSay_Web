import { localWrite, readLocalJson } from "./local-storage";
const KEY = "signsay_user_profile";
const EVENT = "signsay_profile_updated";
export interface UserProfile { name:string; fullName:string; role:string; memberSince:string; }
const object = (value:unknown): value is Record<string,unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
function validProfile(value:unknown): value is UserProfile {
  return object(value) && ["name","fullName","role"].every(key=>typeof value[key] === "string" && (value[key] as string).trim().length > 0 && (value[key] as string).length <= 100) && typeof value.memberSince === "string" && Number.isFinite(Date.parse(value.memberSince));
}
export function getUserProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const local = readLocalJson(KEY,validProfile);
  if (local) return local;
  // Migrate the original redundant browser copies without requiring them going forward.
  try {
    const cookie = document.cookie.split("; ").find(entry=>entry.startsWith(KEY+"="))?.slice(KEY.length+1);
    const raw = window.sessionStorage.getItem(KEY) || (cookie ? decodeURIComponent(cookie) : null);
    const legacy:unknown = raw ? JSON.parse(raw) : null;
    if (validProfile(legacy)) { saveUserProfile(legacy,{silent:true}); return legacy; }
  } catch {}
  return null;
}
export function saveUserProfile(profile:UserProfile, options?:{silent?:boolean}) {
  if (typeof window === "undefined") return;
  const normalized = {name:profile.name.trim() || "Guest",fullName:profile.fullName.trim() || profile.name.trim() || "Guest",role:profile.role.trim() || "Learner",memberSince:profile.memberSince};
  if (!validProfile(normalized)) throw new Error("Use a name and role of at most 100 characters and a valid profile date.");
  if (localWrite(KEY,JSON.stringify(normalized))) {
    try { window.sessionStorage.removeItem(KEY); document.cookie = `${KEY}=; Max-Age=0; Path=/; SameSite=Lax`; } catch {}
  }
  if (!options?.silent) window.dispatchEvent(new Event(EVENT));
}
export const hasCompletedOnboarding = () => getUserProfile() !== null;
export function skipOnboarding():UserProfile {
  const profile = {name:"Guest",fullName:"Guest",role:"Learner",memberSince:new Date().toISOString()};
  saveUserProfile(profile); return profile;
}
export function subscribeToUserProfileUpdates(callback:()=>void) {
  if (typeof window === "undefined") return ()=>{};
  const onStorage = (event:StorageEvent) => { if (event.key === KEY || event.key === null) callback(); };
  window.addEventListener(EVENT,callback); window.addEventListener("storage",onStorage);
  return ()=>{window.removeEventListener(EVENT,callback);window.removeEventListener("storage",onStorage);};
}
export function formatMemberSince(iso:string) {
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) ? date.toLocaleDateString("en-US",{month:"long",year:"numeric"}) : "Recently";
}
