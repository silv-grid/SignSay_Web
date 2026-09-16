# Engineering review ? 2026-09-16

## Scope and verified behavior

Companion-engine follow-up: server-only `SIGNSAY_ENGINE_TOKEN` is forwarded only by the word-sequence and hand-detection routes. Lint, generated route types/TypeScript, seven existing tests and the production build passed after this change. The companion's real authenticated model requests were exercised separately. Automatic approval review blocked launching this web app with the local test connection (only "blocked by policy" was returned), so the live end-to-end web/engine connection remains unverified. No attempt was made to bypass that launch block.

The working product is the local learner application. The original mentor/organization concepts remain labelled sample previews with unavailable actions disabled. No authentication, hosted database, messaging or video-call service has been invented.

Fresh `npm ci`, the TypeScript route/type check, ESLint, seven automated test groups and the production build pass on Windows with Node 24.20.0. npm audit reports zero vulnerabilities. All locally referenced lesson media exist with exact filename case. Fonts are bundled locally.

Browser checks use headless Chrome against the production server, with synthetic camera streams and local HTTP fixtures. They cover onboarding, routes and hydration, 320/390/768/1440 layouts, reduced motion, sign search/filter/empty state, actual bundled video playback, missing-page handling, camera denial/retry, empty capture, manual unconfigured recognition, leaving practice, delayed permission, corrupt storage, quota errors, saving retry and confirmed/scoped reset. A five-sign assessment passes, unlocks the next module and stays completed after reload; study resumes at the saved sign without deleting prior attempts. Scoring checks distinguish a confident wrong sign from a correct retry and verify word results use the word store. No real camera or live recognition account was used.

## Re-running the checks

```sh
npm ci
npm test
npm run check
npm run lint
npm run build
npm start -- --port 4330
```

In another terminal, `node scripts/browser-review.mjs`, `failure-review.mjs`, `storage-review.mjs` and `scoring-review.mjs` exercise the running app (prefix each filename with `scripts/`). `node scripts/api-review.mjs` starts its own compiled-app process on 4332 and a local fixture on 4331, then stops both. The browser scripts use an installed Chrome channel. The UI review script updates the actual-app images under `docs/screenshots/`.

The API fixture checks strict prediction validation, mismatched labels, invalid images, invalid/cross-origin requests, provider failures and the sequence/hand request contracts. Unit tests exercise scoring, real progress stores, validation, storage failure handling and media casing. Fixtures are test-only; the application never substitutes fixture results for failed live inference.

## Findings and resolutions

| Pattern | Type | Occurrences | Files | Fix |
| --- | --- | --- | --- | --- |
| Hardcoded provider credential | Secret handling | One original route | `api/ai/analyze` | Server-only environment configuration; historical key must be rotated |
| Confidence awarded to wrong labels | Incorrect assessment | Alphabet, words, final assessment | Lesson pages, `assessment-scoring.ts` | Scores require a matching prediction; study confirmation creates no confidence |
| Empty/failed analysis became a grade | Error handling | Automatic and manual practice | Practice and analysis hooks | Retryable ungraded state, bounded request and response parsing |
| Camera permission resolves after exit | Resource lifecycle | Shared camera hook | `useCamera.ts` | Generation checks release late streams; pending playback and recording are bounded |
| Word automatic results sent to alphabet store | Persistence | Word practice | Word lesson page | Caller writes to the correct store |
| Leaving unfinished study erased attempts | Data loss | Alphabet and word pages | Lesson pages | Persist stable study position; remove destructive exit/reset behavior |
| Unvalidated or unavailable browser storage | Persistence | Profile and progress | Local storage and validation modules | Validated read, volatile write fallback, explicit retry and scoped recovery |
| Mock readiness/activity/logout | Misleading UI | Home/profile/previews | Learner and preview pages | Actual local data, configuration wording, working reset, explicit sample labels |
| Nested link/button focus targets | Accessibility | 39 direct pairs | Learner pages | Single link action; modal uses native dialog focus behavior |
| Purple gradient controls and bouncing countdown | Visual consistency | 13 detector findings | Lesson actions/practice | Original green action palette and restrained motion |

The existing alphabet and word flow pages remain over 1,000 lines. They retain the original multi-step renderer and reducer; correctness-critical scoring, recognition, storage and camera behavior now live in focused shared modules. A wholesale state-machine rewrite was not necessary for these fixes and would need its own regression plan.

## Release limits

- A credential was present in the original Git history. It is removed from current source, but **the owner must rotate it** before sharing this repository. History was not rewritten and the credential was not exercised.
- Default launch binds to loopback. Public hosting needs access controls, quota/rate protection, provider-key rotation, HTTPS and a review of the recognition provider's data-retention terms before enabling paid inference. Origin checking alone is not authentication.
- Live Roboflow availability, the real sequence engine/model weights, prediction quality, physical camera behavior and installed-app behavior were not verified. Configuration status is not a service health check.
- Browser progress is user-editable local data, not an identity or credential system. Existing scores from the old implementation cannot be retrospectively reclassified because prediction labels were not retained. Learners can explicitly reset local data to start a clean practice record.
- Interrupted assessments restart the assessment; completed study attempts and the current study position are preserved. Visual-only alphabet signs are excluded from model score averages. Study overrides do not grant assessed scores.
- The web manifest offers a standalone launch presentation where supported, but there is no service worker or full offline guarantee.
- No application was deployed and no repository was made public.

## Native Android companion — September 17, 2026

The `android/` application uses Kotlin, Compose and CameraX. It bundles the same 27 alphabet references and 105 word demonstrations, with local bookmarks and a self-reported practice checklist. It does not replace the existing web assessment flow or share its local progress.

Validation: debug and unsigned release APKs build with JDK 21 and Android SDK 35; Android lint passes. Three JVM tests cover catalog filtering and endpoint rules. Three Android 15 emulator tests cover searching, opening, saving and returning to a lesson; insecure remote URL rejection; and actual local MOV playback, 30-frame CameraX capture, explicit-send gating, JPEG decoding and the Python response contract. The media test uses an emulated front camera and a local MockWebServer response, not a live model or physical signer. Model suggestions never mark the lesson practiced. An initial instrumentation launch ran before the restarted emulator finished booting and installed no tests; the completed boot run passed all three.

The request implementation cancels the OkHttp call when practice is disposed or the app stops, and clears queued capture frames. Release builds require HTTPS; debug loopback URLs support local development. Tokens remain in process memory, app backups are disabled, redirects are disabled and responses are bounded to 64 KiB.

Current captures in `docs/images/android/` come from the installed app: phone light/dark, 1.3 system font scale, and an expanded 1600×2560 emulator window at 240 dpi. The expanded capture verifies an Android window class, not a separate physical tablet. No physical-device signing accuracy or independent learning outcome is claimed.

The companion Python model was evaluated separately on the 105 bundled reference clips: 60 top-1 matches, 94 top-5 matches, with five incorrect predictions above 0.75. This is not an independent signer evaluation. See SignSay_AI's model evaluation document for methodology and hashes. MediaPipe can send usage/performance metrics to Google; its landmark processing keeps input images local.

For maintainers: from `android/`, use `./gradlew.bat testDebugUnitTest lintDebug assembleDebug assembleRelease`, then `connectedDebugAndroidTest` with a fully booted device/emulator. The camera test requires a front camera; the test fixture is never included in the app. Release signing and physical-device verification remain owner-specific release steps. No signing key or APK binary is committed.
