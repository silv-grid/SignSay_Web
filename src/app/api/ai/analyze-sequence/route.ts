import { NextRequest, NextResponse } from "next/server";

// Types mirrored from analyze/route.ts for compatibility with existing AIResult consumers
export interface RoboflowPrediction {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  class: string;
  class_id: number;
  detection_id: string;
}

export interface AIAnalysisResult {
  success: boolean;
  sessionId: string;
  timestamp: string;
  predictions: RoboflowPrediction[];
  topPrediction: RoboflowPrediction | null;
  expectedSign?: string;
  isMatch: boolean;
  error?: string;
}

// FastAPI inference server — runs locally or on Railway
// Set SIGNSAY_ENGINE_URL in .env.local (local) or Vercel env vars (production)
const ENGINE_URL = process.env.SIGNSAY_ENGINE_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { frames, expectedSign, sessionId } = body as {
      frames: string[];
      expectedSign: string;
      sessionId: string;
    };

    if (!frames || !Array.isArray(frames) || frames.length === 0) {
      return NextResponse.json(
        { success: false, error: "No frames provided" },
        { status: 400 },
      );
    }

    let engineData: {
      success: boolean;
      label: string;
      confidence: number;
      class_id: number;
      is_match: boolean;
      timestamp: string;
    };

    try {
      const engineRes = await fetch(`${ENGINE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frames, expectedSign, sessionId }),
      });

      if (!engineRes.ok) {
        const errText = await engineRes.text();
        throw new Error(`Engine error ${engineRes.status}: ${errText}`);
      }

      engineData = await engineRes.json();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Engine unreachable";
      console.error("SignSay engine error:", msg);
      return NextResponse.json(
        { success: false, error: "AI engine error: " + msg },
        { status: 503 },
      );
    }

    // Map FastAPI response → AIAnalysisResult (same shape as Roboflow endpoint)
    // x/y/width/height are 0 because sequence models don't produce bounding boxes
    const syntheticPrediction: RoboflowPrediction = {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      confidence: engineData.confidence,
      class: engineData.label,
      class_id: engineData.class_id,
      detection_id: crypto.randomUUID(),
    };

    const result: AIAnalysisResult = {
      success: true,
      sessionId: sessionId ?? crypto.randomUUID(),
      timestamp: engineData.timestamp,
      predictions: engineData.success ? [syntheticPrediction] : [],
      topPrediction: engineData.success ? syntheticPrediction : null,
      expectedSign,
      isMatch: engineData.is_match,
    };

    return NextResponse.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("analyze-sequence error:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

// Health check — verifies the FastAPI engine is reachable
export async function GET() {
  try {
    const res = await fetch(`${ENGINE_URL}/health`, { cache: "no-store" });
    const data = await res.json();
    return NextResponse.json({
      status: "ok",
      engine: data,
      engineUrl: ENGINE_URL,
    });
  } catch {
    return NextResponse.json(
      { status: "error", engine: "unreachable", engineUrl: ENGINE_URL },
      { status: 503 },
    );
  }
}
