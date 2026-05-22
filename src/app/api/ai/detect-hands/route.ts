import { NextRequest, NextResponse } from "next/server";

const ENGINE_URL =
  process.env.SIGNSAY_ENGINE_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const { frame } = await request.json();
    if (!frame) {
      return NextResponse.json({ hands_detected: false }, { status: 400 });
    }

    const res = await fetch(`${ENGINE_URL}/detect-hands`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frame }),
    });

    if (!res.ok) {
      return NextResponse.json({ hands_detected: false }, { status: 503 });
    }

    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json(
      { hands_detected: false, error: "unreachable" },
      { status: 503 },
    );
  }
}
