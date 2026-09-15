"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import type { AIResult, Prediction } from "@/lib/session";
type Frame = { id:string; imageBase64:string };
export function useAIAnalysis() {
  const [isAnalyzing,setIsAnalyzing] = useState(false);
  const [error,setError] = useState<string|null>(null);
  const [lastResult,setLastResult] = useState<AIResult|null>(null);
  const mounted = useRef(true);
  const requests = useRef(new Set<AbortController>());
  useEffect(()=>{mounted.current=true; const active=requests.current; return ()=>{mounted.current=false; active.forEach(controller=>controller.abort()); active.clear();};},[]);
  const clearError = useCallback(()=>setError(null),[]);
  const analyze = useCallback(async (frames:Frame[],expectedSign:string,sequence:boolean):Promise<AIResult[]> => {
    const controller = new AbortController();
    requests.current.add(controller);
    setError(null); setIsAnalyzing(true);
    const signal = AbortSignal.any([controller.signal,AbortSignal.timeout(45000)]);
    try {
      if (!frames.length) throw new Error("No camera frames were captured. Your attempt was not assessed; try again.");
      const results:AIResult[]=[];
      const groups = sequence ? [frames] : frames.map(frame=>[frame]);
      for(const group of groups) {
        const response = await fetch(sequence ? "/api/ai/analyze-sequence" : "/api/ai/analyze",{
          method:"POST",headers:{"Content-Type":"application/json"},signal,
          body:JSON.stringify(sequence ? {frames:group.map(frame=>frame.imageBase64),expectedSign} : {imageBase64:group[0].imageBase64,expectedSign}),
        });
        const data = await response.json();
        if (!response.ok || data.success !== true || !Array.isArray(data.predictions)) throw new Error(typeof data.error === "string" ? data.error : "Recognition did not return a valid assessment. Try again later.");
        results.push({frameId:group[0].id,timestamp:data.timestamp,predictions:data.predictions,topPrediction:data.topPrediction,isMatch:data.isMatch});
      }
      if (!mounted.current || controller.signal.aborted) return [];
      const best = results.reduce((a,b)=>(b.topPrediction?.confidence??0)>(a.topPrediction?.confidence??0)?b:a);
      setLastResult(best); return results;
    } catch(error) {
      if (mounted.current && !controller.signal.aborted) setError(error instanceof Error && error.name !== "TimeoutError" ? error.message : "Recognition timed out. Your attempt was not assessed; try again later.");
      // Partial batches must not become a grade when any request failed.
      return [];
    } finally {
      requests.current.delete(controller);
      if (mounted.current) setIsAnalyzing(requests.current.size>0);
    }
  },[]);
  const analyzeMultipleFrames = useCallback((frames:Frame[],sign:string)=>analyze(frames,sign,false),[analyze]);
  const analyzeSequence = useCallback(async (frames:Frame[],sign:string)=>(await analyze(frames,sign,true))[0]??null,[analyze]);
  const analyzeFrame = useCallback(async (imageBase64:string,sign:string)=>(await analyze([{id:crypto.randomUUID(),imageBase64}],sign,false))[0]??null,[analyze]);
  return {isAnalyzing,error,lastResult,clearError,analyzeFrame,analyzeMultipleFrames,analyzeSequence};
}

// Helper function to get the best prediction from results
export function getBestPrediction(results: AIResult[]): Prediction | null {
  let best: Prediction | null = null;
  let bestConfidence = 0;

  for (const result of results) {
    if (
      result.topPrediction &&
      result.topPrediction.confidence > bestConfidence
    ) {
      best = result.topPrediction;
      bestConfidence = result.topPrediction.confidence;
    }
  }

  return best;
}

// Helper function to calculate overall confidence
export function calculateOverallConfidence(results: AIResult[]): number {
  if (results.length === 0) return 0;

  const validPredictions = results.filter((r) => r.topPrediction);
  if (validPredictions.length === 0) return 0;

  const totalConfidence = validPredictions.reduce(
    (sum, r) => sum + (r.topPrediction?.confidence || 0),
    0,
  );

  return totalConfidence / validPredictions.length;
}

// Helper function to check if the sign matches
export function checkSignMatch(
  results: AIResult[],
  expectedSign: string,
): boolean {
  // Get the most confident prediction
  const bestPrediction = getBestPrediction(results);
  if (!bestPrediction) return false;

  return bestPrediction.class.trim().toUpperCase() === expectedSign.trim().toUpperCase();
}
