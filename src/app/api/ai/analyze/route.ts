import { imageFrame, predictionsFrom, RecognitionError, resultFor, serviceUrl, signName } from "@/lib/recognition";
import { boundedJson, errorResponse, upstreamJson } from "@/lib/recognition-server";
const defaultModel = "https://serverless.roboflow.com/in-the-wild-fsl-alphabet-dataset-godwq/4";
export async function POST(request: Request) {
  try {
    const key = process.env.ROBOFLOW_API_KEY;
    const url = serviceUrl(process.env.ROBOFLOW_MODEL_URL || defaultModel);
    if (!key || !url) throw new RecognitionError("Alphabet recognition is not configured. Lesson guides remain available.",503);
    const body = await boundedJson(request);
    const sign = signName(body.expectedSign);
    const frame = imageFrame(body.imageBase64);
    url.searchParams.set("api_key",key);
    const data = await upstreamJson(url, frame, "application/x-www-form-urlencoded", request);
    return Response.json(resultFor(predictionsFrom(data),sign));
  } catch(error) { return errorResponse(error); }
}
export async function GET() {
  return Response.json({configured:!!process.env.ROBOFLOW_API_KEY && !!serviceUrl(process.env.ROBOFLOW_MODEL_URL || defaultModel), provider:"Roboflow"});
}
