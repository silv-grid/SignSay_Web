import { imageFrame, isObject, RecognitionError, serviceUrl } from "@/lib/recognition";
import { boundedJson, errorResponse, upstreamJson } from "@/lib/recognition-server";
export async function POST(request: Request) {
  try {
    const url = serviceUrl(process.env.SIGNSAY_ENGINE_URL);
    if (!url) throw new RecognitionError("Hand detection is not configured.",503);
    url.pathname = url.pathname.replace(/\/$/,"") + "/detect-hands";
    const body = await boundedJson(request,800000);
    imageFrame(body.frame);
    const data = await upstreamJson(url,JSON.stringify({frame:body.frame}),"application/json",request,process.env.SIGNSAY_ENGINE_TOKEN);
    if (!isObject(data) || typeof data.hands_detected !== "boolean") throw new RecognitionError("Hand detection returned an invalid result.",502);
    return Response.json({hands_detected:data.hands_detected});
  } catch(error) { return errorResponse(error); }
}
