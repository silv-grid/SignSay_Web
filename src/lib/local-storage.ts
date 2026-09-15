// SignSay-owned storage only. Failed writes stay in memory and are reported to the UI.
const volatile = new Map<string, string>();
const damaged = new Set<string>();
const failed = new Set<string>();
const subscribers = new Set<() => void>();
let snapshot = "";
const dataSubscribers = new Set<() => void>();
let revision = 0;
export const dataRevision = () => revision;
export function subscribeLocalData(callback: () => void) {
  dataSubscribers.add(callback);
  const changed = () => { revision++; callback(); };
  window.addEventListener("storage", changed);
  return () => { dataSubscribers.delete(callback); window.removeEventListener("storage", changed); };
}
function dataChanged() { revision++; queueMicrotask(() => dataSubscribers.forEach(callback => callback())); }

function report() {
  const next = damaged.size
    ? "Some saved SignSay data could not be read. It has been preserved. Changes for that data stay in this tab until you reset the damaged data."
    : failed.size ? "Browser storage is unavailable or full. Recent changes are kept only in this tab. Retry saving before closing it." : "";
  if (next !== snapshot) { snapshot = next; queueMicrotask(() => subscribers.forEach(callback => callback())); }
}
export const storageNotice = () => snapshot;
export function subscribeStorageNotice(callback: () => void) { subscribers.add(callback); return () => { subscribers.delete(callback); }; }
function checkKey(key: string) { if (!key.startsWith("signsay_")) throw new Error("Only SignSay data belongs in this store."); }
export function localRead(key: string): string | null {
  checkKey(key);
  if (typeof window === "undefined") return null;
  if (volatile.has(key)) return volatile.get(key)!;
  try { return window.localStorage.getItem(key); }
  catch { failed.add(key); report(); return null; }
}
export function localWrite(key: string, value: string): boolean {
  checkKey(key);
  if (typeof window === "undefined") return false;
  volatile.set(key,value);
  dataChanged();
  if (damaged.has(key)) { report(); return false; }
  try { window.localStorage.setItem(key,value); volatile.delete(key); failed.delete(key); report(); return true; }
  catch { failed.add(key); report(); return false; }
}
export function readLocalJson<T>(key: string, validate: (value: unknown) => value is T): T | null {
  const raw = localRead(key);
  if (raw === null) return null;
  try { const value: unknown = JSON.parse(raw); if (validate(value)) return value; } catch {}
  damaged.add(key); report(); return null;
}
export function retryLocalWrites() {
  for (const [key,value] of volatile) localWrite(key,value);
  // Also recheck read-only failures when storage becomes available again.
  for (const key of [...failed]) {
    try { window.localStorage.getItem(key); if (!volatile.has(key)) failed.delete(key); } catch {}
  }
  report();
}
export function resetDamagedData() {
  for (const key of [...damaged]) {
    try { window.localStorage.removeItem(key); damaged.delete(key); failed.delete(key); volatile.delete(key); }
    catch { failed.add(key); }
  }
  dataChanged(); report();
  return damaged.size === 0;
}
export function resetAllLocalData() {
  if (typeof window === "undefined") return false;
  try {
    for (const storage of [window.localStorage,window.sessionStorage]) {
      const keys = Array.from({length:storage.length},(_,index)=>storage.key(index)).filter((key): key is string => !!key?.startsWith("signsay_"));
      keys.forEach(key=>storage.removeItem(key));
    }
    document.cookie = "signsay_user_profile=; Max-Age=0; Path=/; SameSite=Lax";
    volatile.clear(); damaged.clear(); failed.clear(); dataChanged(); report(); return true;
  } catch { failed.add("signsay_reset"); report(); return false; }
}
