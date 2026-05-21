"use client";

import { useState, useCallback } from "react";
import type { AIResult, Prediction } from "@/lib/session";

export interface UseAIAnalysisReturn {
  isAnalyzing: boolean;
  error: string | null;
  lastResult: AIResult | null;
  analyzeFrame: (
    imageBase64: string,
    expectedSign: string,
  ) => Promise<AIResult | null>;
  analyzeMultipleFrames: (
    frames: { id: string; imageBase64: string }[],
    expectedSign: string,
  ) => Promise<AIResult[]>;
  analyzeSequence: (
    frames: { id: string; imageBase64: string }[],
    expectedSign: string,
  ) => Promise<AIResult | null>;
}

export function useAIAnalysis(): UseAIAnalysisReturn {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<AIResult | null>(null);

  // Analyze a single frame
  const analyzeFrame = useCallback(
    async (
      imageBase64: string,
      expectedSign: string,
    ): Promise<AIResult | null> => {
      setIsAnalyzing(true);
      setError(null);

      try {
        const response = await fetch("/api/ai/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            imageBase64,
            expectedSign,
            sessionId: crypto.randomUUID(),
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "AI analysis failed");
        }

        const data = await response.json();

        const result: AIResult = {
          frameId: crypto.randomUUID(),
          timestamp: data.timestamp,
          predictions: data.predictions || [],
          topPrediction: data.topPrediction,
          isMatch: data.isMatch,
        };

        setLastResult(result);
        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        console.error("AI analysis error:", err);
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [],
  );

  // Analyze multiple frames and return all results
  const analyzeMultipleFrames = useCallback(
    async (
      frames: { id: string; imageBase64: string }[],
      expectedSign: string,
    ): Promise<AIResult[]> => {
      setIsAnalyzing(true);
      setError(null);

      const results: AIResult[] = [];

      try {
        // Process frames sequentially to avoid overwhelming the API
        for (const frame of frames) {
          const response = await fetch("/api/ai/analyze", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              imageBase64: frame.imageBase64,
              expectedSign,
              sessionId: crypto.randomUUID(),
            }),
          });

          if (response.ok) {
            const data = await response.json();
            results.push({
              frameId: frame.id,
              timestamp: data.timestamp,
              predictions: data.predictions || [],
              topPrediction: data.topPrediction,
              isMatch: data.isMatch,
            });
          }
        }

        // Set the best result as the last result
        if (results.length > 0) {
          const bestResult = results.reduce((best, current) => {
            const currentConfidence = current.topPrediction?.confidence || 0;
            const bestConfidence = best.topPrediction?.confidence || 0;
            return currentConfidence > bestConfidence ? current : best;
          });
          setLastResult(bestResult);
        }

        return results;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        console.error("AI analysis error:", err);
        return results;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [],
  );

  // Send ALL frames in one request to the Keras sequence endpoint
  const analyzeSequence = useCallback(
    async (
      frames: { id: string; imageBase64: string }[],
      expectedSign: string,
    ): Promise<AIResult | null> => {
      setIsAnalyzing(true);
      setError(null);

      try {
        const response = await fetch("/api/ai/analyze-sequence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            frames: frames.map((f) => f.imageBase64),
            expectedSign,
            sessionId: crypto.randomUUID(),
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Sequence analysis failed");
        }

        const data = await response.json();
        const result: AIResult = {
          frameId: crypto.randomUUID(),
          timestamp: data.timestamp,
          predictions: data.predictions || [],
          topPrediction: data.topPrediction,
          isMatch: data.isMatch,
        };

        setLastResult(result);
        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        console.error("Sequence analysis error:", err);
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [],
  );

  return {
    isAnalyzing,
    error,
    lastResult,
    analyzeFrame,
    analyzeMultipleFrames,
    analyzeSequence,
  };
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

  return bestPrediction.class.toLowerCase() === expectedSign.toLowerCase();
}
