# SignSay for Android

A native Android companion for the SignSay Filipino Sign Language learning project. Open it from your phone's app icon, browse 132 reference lessons, watch word demonstrations and keep a personal practice list. The library is bundled with the app, so studying does not require a connection or an account.

<img src="../docs/images/android/learn-phone.png" width="300" alt="SignSay Android lesson library on an Android15 emulator">

<img src="../docs/images/android/word-demonstration.png" width="270" alt="Thank You lesson playing its bundled sign demonstration"> <img src="../docs/images/android/saved-lessons.png" width="270" alt="A saved lesson in the personal practice list">

## What you can do

- Search 27 alphabet references and 105 word lessons, or browse by category.
- Open an alphabet image or play a local word-demonstration video.
- Bookmark signs to return to and mark lessons you have practiced yourself.
- Use the phone's system Back button or gesture to return to the library.
- Connect your own SignSay recognition service for optional camera suggestions.
- Use the system's light/dark appearance and text-size setting. Wider Android windows use a navigation rail.

## Open and run the project

Install Android Studio with an Android 35 SDK and an Android 8 or newer device/emulator. Use JDK 17 or 21 for Gradle. Open this `android` folder in Android Studio, let Gradle sync, choose a device and run the `app` configuration.

The Gradle wrapper is included. From this folder, you can also build and install a development APK:

```powershell
./gradlew.bat assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

On macOS/Linux, use `./gradlew assembleDebug`. Android Studio can supply the SDK path automatically; command-line users can set `ANDROID_HOME` or create a local `local.properties` with `sdk.dir`. Neither machine-specific SDK paths nor signing keys belong in Git.

The lesson catalog is already included. Gradle copies the original media from the sibling `public` folder into the APK at build time; keep the complete repository checkout. If you edit the web lesson definitions, regenerate the shared Android catalog from the repository root:

```powershell
npm ci
npm run android:content
```

## Learning with the app

Choose **Learn**, search for a sign, then open its lesson. Use **Play demonstration** to watch a word, replay it and compare your own movement. **Save for later** adds a bookmark to **Saved**. The practiced checkbox is your own checklist, not an assessment of fluency.

Settings lets you clear bookmarks and practiced marks after confirmation. This does not delete the bundled lessons. Progress lives in the app's private storage and is removed if you uninstall the app or clear its data.

## Optional camera practice

Run the companion [SignSay_AI service](https://github.com/CPE3B-ersando-aarongabriel/SignSay_AI) and enter its HTTPS base URL in **Settings → Recognition service**. Add its bearer token if required. The token remains in memory for the current app session and must be entered again after the app restarts.

For development with a server running on your computer's port 8000, use `adb reverse tcp:8000 tcp:8000`, then enter `http://127.0.0.1:8000` in the debug app. This keeps the Python service bound to loopback. The Android emulator also supports `10.0.2.2`; configure a server token when accessing it through that host. Release builds require HTTPS.

Open a word lesson and choose **Try camera practice**. Grant camera permission, keep your face and both hands visible, then record after the countdown. The app captures 30 frames over approximately three seconds. Nothing is uploaded until you choose **Send for suggestions**; **Discard clip** clears it instead.

The service returns candidate words and model scores. Even a high score can be wrong: the existing model matched 60 of 105 bundled demonstrations, with five incorrect predictions above 75%. This is a diagnostic on reference material, not an independent accuracy benchmark. Alphabet lessons are reference-only because this service recognizes word sequences.

Frames include your face and surroundings, so connect only to a server you trust. The app holds frames in memory and clears clips after sending, discarding or leaving practice. Leaving practice or putting the app in the background also cancels an in-flight request. The companion service processes images in memory; MediaPipe can send performance and usage metrics to Google, while its landmark processing does not send the input images to Google.

## How it is built

Kotlin and Jetpack Compose provide native Material 3 controls, responsive navigation, light/dark colors and Android lifecycle handling. CameraX owns preview and frame capture. OkHttp sends the optional recognition request with timeouts, bounded responses and redirects disabled.

`Lessons.kt` loads the shared catalog and stores local preferences. `MainActivity.kt` contains the library, lesson and settings screens. `PracticeScreen.kt` handles permission, capture and review; `Recognition.kt` implements the Python service contract. `scripts/export-android-content.ts` keeps the Android catalog aligned with the web learning content.

The app is a learning prototype, not a substitute for instruction from Deaf educators or fluent signers. Original media and source credits remain part of the parent SignSay project.
