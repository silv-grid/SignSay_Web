"use client";
import { useSyncExternalStore } from "react";
import { resetDamagedData, retryLocalWrites, storageNotice, subscribeStorageNotice } from "@/lib/local-storage";
export function StorageNotice() {
  const notice = useSyncExternalStore(subscribeStorageNotice,storageNotice,()=>"");
  if (!notice) return null;
  return <aside role="alert" className="m-4 rounded-xl border border-amber-700 bg-amber-50 p-4 text-sm text-amber-950">
    <p>{notice}</p><div className="mt-3 flex flex-wrap gap-3">
      <button className="min-h-11 rounded-lg border border-amber-800 px-3 font-semibold" onClick={retryLocalWrites}>Retry saving</button>
      {notice.includes("preserved") && <button className="min-h-11 px-3 underline" onClick={()=>{if(window.confirm("Discard the damaged saved data and its temporary changes? Other SignSay data will stay." ) && resetDamagedData()) window.location.reload();}}>Reset damaged data</button>}
    </div>
  </aside>;
}
