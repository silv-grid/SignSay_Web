import { frameSequence, RecognitionError, resultFor, sequencePrediction, serviceUrl, signName } from "@/lib/recognition";
import { boundedJson, errorResponse, upstreamJson } from "@/lib/recognition-server";
export async function POST(request: Request) {
  try {
    const url = serviceUrl(process.env.SIGNSAY_ENGINE_URL);
    if (!url) throw new RecognitionError("Word recognition is not configured. Lesson guides remain available.",503);
    url.pathname = url.pathname.replace(/\/$/,"") + "/predict";
    const body = await boundedJson(request);
    const expectedSign = signName(body.expectedSign);
    const frames = frameSequence(body.frames);
    const data = await upstreamJson(url, JSON.stringify({frames,expectedSign,sessionId:crypto.randomUUID()}),"application/json",request,process.env.SIGNSAY_ENGINE_TOKEN);
    return Response.json(resultFor(sequencePrediction(data),expectedSign));
  } catch(error) { return errorResponse(error); }
}
export async function GET() {
  return Response.json({configured:!!serviceUrl(process.env.SIGNSAY_ENGINE_URL),provider:"SignSay engine"});
}
