import "server-only";
import { RecognitionError, isObject } from "./recognition";

export async function boundedJson(request: Request, limit = 8 * 1024 * 1024) {
  const origin = request.headers.get("origin");
  if (origin) {
    let valid = false;
    try { valid = new URL(origin).origin === new URL(request.url).origin; } catch {}
    if (!valid) throw new RecognitionError("This request did not come from this app.", 403);
  }
  if (!request.headers.get("content-type")?.includes("application/json")) throw new RecognitionError("Send a JSON request.", 415);
  if (Number(request.headers.get("content-length")) > limit) throw new RecognitionError("The practice clip is too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) throw new RecognitionError("The practice request is empty.");
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read(); if (done) break;
      size += value.length;
      if (size > limit) { await reader.cancel(); throw new RecognitionError("The practice clip is too large.", 413); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!isObject(body)) throw new Error();
    return body;
  } catch { throw new RecognitionError("The practice request is not valid JSON."); }
}
export async function upstreamJson(url: URL, body: string, contentType: string, request: Request, bearerToken?: string) {
  let response: Response;
  try {
    const headers: Record<string,string> = {"Content-Type":contentType};
    if (bearerToken?.trim()) headers.Authorization = `Bearer ${bearerToken.trim()}`;
    response = await fetch(url, {method:"POST",headers,body,cache:"no-store",signal:AbortSignal.any([request.signal,AbortSignal.timeout(20000)])});
  } catch { throw new RecognitionError("Recognition could not be reached. Your attempt was not assessed; try again later.", 503); }
  if (!response.ok) throw new RecognitionError("Recognition is unavailable. Your attempt was not assessed; try again later.", 503);
  const reader = response.body?.getReader();
  if (!reader) throw new RecognitionError("Recognition returned an empty response.",502);
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read(); if (done) break;
      size += value.length;
      if (size > 1_048_576) { await reader.cancel(); throw new RecognitionError("Recognition returned an oversized response.",502); }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch (error) {
    if (error instanceof RecognitionError) throw error;
    throw new RecognitionError("Recognition returned an incomplete or invalid response.",502);
  } finally { reader.releaseLock(); }
}
export function errorResponse(error: unknown) {
  const known = error instanceof RecognitionError;
  return Response.json({success:false,error:known ? error.message : "Recognition could not complete this attempt."},{status:known ? error.status : 500});
}
