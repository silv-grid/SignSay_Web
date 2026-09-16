# Optional recognition services

SignSay keeps the learner profile and progress in browser storage. It has no database, login or live mentor service. Lesson images and videos can be browsed without recognition credentials.

Copy `.env.example` to `.env.local`, fill only the service settings you use, then restart Next.js. Never prefix these secrets with `NEXT_PUBLIC_`.

## Alphabet recognition

Set `ROBOFLOW_API_KEY` to your own current Roboflow key. `ROBOFLOW_MODEL_URL` optionally replaces the original alphabet model URL. The server sends JPEG/PNG/WebP image bytes as base64 to the model and validates the returned prediction classes and confidence values. A model must support the expected FSL alphabet labels; arbitrary image classifiers are not interchangeable.

The original default model is `https://serverless.roboflow.com/in-the-wild-fsl-alphabet-dataset-godwq/4`. Its availability and inference quality depend on the provider and model owner.

## Word recognition

Set `SIGNSAY_ENGINE_URL` to a compatible engine base URL. This repository does not contain the model weights or engine. HTTPS is required except for a local loopback URL such as `http://127.0.0.1:8000`.

The companion SignSay_AI repository supplies the original 105-class word model and a local CPU service. If that service requires `SIGNSAY_API_TOKEN`, set the same value here as server-only `SIGNSAY_ENGINE_TOKEN`. Only the sequence and hand-detection adapters forward this bearer token; the alphabet provider does not receive it. The model remains a research prototype: a locally reviewed HELLO clip was predicted as EIGHT, so running the service is not evidence of recognition accuracy.

The engine must implement:

- `POST /predict`, with `{ "frames": ["data:image/jpeg;base64,..."], "expectedSign": "HELLO", "sessionId": "generated-id" }`, returning `{ "success": true, "label": "HELLO", "confidence": 0.9 }`.
- `POST /detect-hands`, with `{ "frame": "data:image/jpeg;base64,..." }`, returning `{ "hands_detected": true }`.

Check the route implementations for the exact contract before connecting a different engine. Configuration checks report only whether settings exist; they do not prove service health. Failed, malformed or timed-out requests are ungraded and can be retried.

## Data flow

Camera permission is requested when practice starts. Frames remain in memory and are sent through the local Next.js server to the configured recognizer during an attempt. This app does not save video or frames to browser storage. The provider may have its own retention policy. Leaving practice stops camera tracks. Profile reset removes only SignSay-owned browser data.
