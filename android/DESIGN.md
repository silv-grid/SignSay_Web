---
name: SignSay Android
description: A calm native place to study a sign, practice it, and return to it.
colors:
  light-primary: "#246340"
  light-on-primary: "#FFFFFF"
  light-primary-container: "#B5F1C9"
  light-on-primary-container: "#082A19"
  light-surface: "#F7F9F2"
  light-on-surface: "#18211A"
  light-surface-container: "#E9EFE4"
  light-surface-container-low: "#F1F5EC"
  light-surface-variant: "#DCE5D9"
  light-on-surface-variant: "#414C43"
  light-outline: "#717E73"
  light-outline-variant: "#C0CCBE"
  light-secondary-container: "#DCEADA"
  light-on-secondary-container: "#203525"
  dark-primary: "#90D5AD"
  dark-on-primary: "#003922"
  dark-primary-container: "#165137"
  dark-on-primary-container: "#ACF2C8"
  dark-surface: "#101510"
  dark-on-surface: "#E0E5DD"
  dark-surface-container: "#1C251E"
  dark-surface-container-low: "#172019"
  dark-surface-variant: "#3B473E"
  dark-on-surface-variant: "#BDCABE"
  dark-outline: "#88978C"
  dark-outline-variant: "#3B473E"
  dark-secondary-container: "#3D4C40"
  dark-on-secondary-container: "#D5E8D6"
  launcher-green: "#19613D"
  launcher-mark: "#F4F8EF"
typography:
  headline-large:
    fontFamily: "sans-serif"
    fontSize: "32sp"
    fontWeight: 400
    lineHeight: "40sp"
  headline-medium:
    fontFamily: "sans-serif"
    fontSize: "28sp"
    fontWeight: 400
    lineHeight: "36sp"
  title-large:
    fontFamily: "sans-serif"
    fontSize: "22sp"
    fontWeight: 400
    lineHeight: "28sp"
  title-medium:
    fontFamily: "sans-serif"
    fontSize: "16sp"
    fontWeight: 500
    lineHeight: "24sp"
  body-large:
    fontFamily: "sans-serif"
    fontSize: "16sp"
    fontWeight: 400
    lineHeight: "24sp"
  body-medium:
    fontFamily: "sans-serif"
    fontSize: "14sp"
    fontWeight: 400
    lineHeight: "20sp"
  body-small:
    fontFamily: "sans-serif"
    fontSize: "12sp"
    fontWeight: 400
    lineHeight: "16sp"
  label-large:
    fontFamily: "sans-serif"
    fontSize: "14sp"
    fontWeight: 500
    lineHeight: "20sp"
  label-small:
    fontFamily: "sans-serif"
    fontSize: "11sp"
    fontWeight: 500
    lineHeight: "16sp"
spacing:
  icon-gap: "8dp"
  checklist-gap: "12dp"
  intro-gap: "12dp"
  compact-section: "16dp"
  detail-section: "20dp"
  page-inset: "24dp"
components:
  button-primary-light:
    backgroundColor: "{colors.light-primary}"
    textColor: "{colors.light-on-primary}"
    typography: "{typography.label-large}"
  button-primary-dark:
    backgroundColor: "{colors.dark-primary}"
    textColor: "{colors.dark-on-primary}"
    typography: "{typography.label-large}"
  button-tonal-light:
    backgroundColor: "{colors.light-secondary-container}"
    textColor: "{colors.light-on-secondary-container}"
    typography: "{typography.label-large}"
  button-outlined-light:
    textColor: "{colors.light-primary}"
    typography: "{typography.label-large}"
  button-text-light:
    textColor: "{colors.light-primary}"
    typography: "{typography.label-large}"
  field-light:
    textColor: "{colors.light-on-surface}"
    typography: "{typography.body-large}"
  chip-selected-light:
    backgroundColor: "{colors.light-secondary-container}"
    textColor: "{colors.light-on-secondary-container}"
    typography: "{typography.label-large}"
  navigation-bar-light:
    backgroundColor: "{colors.light-surface-container}"
    typography: "{typography.label-small}"
  lesson-row-light:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-on-surface}"
    typography: "{typography.body-large}"
  practice-checklist-light:
    textColor: "{colors.light-on-surface}"
    typography: "{typography.body-large}"
---

# Design System: SignSay Android

## Overview

**Creative North Star: "Study a sign, practice it, and return to it."**

SignSay is a quiet, readable learning space. The established green identity appears through native Material 3 color roles, a pale learning surface, outlined icons and direct language. Source alphabet images and word demonstrations carry the visual detail; generous spacing keeps controls and explanations easy to find.

This document records the implemented Android adaptation, not a replacement identity or a new comp. Compose Material 3 owns control structure, default typography, shapes and interaction feedback. Personal progress is presented as a checklist; optional model output remains experimental suggestions rather than achievement or proficiency.

**Key Characteristics:**

- Green Material color roles with separate light and dark schemes.
- Flat learning lists, readable source media and restrained tonal selection.
- Native navigation that changes from a compact bar to a wider-screen rail.
- Explicit personal practice and camera-sharing choices.

Source authority: `app/src/main/java/dev/signsay/app/MainActivity.kt`, `PracticeScreen.kt`, Android theme and launcher resources, `PRODUCT.md`, and `.impeccable/surfaces/app.md`. Material defaults are inherited from the resolved Material 3 version (1.3.2); there is no custom `Typography` or `Shapes` object. The font values above record those inherited roles, using Android sp rather than web pixels.

The finish verdict in `.impeccable/review/verdict.md` is **ship for the scored fixes**. The supplied emulator captures in `../docs/images/android/` support this record; expanded-window evidence is not physical tablet testing. Hardware gestures/performance, TalkBack operation and every detail screen in dark/large text remain outside the supplied review evidence. No web detector applies to this native app.

## Colors

Forest green actions sit against green-tinted neutrals; the dark scheme uses mint actions against a deep green-black ground.

### Primary

`light-primary` / `dark-primary` identify filled actions, lesson category text, progress text, checked controls and focused fields. Their paired on-colors provide action text. Primary-container roles are defined in the theme; do not make them a new decorative surface merely because they exist.

The launcher retains its separate incumbent green and pale mark. The light Android window theme also uses the launcher green as its platform accent; Compose content uses the semantic primary role.

### Secondary

Secondary-container pairs supply the quiet fill and foreground for tonal playback buttons, selected category chips and selected navigation indicators. These are muted green relatives, not a competing accent.

### Neutral

Surface and on-surface roles carry the page and main text. Background/on-background are identical to their corresponding surface pairs in the implementation. Surface-container roles distinguish navigation and supporting tonal surfaces. On-surface-variant supports secondary text and icons; outline frames controls and outline-variant separates lesson rows.

Error and other unspecified Material roles retain library defaults. The direction mentions restrained amber, but the implemented screens define no custom amber token or amber warning system. Preserve actual error roles rather than inventing an amber state.

**The Semantic Color Rule.** Resolve colors through `MaterialTheme.colorScheme`; use the paired light/dark schemes rather than hardcoding a light token into a control. The current implementation follows system dark mode and does not enable wallpaper-derived dynamic color.

## Typography

The Android sans-serif face (Roboto on the captured emulator) serves every role. The app bundles no brand font. Use Material typography roles and inherited letter spacing; do not substitute fixed pixel sizes or freeze system font scaling.

| Role | Implemented use |
| --- | --- |
| `headlineLarge` | Library introduction and Saved heading |
| `headlineMedium` | Settings introduction, camera heading and countdown |
| `titleLarge` | Top app bar default, settings sections, empty-state title and result heading |
| `titleMedium` | Lesson category and source-reference heading |
| `bodyLarge` | Main explanations, lesson descriptions, list headlines and ordinary text |
| `bodyMedium` | Supporting lesson guidance, list supporting text and result caveat |
| `bodySmall` | Service destination, privacy details and experimental-model explanations |
| `labelLarge` | Buttons, category chips, counts and candidate percentages |
| `labelSmall` | Explicit compact navigation label override |

There is no display-font role in the implemented screens. Native rail labels retain the Material default rather than inheriting the compact bar override.

**The Scaling Rule.** Keep the compact bar labels centered, single-line and in `labelSmall`, with system scaling retained. Preserve the reviewed separation of Learn, Saved and Settings at the supplied 1.3 font scale.

## Layout

`Scaffold` supplies the top bar and system-inset-aware content area. Content sits in a centered column inside the remaining width. At widths below 600 dp, root destinations use a bottom navigation bar. At 600 dp and above, those same destinations use a leading navigation rail. Both disappear while a lesson or camera practice is open; the top bar then supplies Back, and `BackHandler` returns from camera to lesson and from lesson to the root destination.

The library is capped at 850 dp. Lesson, Settings and camera columns are capped at 760 dp. Page interiors use the page-inset spacing token; the library introduction uses compact-section vertical padding and intro-gap between elements. Details and Settings use detail-section spacing; camera practice uses compact-section spacing. The library adds page-inset bottom padding. Settings applies IME padding so connection fields remain accessible above the keyboard.

Library content remains a single scrolling list on wider windows. Categories use a horizontally scrolling row with icon-gap separation. Lesson dividers are inset to the page margin. Screen content scrolls instead of relying on one fixed viewport; bottom actions on a lesson can require scrolling.

Use native minimum interactive targets. The personal-practice row explicitly sets a 48 dp minimum height, fills available width and provides the entire labeled toggle target. Keep its checklist-gap between the checkbox and label. Button/icon spacing uses icon-gap. Do not equate a Material button's visible fill height with its larger native touch area.

## Elevation & Depth

The learning surface is flat. Spacing, outlined controls, thin dividers and tonal navigation/selection provide structure. There are no app-defined shadows, gradients, card stacks or elevation overrides. Native Material components retain their standard state layers and elevation behavior, including the history-clear dialog. Do not encode decorative shadow tokens that the app does not use.

No custom transition timing or easing is defined. Native Material controls own their feedback and selection animation. The camera countdown is task timing, not a visual motion token.

## Shapes

Material defaults supply pill-shaped buttons and navigation indicators, gently rounded category chips, outlined text-field corners and the history dialog shape. These are inherited component shapes, not an app-owned radius scale; use the native components to retain them.

Lesson rows and source media are rectangular and unframed. There are no custom lesson cards or decorative image masks. The launcher is a square green vector field with a pale, rounded-stroke S mark.

## Components

### Buttons

Filled `Button` presents camera practice, recording, connection setup/save and explicit submission. `FilledTonalButton` plays the demonstration. `OutlinedButton` saves/removes a lesson, discards a clip or requests history clearing. `TextButton` opens learning references and handles dialog decisions. Most lesson and camera actions fill the content width; setup and reference actions retain content-sized width. Optional leading icons are separated from the label by icon-gap.

Use native focus, pressed, disabled and ripple behavior. Disabled send visibly remains unavailable without a configured endpoint; recording is unavailable until the camera is ready or while another capture/countdown/send is active. Connection save is disabled for an invalid nonempty URL.

### Fields and filters

`OutlinedTextField` provides search, service URL and session token entry. Search includes an outlined magnifier and a clear icon only when nonempty. All three fields are single-line; labels remain meaningful when populated. The token uses password masking. Invalid URLs show Material error treatment and supporting text; successful connection save uses inline primary-colored feedback.

`FilterChip` provides All signs and category choices. Selected chips use secondary-container fill; unselected chips keep an outline. Preserve the horizontal scroll affordance instead of shrinking category labels.

### Navigation and lesson rows

Keep Learn, Saved and Settings in that order, using the outlined book, bookmark and settings icons. Selected navigation has a tonal pill behind its icon; the label remains visible. Top-level titles reflect the destination; detail titles use the lesson name and camera uses Camera practice. Back uses the auto-mirrored native arrow.

`ListItem` carries a lesson title, category and optional Practiced suffix. A leading ABC or play icon opens the lesson; the whole row is also clickable. The trailing bookmark is a separate action with a descriptive Save/Remove accessibility label. A thin outline-variant divider separates entries. Saved reuses the same list language and offers a helpful empty state.

### Personal practice checklist

The visible wording is **I practiced this lesson**. One full-width `Row` owns the toggle action and `Role.Checkbox`; the child checkbox has no separate click handler. Its label and checked state form one semantic target. Keep the explicit minimum target and checkbox-label spacing documented in Layout. Checking records the learner's own practice, and unchecking reverses it. Model suggestions never check it automatically.

### Source media

Alphabet references use `ContentScale.Fit`, a 1.3 aspect-ratio layout and a 300 dp maximum height. Word demonstrations use a native `VideoView` in a 4:3 layout with `MediaController`, plus the tonal Play demonstration action. The original media is retained, including its actual imagery and framing. Playback failures show readable error text and leave the lesson usable. Preserve source credits in Settings.

### Camera consent and results

Camera practice introduces framing guidance and the optional service. Android camera permission is requested by Allow camera. Denial leaves readable guidance and offline learning available. The front-camera preview is mirrored, with a 3:4 layout and a 420 dp height constraint; the submitted frames are not mirrored.

The interaction sequence is countdown, capture, review, then explicit Send for suggestions or Discard clip. Review copy identifies that 30 frames include the face and surroundings and go to the configured server. A filled action sends; an outlined action discards. Capture and submission show native linear progress with explanatory text; errors remain readable inline.

Suggestions use a section heading, candidate-label/percentage rows and a plain-language limitation. No success badge, score color ladder or certificate treatment is implemented. Settings explains local history, session-only tokens and the service's data behavior. History removal uses a native confirmation dialog with Clear history and Keep history.

## Do's and Don'ts

### Do:

- **Do** use Material color and typography roles with both static theme schemes.
- **Do** preserve the 600 dp navigation change and centered, width-limited scrolling content.
- **Do** keep the checklist as one labeled 48 dp minimum toggle with a 12 dp checkbox-label gap.
- **Do** retain source media, its framing and its learning credits.
- **Do** keep personal practice separate from experimental suggestions and require explicit Send.
- **Do** check native light, dark and enlarged-text captures when changing shared controls.

### Don't:

- **Don't** replace native controls with web-style replicas or decorative cards.
- **Don't** disable font scaling to make navigation labels fit.
- **Don't** invent amber states, custom shadows, typefaces or motion tokens absent from the app.
- **Don't** crop away hand positions or recolor the source learning media to match the theme.
- **Don't** present model scores as proficiency or automatically mark lessons practiced.
- **Don't** treat emulator camera imagery or expanded-window captures as physical-device validation.
