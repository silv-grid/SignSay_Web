# SignSay

A Filipino Sign Language learning project with a web app and a native Android companion. Browse alphabet references, watch everyday-word demonstrations and keep a personal practice record. The reference library works without an account, database or AI service.

## Android app

The Android app opens from its own icon and bundles all 132 reference lessons for offline study. Search the library, watch demonstrations, bookmark signs and mark your own practice. Optional camera suggestions connect to a SignSay recognition server you configure yourself.

<img src="docs/images/android/learn-phone.png" width="270" alt="SignSay's native Android library with search and lesson categories"> <img src="docs/images/android/learn-phone-dark.png" width="270" alt="The same Android learning library in its dark appearance">

[Open the Android guide](android/README.md) for Android Studio setup, installation and everyday use. It runs on Android 8 or newer. The browser application below has its own lesson progression; progress does not sync between the two apps.

## Web app

![SignSay lesson library](docs/screenshots/guide-desktop.png)

## What this project explores

SignSay brings demonstration, repetition and feedback into one learning flow. Instead of treating every sign as an isolated quiz, the alphabet lessons group similar hand shapes so learners can compare finger and thumb positions. The word lessons organise everyday vocabulary into seven categories.

The project combines a Next.js interface with optional recognition services. Keeping study material and progress available locally makes it useful to explore before connecting a model. Recognition is practice feedback, not an accredited assessment of language proficiency.

## What you can do

- **Browse the reference library:** search the 27 alphabet signs and 105 word entries, filter by category, and view the supplied images or play videos with controls.
- **Follow lessons:** study demonstrations, practise, review earlier signs and take module assessments. Later guided lessons unlock through assessment completion.
- **Try camera feedback:** connect an alphabet recognizer or a compatible word-sequence engine, then record a sign. Wrong labels do not earn points just because the model is confident. Service failures leave the attempt ungraded.
- **Keep local progress:** resume lessons, inspect practice milestones, and generate printable personal practice records after completing the relevant modules.
- **Manage your data:** storage failures are visible, damaged data is preserved until you choose to reset it, and profile reset affects only SignSay data in that browser.

The mentor and organization routes preserve the original dashboard concepts as **labelled sample previews**. Their people, classes and conversations are examples; they are not connected accounts or live messages.

## A look around

| Lessons | Sign demonstration |
| --- | --- |
| ![Lesson selection with study-mode explanation](docs/screenshots/lessons-phone.png) | ![Alphabet demonstration and practice entry](docs/screenshots/letter-phone.png) |

| Home | Local profile |
| --- | --- |
| ![Learner home](docs/screenshots/home-phone.png) | ![Local profile and progress controls](docs/screenshots/profile-phone.png) |

## Run locally

Use Node.js **22.13 or newer** and npm.

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:3000**. Enter a display name or continue as Guest. Your name is a local profile, not a login. No environment file is needed to browse the reference library or lesson guides.

To run the compiled app locally:

```sh
npm run build
npm start
```

Both commands bind to the local computer. For camera practice, open the app on localhost or use a secure browser context. Permission is requested when you enter practice; you can decline it and keep studying the guides.

## Using SignSay

1. Open **Learn ? Browse every sign** to explore the reference library. Search by word or description, or narrow it to a category. Videos start only when you play them.
2. For structured study, choose **The Alphabet** or **FSL Words**. Compare the demonstration with your own hand shape before starting practice.
3. With a recognizer configured, allow the camera and follow the capture instructions. Automatic motion capture and manual recording both submit frames for feedback. Leave practice to release the camera.
4. A matching prediction needs at least 75% confidence to complete a scored practice step. Alphabet signs marked for visual study are self-confirmed and excluded from recognition averages. A study override never fabricates a model score.
5. Open **Profile** for local completion records and milestone notifications. Use **Reset local profile and progress** only when you want to remove this browser's SignSay data.

Certificates are printable practice records stored and generated locally. They are not externally verified qualifications. Clearing browser storage removes your local history, and progress does not sync between devices.

## Optional camera recognition

Copy `.env.example` to `.env.local` and configure the services you own or have access to:

```dotenv
ROBOFLOW_API_KEY=
ROBOFLOW_MODEL_URL=
SIGNSAY_ENGINE_URL=
SIGNSAY_ENGINE_TOKEN=
```

`ROBOFLOW_API_KEY` enables the original alphabet model; its URL can be overridden. `SIGNSAY_ENGINE_URL` points to a compatible word-recognition engine. For the companion SignSay_AI service, set `SIGNSAY_ENGINE_TOKEN` to its `SIGNSAY_API_TOKEN` when token access is enabled. This token stays on the web server and is forwarded only to the word/hand engine, not the alphabet provider. Neither credentials nor model weights are included in this web repository. Restart the app after changing settings.

The [recognition setup guide](docs/BACKEND_SETUP.md) explains the request contracts and data flow. Camera frames pass through the local Next.js server to the configured provider during an attempt. The app does not save frames or video in browser storage.

## How it is built

- **Next.js App Router, React and TypeScript** provide pages, lesson state and server-side recognition routes.
- **Tailwind CSS and locally bundled Geist fonts** support the original mint-green, yellow and dark-camera interface.
- **Browser media APIs** handle permission, capture and recording. Pending requests and streams are cleaned up when practice ends.
- **Browser storage** holds validated profile and progress data, with an in-memory fallback and recovery notice when writes fail.
- **Server adapters** validate image payloads, bound request sizes, time out upstream calls and reject malformed predictions before they can become scores.

Useful starting points are `src/lib/constants/lessons.ts` and `word-lessons.ts` for learning material, `src/app/learner/guide` for the reference browser, `src/components/lessons` for the learning UI, and `src/app/api/ai` for recognition adapters. The [design notes](DESIGN.md) describe the interface conventions.

To adapt the project, start with the lesson definitions and their matching local assets. Keep label names aligned with your recognizer, preserve existing source notices, and make any new scoring rules explicit to learners.

## Screens

### Android app
| Learn | Dark appearance | Large text |
| --- | --- | --- |
| <img src="docs/images/android/learn-phone.png" width="220" alt="Library with search and lesson categories"> | <img src="docs/images/android/learn-phone-dark.png" width="220" alt="Library in dark appearance"> | <img src="docs/images/android/learn-phone-large-text.png" width="220" alt="Library with large text"> |

| Camera review | Word demonstration | Saved lessons |
| --- | --- | --- |
| <img src="docs/images/android/camera-review.png" width="220" alt="Camera review screen"> | <img src="docs/images/android/word-demonstration.png" width="220" alt="Word demonstration"> | <img src="docs/images/android/saved-lessons.png" width="220" alt="Saved lessons"> |

| Settings | Tablet |
| --- | --- |
| <img src="docs/images/android/settings.png" width="220" alt="Settings screen"> | <img src="docs/images/android/learn-tablet.png" width="320" alt="Learning library on a tablet"> |

### Web app (phone)
| Home | Lessons | Alphabet | Letter | Profile |
| --- | --- | --- | --- | --- |
| <img src="docs/screenshots/home-phone.png" width="150" alt="Learner home"> | <img src="docs/screenshots/lessons-phone.png" width="150" alt="Lesson selection"> | <img src="docs/screenshots/alphabet-phone.png" width="150" alt="Alphabet"> | <img src="docs/screenshots/letter-phone.png" width="150" alt="Letter practice"> | <img src="docs/screenshots/profile-phone.png" width="150" alt="Profile and progress"> |
