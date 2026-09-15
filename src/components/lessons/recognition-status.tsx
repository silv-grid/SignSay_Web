"use client";
import { useEffect, useState } from "react";
export function RecognitionStatus() {
  const [status, setStatus] = useState("Checking recognition settings...");
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(["analyze", "analyze-sequence"].map(async endpoint => {
      const response = await fetch(`/api/ai/${endpoint}`, { signal: controller.signal });
      if (!response.ok) throw new Error();
      return (await response.json()).configured === true;
    })).then(([alphabet, words]) => setStatus(alphabet || words
      ? `Recognition configured for ${[alphabet && "alphabet", words && "words"].filter(Boolean).join(" and ")}. Camera frames are sent to the configured service only during practice. Results are practice feedback, not a qualification.`
      : "Study mode: lesson guides are available. Camera scoring needs a configured recognition service; no credentials are included."))
      .catch(() => { if (!controller.signal.aborted) setStatus("Recognition settings could not be checked. You can still browse the lesson guides."); });
    return () => controller.abort();
  }, []);
  return <p className="mx-5 mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-relaxed text-green-950" role="status">{status}</p>;
}
