import type { Prediction } from "./session";

export class RecognitionError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
export const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
export function signName(value: unknown) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 80) throw new RecognitionError("Choose a valid sign to practice.");
  return value.trim().toUpperCase();
}
export function imageFrame(value: unknown): string {
  if (typeof value !== "string" || value.length > 700_000) throw new RecognitionError("The camera frame is missing or too large.");
  const raw = value.replace(/^data:image\/(?:jpeg|png|webp);base64,/, "");
  if (raw.length < 8 || raw.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(raw)) throw new RecognitionError("The camera frame is not a supported image.");
  const bytes = Buffer.from(raw, "base64");
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const webp = bytes.toString("ascii",0,4) === "RIFF" && bytes.toString("ascii",8,12) === "WEBP";
  if (!jpeg && !png && !webp) throw new RecognitionError("Use a JPEG, PNG or WebP camera frame.");
  return raw;
}
export function frameSequence(value: unknown): string[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 60) throw new RecognitionError("A practice clip must contain between 1 and 60 frames.");
  value.forEach(imageFrame);
  return value as string[];
}
export function serviceUrl(value: string | undefined): URL | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost","127.0.0.1","[::1]"].includes(url.hostname)))) return null;
    return url;
  } catch { return null; }
}
export function predictionsFrom(value: unknown): Prediction[] {
  let entries: unknown;
  if (isObject(value) && Array.isArray(value.predictions)) entries = value.predictions;
  else if (isObject(value) && Array.isArray(value.outputs) && isObject(value.outputs[0])) entries = value.outputs[0].predictions;
  else if (Array.isArray(value) && value.every(item => isObject(item) && Array.isArray(item.predictions))) entries = value.flatMap(item => item.predictions);
  if (!Array.isArray(entries) || entries.length > 100) throw new RecognitionError("The recognition service returned an invalid result.", 502);
  return entries.map(entry => {
    if (!isObject(entry) || typeof entry.class !== "string" || !entry.class.trim() || entry.class.length > 80 || typeof entry.confidence !== "number" || !Number.isFinite(entry.confidence) || entry.confidence < 0 || entry.confidence > 1) throw new RecognitionError("The recognition service returned an invalid prediction.", 502);
    const number = (key: string) => typeof entry[key] === "number" && Number.isFinite(entry[key]) ? entry[key] as number : 0;
    return { class: entry.class.trim(), confidence: entry.confidence, x:number("x"), y:number("y"), width:number("width"), height:number("height"), class_id:number("class_id"), detection_id:typeof entry.detection_id === "string" ? entry.detection_id : crypto.randomUUID() };
  });
}
export function sequencePrediction(value: unknown): Prediction[] {
  if (!isObject(value) || typeof value.success !== "boolean") throw new RecognitionError("The recognition service returned an invalid result.", 502);
  if (!value.success) throw new RecognitionError("The recognition service could not assess this clip. Try again later.", 502);
  return predictionsFrom({ predictions:[{class:value.label,confidence:value.confidence,class_id:value.class_id}] });
}
export function resultFor(predictions: Prediction[], expectedSign: string) {
  const topPrediction = predictions.reduce<Prediction | null>((best,current) => !best || current.confidence > best.confidence ? current : best, null);
  return { success:true,sessionId:crypto.randomUUID(),timestamp:new Date().toISOString(),predictions,topPrediction,expectedSign,isMatch:!!topPrediction && signName(topPrediction.class) === expectedSign };
}
