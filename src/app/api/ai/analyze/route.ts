import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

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

export interface RoboflowResponse {
  predictions: RoboflowPrediction[];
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

const hasPredictions = (data: unknown): data is RoboflowResponse => {
  return (
    typeof data === "object" &&
    data !== null &&
    "predictions" in data &&
    Array.isArray((data as { predictions?: unknown }).predictions)
  );
};

const hasOutputs = (
  data: unknown,
): data is { outputs: Array<{ predictions?: RoboflowPrediction[] }> } => {
  return (
    typeof data === "object" &&
    data !== null &&
    "outputs" in data &&
    Array.isArray((data as { outputs?: unknown }).outputs)
  );
};

// Roboflow JS Example Integration
const ROBOFLOW_API_URL =
  "https://serverless.roboflow.com/in-the-wild-fsl-alphabet-dataset-godwq/4";
const ROBOFLOW_API_KEY = "p8uz7mzeh3F5C3yyFYP5";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, sessionId, expectedSign } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { success: false, error: "No image data provided" },
        { status: 400 },
      );
    }

    // Remove data URL prefix if present
    const base64Image = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    // Send to Roboflow using axios and x-www-form-urlencoded
  let roboflowData: unknown;
    try {
      const response = await axios({
        method: "POST",
        url: ROBOFLOW_API_URL,
        params: {
          api_key: ROBOFLOW_API_KEY,
        },
        data: base64Image,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
      roboflowData = response.data;
    } catch (err: unknown) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : err instanceof Error
          ? err.message
          : "Unknown error";
      console.error("Roboflow API error:", errorMessage);
      return NextResponse.json(
        {
          success: false,
          error:
            "AI analysis failed: " + errorMessage,
        },
        { status: 500 },
      );
    }

    // Extract predictions (structure may vary)
    let predictions: RoboflowPrediction[] = [];
    if (hasPredictions(roboflowData)) {
      predictions = roboflowData.predictions;
    } else if (hasOutputs(roboflowData) && roboflowData.outputs[0]?.predictions) {
      predictions = roboflowData.outputs[0].predictions ?? [];
    } else if (Array.isArray(roboflowData)) {
      predictions = roboflowData.flatMap((item) =>
        typeof item === "object" && item !== null && "predictions" in item
          ? ((item as { predictions?: RoboflowPrediction[] }).predictions ?? [])
          : [],
      );
    }

    const topPrediction =
      predictions.length > 0
        ? predictions.reduce((max, pred) =>
            pred.confidence > max.confidence ? pred : max,
          )
        : null;

    const isMatch = expectedSign
      ? topPrediction?.class?.toLowerCase() === expectedSign.toLowerCase()
      : false;

    const result: AIAnalysisResult = {
      success: true,
      sessionId: sessionId || crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      predictions,
      topPrediction,
      expectedSign,
      isMatch,
    };

    return NextResponse.json(result);
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";
    console.error("AI analysis error:", errorMessage);
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 },
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "SignSay AI Analysis",
    provider: "Roboflow",
    configured: !!ROBOFLOW_API_KEY,
  });
}
